import { clearToken, getRefreshToken, getToken, getTokenExpiresAt, setSession } from "./auth";

export class ApiError extends Error {
  status: number;
  /** Machine-readable code of the error body, e.g. REGISTRATION_CLOSED or LEVEL_LOCKED. */
  code?: string;
  /** The whole JSON error body, for extra fields such as lockedLevelId. */
  details?: Record<string, unknown>;

  constructor(status: number, message: string, code?: string, details?: Record<string, unknown>) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

/** Backend error code of a failed call, if any. */
export function errorCode(err: unknown): string | undefined {
  return (err as ApiError | undefined)?.code;
}

const rawApiBase = import.meta.env.VITE_API_BASE;
const trimmedBase = rawApiBase && rawApiBase.trim() !== "" ? rawApiBase.trim() : "/api";
export const API_BASE = trimmedBase.endsWith("/") ? trimmedBase.slice(0, -1) : trimmedBase;

export const AUTH_LOGOUT_EVENT = "auth:logout";
export type AuthLogoutDetail = { handled: boolean };

/**
 * Notifies the app that the session is gone. A mounted listener (App) marks the event as
 * handled and navigates client-side; without any listener we fall back to a hard redirect.
 */
export function signalLogout() {
  const detail: AuthLogoutDetail = { handled: false };
  window.dispatchEvent(new CustomEvent<AuthLogoutDetail>(AUTH_LOGOUT_EVENT, { detail }));
  if (!detail.handled) window.location.href = "/login";
}

const REFRESH_THRESHOLD_MS = 5 * 60 * 1000;
let refreshPromise: Promise<boolean> | null = null;

async function refreshSession(): Promise<boolean> {
  if (refreshPromise) return refreshPromise;
  const refreshToken = getRefreshToken();
  if (!refreshToken) return false;

  refreshPromise = (async () => {
    try {
      const res = await fetch(API_BASE + "/auth/refresh", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ refreshToken })
      });
      if (!res.ok) {
        clearToken();
        return false;
      }
      const payload = await res.json();
      setSession(payload.accessToken, payload.refreshToken, payload.expiresIn ?? payload.expires_in ?? 0);
      return true;
    } catch {
      clearToken();
      return false;
    } finally {
      refreshPromise = null;
    }
  })();

  return refreshPromise;
}

// Public authentication endpoints: a 401/403 here is a rejected login/registration/refresh, not an
// expired session, so the backend message ("Invalid credentials", rate limit...) must reach the UI
// and no refresh/logout side effects may run.
function isPublicAuthPath(path: string) {
  return path === "/auth" || path.startsWith("/auth/");
}

export async function api<T>(path: string, options: RequestInit = {}): Promise<T> {
  const publicAuth = isPublicAuthPath(path);
  const expiresAt = getTokenExpiresAt();
  if (!publicAuth && expiresAt && expiresAt - Date.now() <= REFRESH_THRESHOLD_MS) {
    await refreshSession();
  }

  const headers = new Headers(options.headers ?? {});
  const token = getToken();
  if (token) headers.set("Authorization", `Bearer ${token}`);

  const body = options.body;
  if (body && typeof body === "string" && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  const res = await fetch(API_BASE + path, { ...options, headers });
  if (!publicAuth && (res.status === 401 || res.status === 403)) {
    const refreshed = await refreshSession();
    if (!refreshed && res.status === 401) {
      clearToken();
      signalLogout();
      throw new ApiError(401, "Session expired");
    }
    if (refreshed) {
      const retryHeaders = new Headers(options.headers ?? {});
      const retryToken = getToken();
      if (retryToken) retryHeaders.set("Authorization", `Bearer ${retryToken}`);
      if (body && typeof body === "string" && !retryHeaders.has("Content-Type")) {
        retryHeaders.set("Content-Type", "application/json");
      }
      const retry = await fetch(API_BASE + path, { ...options, headers: retryHeaders });
      if (!retry.ok) {
        const ct = retry.headers.get("content-type") ?? "";
        if (ct.includes("application/json")) {
          const payload = await retry.json().catch(() => null);
          // A JSON body is read once: any JSON error (e.g. an import's per-line errors) becomes an ApiError with details.
          if (payload && typeof payload === "object") {
            throw new ApiError(retry.status, String(payload.error ?? payload.message ?? payload.code ?? retry.statusText), payload.code, payload);
          }
          throw new ApiError(retry.status, retry.statusText);
        }
        const message = await retry.text();
        throw new ApiError(retry.status, message || retry.statusText);
      }
      if (retry.status === 204) return undefined as T;
      const retryCt = retry.headers.get("content-type") ?? "";
      if (retryCt.includes("application/json")) return await retry.json();
      return (await retry.text()) as any;
    }
  }
  if (!res.ok) {
    const ct = res.headers.get("content-type") ?? "";
    if (ct.includes("application/json")) {
      const payload = await res.json().catch(() => null);
      // A JSON body is read once: any JSON error (e.g. an import's per-line errors) becomes an ApiError with details.
      if (payload && typeof payload === "object") {
        throw new ApiError(res.status, String(payload.error ?? payload.message ?? payload.code ?? res.statusText), payload.code, payload);
      }
      throw new ApiError(res.status, res.statusText);
    }
    const message = await res.text();
    throw new ApiError(res.status, message || res.statusText);
  }
  if (res.status === 204) return undefined as T;
  const ct = res.headers.get("content-type") ?? "";
  if (ct.includes("application/json")) return await res.json();
  return (await res.text()) as any;
}
