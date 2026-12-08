import { isLanguage } from "./i18n";
import { api, errorCode } from "./api";

export type ExportParams = Record<string, string | null | undefined>;

/** UI language, sent as `lang` so server-side prints match the interface (it | en). */
export function currentLang(): string {
  try {
    const stored = window.localStorage.getItem("language");
    return isLanguage(stored) ? stored : "it";
  } catch {
    return "it";
  }
}

export function buildQuery(params: ExportParams): string {
  const q = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) if (v) q.set(k, v);
  if (!q.has("lang")) q.set("lang", currentLang());
  const s = q.toString();
  return s ? `?${s}` : "";
}

/**
 * Runs a model-card print. The backend answers 409 CEREMONY_ACK_REQUIRED until the participant
 * acknowledged that top awards need presence at the ceremony: `accept` asks for it, then the print runs again.
 */
export async function printWithCeremonyAck(print: () => Promise<void>, accept: () => Promise<boolean>): Promise<void> {
  try {
    await print();
  } catch (err) {
    if (errorCode(err) !== "CEREMONY_ACK_REQUIRED") throw err;
    if (!(await accept())) return;
    await api("/users/ceremony-presence-ack", { method: "POST" });
    await print();
  }
}

/**
 * Fetches an authenticated HTML export and opens it in a new tab (printable).
 * The object URL is revoked after a delay so the new tab has time to load it.
 */
export async function openHtmlExport(path: string, params: ExportParams = {}): Promise<void> {
  const html = await api<string>(path + buildQuery(params));
  const blob = new Blob([html], { type: "text/html;charset=utf-8" });
  const url = window.URL.createObjectURL(blob);
  window.open(url, "_blank", "noopener,noreferrer");
  window.setTimeout(() => window.URL.revokeObjectURL(url), 60_000);
}
