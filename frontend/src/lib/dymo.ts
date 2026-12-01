import { api } from "./api";
import { buildQuery, openHtmlExport } from "./exports";

export type LabelRow = { utente: string; categoria: string; nomeModello: string; codice: string };

declare const dymo: any;

/** DYMO Connect framework, self-hosted (MIT, github.com/dymosoftware/dymo-connect-framework). Override with VITE_DYMO_SDK_URL. */
const DEFAULT_DYMO_SDK_URL = "/vendor/dymo.connect.framework.js";

export class DymoSdkError extends Error {
  constructor(message = "Failed to load the DYMO SDK") {
    super(message);
    this.name = "DymoSdkError";
  }
}

export function getDymoSdkUrl(): string {
  const configured = import.meta.env.VITE_DYMO_SDK_URL?.trim();
  return configured || DEFAULT_DYMO_SDK_URL;
}

/** Loads the DYMO SDK from this site or over HTTPS only. Never from plain http (mixed content). */
export function loadDymoSdk(): Promise<void> {
  return new Promise((resolve, reject) => {
    if (typeof dymo !== "undefined") { resolve(); return; }
    const url = getDymoSdkUrl();
    if (!/^(https:\/\/|\/(?!\/))/i.test(url)) { reject(new DymoSdkError()); return; }
    const script = document.createElement("script");
    script.src = url;
    script.onload = () => resolve();
    script.onerror = () => { script.remove(); reject(new DymoSdkError()); };
    document.head.appendChild(script);
  });
}

/**
 * Built-in layout: DYMO 11353 (S0722530), 13x25 mm, two labels per row of the roll.
 * DYMO Connect knows this roll as "30333 1/2 in x 1 in (2 up)": one print is a 1x1 in page with
 * two labels, the first on top (CODICE) and the second below (CODICE_1). Only the model code is printed.
 */
export function buildDymoLabelXml(): string {
  return `<?xml version="1.0" encoding="utf-8"?>
<DieCutLabel Version="8.0" Units="twips">
  <PaperOrientation>Landscape</PaperOrientation>
  <Id>Small30333</Id>
  <PaperName>30333 1/2 in x 1 in (2 up)</PaperName>
  <DrawCommands>
    <Path>
      <FillMode>EvenOdd</FillMode>
      <RoundRectangle X="0" Y="0" Width="720" Height="1440" Rx="180" Ry="180"/>
      <RoundRectangle X="720" Y="0" Width="720" Height="1440" Rx="180" Ry="180"/>
    </Path>
  </DrawCommands>
  <ObjectInfo>
    <TextObject>
      <Name>CODICE</Name>
      <ForeColor Alpha="255" Red="0" Green="0" Blue="0"/>
      <BackColor Alpha="0" Red="255" Green="255" Blue="255"/>
      <LinkedObjectName></LinkedObjectName>
      <Rotation>Rotation0</Rotation>
      <IsMirrored>False</IsMirrored>
      <IsVariable>True</IsVariable>
      <HorizontalAlignment>Center</HorizontalAlignment>
      <VerticalAlignment>Middle</VerticalAlignment>
      <TextFitMode>ShrinkToFit</TextFitMode>
      <UseFullFontHeight>True</UseFullFontHeight>
      <Verticalized>False</Verticalized>
      <StyledText>
        <Element><String></String><Attributes><Font Family="Arial" Size="16" Bold="True" Italic="False" Underline="False" Strikeout="False"/></Attributes></Element>
      </StyledText>
    </TextObject>
    <Bounds X="150" Y="90" Width="1180" Height="540"/>
  </ObjectInfo>
  <ObjectInfo>
    <TextObject>
      <Name>CODICE_1</Name>
      <ForeColor Alpha="255" Red="0" Green="0" Blue="0"/>
      <BackColor Alpha="0" Red="255" Green="255" Blue="255"/>
      <LinkedObjectName></LinkedObjectName>
      <Rotation>Rotation0</Rotation>
      <IsMirrored>False</IsMirrored>
      <IsVariable>True</IsVariable>
      <HorizontalAlignment>Center</HorizontalAlignment>
      <VerticalAlignment>Middle</VerticalAlignment>
      <TextFitMode>ShrinkToFit</TextFitMode>
      <UseFullFontHeight>True</UseFullFontHeight>
      <Verticalized>False</Verticalized>
      <StyledText>
        <Element><String></String><Attributes><Font Family="Arial" Size="16" Bold="True" Italic="False" Underline="False" Strikeout="False"/></Attributes></Element>
      </StyledText>
    </TextObject>
    <Bounds X="150" Y="810" Width="1180" Height="540"/>
  </ObjectInfo>
</DieCutLabel>`;
}

/** Setting with the label template saved from DYMO Connect (.dymo or .label XML). Empty: built-in 11353 layout. */
export const DYMO_TEMPLATE_SETTING = "dymoLabelTemplate";

/** Text objects a template may contain; each is filled with the matching label field. */
export const DYMO_TEMPLATE_FIELDS = ["UTENTE", "CATEGORIA", "MODELLO", "CODICE"] as const;

/** True when the text looks like a DYMO label file (DYMO Label Software or DYMO Connect format). */
export function isDymoLabelXml(text: string): boolean {
  return /<(DieCutLabel|ContinuousLabel|DesktopLabel)\b/.test(text);
}

export type DymoStatus =
  | { state: "ready"; printer: string }
  | { state: "noService" }
  | { state: "noPrinter" };

const DETECT_TIMEOUT_MS = 8000;

function withTimeout<T>(promise: Promise<T>, fallback: T): Promise<T> {
  return Promise.race([promise, new Promise<T>((resolve) => setTimeout(() => resolve(fallback), DETECT_TIMEOUT_MS))]);
}

/**
 * Checks this computer: DYMO Connect running (local web service) and a LabelWriter connected.
 * Never throws: an SDK that does not load counts as "noService".
 */
export async function detectDymo(): Promise<DymoStatus> {
  try {
    await loadDymoSdk();
    const fw = dymo.label.framework;
    const env: any = await withTimeout(
      new Promise<any>((resolve) => (typeof fw.init === "function" ? fw.init(resolve) : resolve(undefined))),
      undefined
    );
    const present = (env ?? fw.checkEnvironment())?.isWebServicePresent;
    if (!present) return { state: "noService" };
    const printers: any[] = (await withTimeout(Promise.resolve(fw.getPrintersAsync()), [])) ?? [];
    const labelWriter = printers.find((p) => p?.printerType === "LabelWriterPrinter" && p?.isConnected !== false);
    return labelWriter ? { state: "ready", printer: String(labelWriter.name) } : { state: "noPrinter" };
  } catch {
    return { state: "noService" };
  }
}

function templateValues(row: LabelRow): Record<(typeof DYMO_TEMPLATE_FIELDS)[number], string> {
  return { UTENTE: row.utente ?? "", CATEGORIA: row.categoria ?? "", MODELLO: row.nomeModello ?? "", CODICE: row.codice ?? "" };
}

async function loadTemplate(): Promise<string> {
  try {
    const settings = await api<Record<string, string>>("/settings");
    const template = settings?.[DYMO_TEMPLATE_SETTING] ?? "";
    return isDymoLabelXml(template) ? template : "";
  } catch {
    return "";
  }
}

/**
 * Prints the rows on the DYMO with the saved template, else the built-in 11353 layout.
 * A layout with "_1" objects (two labels per print) takes two rows per print; a missing second row stays blank.
 */
async function printRows(printer: string, rows: LabelRow[]): Promise<void> {
  const fw = dymo.label.framework;
  const template = await loadTemplate();
  const label = fw.openLabelXml(template || buildDymoLabelXml());
  const names: string[] = label.getObjectNames();
  const suffixes = names.some((n) => n.endsWith("_1")) ? ["", "_1"] : [""];
  for (let i = 0; i < rows.length; i += suffixes.length) {
    suffixes.forEach((suffix, k) => {
      const values = rows[i + k] ? templateValues(rows[i + k]) : null;
      for (const field of DYMO_TEMPLATE_FIELDS) {
        const object = field + suffix;
        if (names.includes(object)) label.setObjectText(object, values ? values[field] : "");
      }
    });
    label.print(printer);
  }
}

export type DymoPrintResult = "printed" | "noData" | "fallbackNoService" | "fallbackNoPrinter";

/**
 * Prints labels on the DYMO when DYMO Connect is running and a LabelWriter is connected.
 * Otherwise opens the printable labels page (`pdfPath`, browser print) and says why.
 * `dataPath` defaults to the event labels; the front desk passes its own endpoints.
 */
export async function printDymoLabels(
  params: Record<string, string | undefined>,
  dataPath = "/exports/labels/data",
  pdfPath = "/exports/labels/pdf"
): Promise<DymoPrintResult> {
  const rows = await api<LabelRow[]>(`${dataPath}${buildQuery(params)}`);
  if (!rows || rows.length === 0) return "noData";
  const status = await detectDymo();
  if (status.state !== "ready") {
    await openHtmlExport(pdfPath, params);
    return status.state === "noPrinter" ? "fallbackNoPrinter" : "fallbackNoService";
  }
  await printRows(status.printer, rows);
  return "printed";
}

/** i18n key of the message for a print result. */
export function dymoResultMessageKey(result: DymoPrintResult) {
  if (result === "printed") return "labelsDymoPrinted" as const;
  if (result === "noData") return "printNoLabelData" as const;
  return result === "fallbackNoPrinter" ? ("labelsDymoFallbackNoPrinter" as const) : ("labelsDymoFallbackNoService" as const);
}

/** Toast severity for a print result: a fallback is a warning (the labels still open, as PDF). */
export function dymoResultSeverity(result: DymoPrintResult): "success" | "info" | "warning" {
  if (result === "printed") return "success";
  return result === "noData" ? "info" : "warning";
}
