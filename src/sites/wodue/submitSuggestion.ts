import type { Suggestion } from "./wordCheck";

const codes = {
  invalid_json: 400,
  origin_denied: 403,
  already_valid: 409,
  payload_too_large: 413,
  unsupported_media_type: 415,
  invalid_input: 422,
  rate_limited: 429,
  suggestions_unavailable: 503,
} as const;

export type Outcome = {
  code: keyof typeof codes | "queued" | "unconfirmed";
  retryAt?: number;
};

export async function submitSuggestion(payload: Suggestion, request: AbortController): Promise<Outcome> {
  const body = JSON.stringify(payload);
  if (new TextEncoder().encode(body).byteLength > 8192) return { code: "payload_too_large" };
  const timer = setTimeout(() => request.abort(), 8000);
  const unknown = { code: "unconfirmed" } as const;
  try {
    const response = await fetch("/api/word-suggestions", {
      method: "POST", mode: "same-origin", credentials: "omit", redirect: "error", cache: "no-store",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body, signal: request.signal,
    });
    const type = response.headers.get("Content-Type")?.split(";")[0].trim().toLowerCase();
    if (type !== "application/json" || response.redirected) return unknown;
    const data: unknown = await response.json();
    if (!data || typeof data !== "object" || !("code" in data) || Object.keys(data).length !== 1)
      return unknown;
    if (response.status === 202 && data.code === "queued") return { code: "queued" };
    if (typeof data.code !== "string" || !Object.hasOwn(codes, data.code)) return unknown;
    const code = data.code as keyof typeof codes;
    if (codes[code] !== response.status) return unknown;
    if (code === "rate_limited") {
      const seconds = response.headers.get("Retry-After")?.trim();
      if (seconds && /^\d+$/.test(seconds) && Number.isSafeInteger(Number(seconds) * 1000 + Date.now()))
        return { code, retryAt: Date.now() + Number(seconds) * 1000 };
    }
    return { code };
  } catch {
    // An interrupted request may have been recorded. Only the user can retry.
    return unknown;
  } finally {
    clearTimeout(timer);
  }
}
