import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const apiMock = vi.fn();
const openHtmlExportMock = vi.fn();
vi.mock("../api", () => ({ api: (...a: unknown[]) => apiMock(...a) }));
vi.mock("../exports", async (importOriginal) => ({
  ...(await importOriginal<typeof import("../exports")>()),
  openHtmlExport: (...a: unknown[]) => openHtmlExportMock(...a)
}));

import { detectDymo, dymoResultMessageKey, dymoResultSeverity, isDymoLabelXml, printDymoLabels } from "../dymo";

const ROWS = [
  { utente: "Mario Rossi", categoria: "Storico", nomeModello: "Legionario", codice: "MSS00001" },
  { utente: "Anna Bianchi", categoria: "Fantasy", nomeModello: "Orco", codice: "MSS00002" }
];

type FakePrinter = { name: string; printerType: string; isConnected?: boolean };

/** Fake DYMO Connect framework on window.dymo. */
function installDymo(opts: { service: boolean; printers?: FakePrinter[]; objectNames?: string[] }) {
  const label = { getObjectNames: vi.fn(() => opts.objectNames ?? []), setObjectText: vi.fn(), print: vi.fn() };
  const framework = {
    init: vi.fn((cb: (env: unknown) => void) => cb({ isWebServicePresent: opts.service })),
    checkEnvironment: vi.fn(() => ({ isWebServicePresent: opts.service })),
    getPrintersAsync: vi.fn(async () => opts.printers ?? []),
    openLabelXml: vi.fn((_xml: string) => label)
  };
  (globalThis as any).dymo = { label: { framework } };
  return { framework, label };
}

function routeApi(settings: Record<string, string> = {}, rows = ROWS) {
  apiMock.mockImplementation(async (path: string) => (path.startsWith("/settings") ? settings : rows));
}

const LW550 = { name: "DYMO LabelWriter 550", printerType: "LabelWriterPrinter", isConnected: true };

describe("DYMO printing", () => {
  beforeEach(() => {
    apiMock.mockReset();
    openHtmlExportMock.mockReset().mockResolvedValue(undefined);
  });
  afterEach(() => {
    delete (globalThis as any).dymo;
  });

  it("reports no data without looking for the printer", async () => {
    const { framework } = installDymo({ service: true, printers: [LW550] });
    routeApi({}, []);
    expect(await printDymoLabels({ eventId: "e1" })).toBe("noData");
    expect(framework.init).not.toHaveBeenCalled();
    expect(openHtmlExportMock).not.toHaveBeenCalled();
  });

  it("opens the printable labels when DYMO Connect is not running", async () => {
    installDymo({ service: false });
    routeApi();
    expect(await printDymoLabels({ eventId: "e1" })).toBe("fallbackNoService");
    expect(openHtmlExportMock).toHaveBeenCalledWith("/exports/labels/pdf", { eventId: "e1" });
  });

  it("opens the printable labels when no LabelWriter is connected", async () => {
    installDymo({ service: true, printers: [{ ...LW550, isConnected: false }] });
    routeApi();
    const result = await printDymoLabels({ from: "3" }, "/exports/events/e1/desk/labels/data", "/exports/events/e1/desk/labels");
    expect(result).toBe("fallbackNoPrinter");
    expect(openHtmlExportMock).toHaveBeenCalledWith("/exports/events/e1/desk/labels", { from: "3" });
  });

  it("prints two codes per print with the built-in 11353 layout", async () => {
    const { framework, label } = installDymo({ service: true, printers: [LW550], objectNames: ["CODICE", "CODICE_1"] });
    routeApi({}, [...ROWS, { utente: "C", categoria: "X", nomeModello: "Drago", codice: "MSS00003" }]);
    expect(await printDymoLabels({ eventId: "e1" })).toBe("printed");
    expect(framework.openLabelXml).toHaveBeenCalledTimes(1);
    expect(String(framework.openLabelXml.mock.calls[0][0])).toContain("Small30333");
    expect(label.setObjectText.mock.calls).toEqual([
      ["CODICE", "MSS00001"], ["CODICE_1", "MSS00002"],
      ["CODICE", "MSS00003"], ["CODICE_1", ""]
    ]);
    expect(label.print).toHaveBeenCalledTimes(2);
    expect(label.print).toHaveBeenCalledWith("DYMO LabelWriter 550");
    expect(openHtmlExportMock).not.toHaveBeenCalled();
  });

  it("fills only the template objects that exist", async () => {
    const template = '<?xml version="1.0"?><DesktopLabel Version="1"></DesktopLabel>';
    const { framework, label } = installDymo({ service: true, printers: [LW550], objectNames: ["CODICE", "MODELLO", "LOGO"] });
    routeApi({ dymoLabelTemplate: template });
    expect(await printDymoLabels({ eventId: "e1" })).toBe("printed");
    expect(framework.openLabelXml).toHaveBeenCalledWith(template);
    expect(label.setObjectText).toHaveBeenCalledWith("CODICE", "MSS00002");
    expect(label.setObjectText).toHaveBeenCalledWith("MODELLO", "Orco");
    expect(label.setObjectText).not.toHaveBeenCalledWith("UTENTE", expect.anything());
    expect(label.print).toHaveBeenCalledTimes(2);
  });

  it("detects a ready DYMO and names the printer", async () => {
    installDymo({ service: true, printers: [{ name: "Other", printerType: "TapePrinter" }, LW550] });
    expect(await detectDymo()).toEqual({ state: "ready", printer: "DYMO LabelWriter 550" });
  });

  it("maps results to messages and severities", () => {
    expect(dymoResultMessageKey("printed")).toBe("labelsDymoPrinted");
    expect(dymoResultMessageKey("fallbackNoService")).toBe("labelsDymoFallbackNoService");
    expect(dymoResultSeverity("fallbackNoPrinter")).toBe("warning");
    expect(dymoResultSeverity("noData")).toBe("info");
  });

  it("recognises DYMO label files", () => {
    expect(isDymoLabelXml('<DieCutLabel Version="8.0">')).toBe(true);
    expect(isDymoLabelXml("<DesktopLabel Version=\"1\">")).toBe(true);
    expect(isDymoLabelXml("<html></html>")).toBe(false);
  });
});
