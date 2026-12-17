const refreshMs = 60_000;
const retryMs = 5_000;
const maxBytes = 2_000_000;
const wordPattern = /^[ABCÇDEFGĞHIİJKLMNOÖPRSŞTUÜVYZ]{4,7}$/;
type Snapshot = { words: Set<string>; etag: string };
type Listener = (words: Set<string> | null) => void;

async function readSnapshot(response: Response): Promise<Snapshot | null> {
  const type = response.headers.get("Content-Type")?.split(";")[0].trim().toLowerCase();
  if (response.status !== 200 || response.redirected || type !== "application/json" ||
    Number(response.headers.get("Content-Length")) > maxBytes || !response.body) {
    await response.body?.cancel();
    return null;
  }

  // Bound the decoded response too, including compressed and chunked transfers.
  const reader = response.body.getReader();
  const decoder = new TextDecoder("utf-8", { fatal: true });
  let size = 0;
  let text = "";
  for (;;) {
    const { value, done } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > maxBytes) {
      await reader.cancel();
      return null;
    }
    text += decoder.decode(value, { stream: true });
  }
  const data: unknown = JSON.parse(text + decoder.decode());
  if (!data || typeof data !== "object" || Object.keys(data).length !== 3 ||
    !("version" in data) || !("sha256" in data) || !("words" in data)) return null;
  const { words, sha256, version } = data;
  if (typeof version !== "string" || !/^v[1-9]\d{0,9}$/.test(version) ||
    typeof sha256 !== "string" || !/^[a-f0-9]{64}$/.test(sha256) ||
    !Array.isArray(words) || !words.length || words.length > 100_000 ||
    !words.every(w => typeof w === "string" && wordPattern.test(w))) return null;

  const etag = '"' + sha256 + '"';
  const header = response.headers.get("ETag");
  // Proxies can weaken a strong validator or suffix it for compressed variants.
  if (header !== null && header.replace(/^W\//, "").replace(/-(?:gzip|br|zstd)"$/, '"') !== etag)
    return null;
  const unique = new Set<string>(words);
  if (unique.size !== words.length) return null;
  const bytes = new TextEncoder().encode(words.join("\n"));
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  const actual = Array.from(new Uint8Array(digest), b => b.toString(16).padStart(2, "0")).join("");
  return actual === sha256 ? { words: unique, etag } : null;
}

// One store per page. Only a complete, verified list replaces the last good snapshot.
// Version numbers are scoped to the current host and can decrease on rollback.
export function createAcceptedWords(fallback: Set<string> | null) {
  let snapshot: Snapshot | null = null;
  let pending: Promise<Set<string> | null> | undefined;
  let nextCheck = 0;
  let lastAttempt = -Infinity;
  const listeners = new Set<Listener>();
  let timer: number;

  async function refresh() {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 3500);
    lastAttempt = Date.now();
    nextCheck = lastAttempt + retryMs;
    try {
      const headers: Record<string, string> = { Accept: "application/json" };
      if (snapshot) headers["If-None-Match"] = snapshot.etag;
      const response = await fetch("/dictionary?data=accepted-v1", {
        method: "GET", headers, mode: "same-origin", credentials: "omit", redirect: "error",
        cache: "no-store", referrerPolicy: "no-referrer", signal: controller.signal,
      });
      if (response.status === 304 && snapshot) {
        nextCheck = lastAttempt + refreshMs;
      } else {
        const update = await readSnapshot(response);
        if (update && !controller.signal.aborted) {
          nextCheck = lastAttempt + refreshMs;
          if (update.etag !== snapshot?.etag) {
            snapshot = update;
            for (const listener of listeners) listener(update.words);
          }
        }
      }
    } catch {
      // Stop any unconsumed transfer and retain the last verified snapshot.
      controller.abort();
    } finally {
      clearTimeout(timeout);
    }
    return snapshot?.words ?? fallback;
  }

  function current(focus = false) {
    if (pending) return pending;
    if (Date.now() < (focus ? lastAttempt + retryMs : nextCheck))
      return Promise.resolve(snapshot?.words ?? fallback);
    pending = refresh().finally(() => { pending = undefined; });
    return pending;
  }

  function resume() {
    if (!document.hidden) void current(true);
  }

  function watch(listener: Listener) {
    let last: Set<string> | null | undefined;
    function notify(words: Set<string> | null) {
      if (words === last) return;
      last = words;
      listener(words);
    }
    listeners.add(notify);
    if (listeners.size === 1) {
      timer = window.setInterval(resume, refreshMs);
      document.addEventListener("visibilitychange", resume);
      window.addEventListener("focus", resume);
      window.addEventListener("online", resume);
    }
    void current().then(words => {
      if (listeners.has(notify)) notify(words);
    });
    return () => {
      listeners.delete(notify);
      if (!listeners.size) {
        clearInterval(timer);
        document.removeEventListener("visibilitychange", resume);
        window.removeEventListener("focus", resume);
        window.removeEventListener("online", resume);
      }
    };
  }

  return { current, watch };
}
