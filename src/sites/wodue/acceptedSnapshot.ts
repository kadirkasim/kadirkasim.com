// This module is used only by the server. Keep all upstream URLs independent of request input.
import { createHash } from "node:crypto";

const games = {
  staging: "https://wodue-api-staging.kadirkasim.com",
  production: "https://wodue-api.kadirkasim.com",
} as const;
type Stage = keyof typeof games;
type Manifest = {
  language: string; activeVersion: string; contentSha256: string;
  packageSha256: string; packageUrl: string; byteSize: number;
};
type Snapshot = { identity: string; body: string; etag: string };
const maxPackage = 8 * 1024 * 1024;
const hash = (data: string | Buffer) => createHash("sha256").update(data).digest("hex");
const decode = (bytes: Buffer) => JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(bytes));

async function read(url: string, limit: number, signal: AbortSignal) {
  const response = await fetch(url, {
    headers: { Accept: "application/json" }, credentials: "omit", redirect: "error",
    cache: "no-store", signal,
  });
  if (response.status !== 200 || !response.body ||
      !/^application\/json(?:;|$)/i.test(response.headers.get("content-type") ?? "") ||
      Number(response.headers.get("content-length")) > limit) {
    await response.body?.cancel();
    throw Error("Unexpected dictionary response");
  }
  const reader = response.body.getReader();
  const parts: Buffer[] = [];
  let size = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > limit) {
      await reader.cancel();
      throw Error("Dictionary response too large");
    }
    parts.push(Buffer.from(value));
  }
  return Buffer.concat(parts, size);
}

async function manifest(origin: string, signal: AbortSignal) {
  const m: Manifest = decode(await read(origin + "/api/words/manifest?language=tr", 16384, signal));
  if (m.language !== "tr" || typeof m.activeVersion !== "string" || !/^v[1-9][0-9]{0,9}$/.test(m.activeVersion)
    || m.packageUrl !== "/api/words/packages/tr/" + m.activeVersion
    || ![m.contentSha256, m.packageSha256].every(h => typeof h === "string" && /^[a-f0-9]{64}$/.test(h))
    || !Number.isSafeInteger(m.byteSize) || m.byteSize < 1 || m.byteSize > maxPackage) {
    throw Error("Invalid dictionary manifest");
  }
  return { ...m, identity: [m.activeVersion, m.packageSha256, m.contentSha256, m.byteSize].join(":") };
}

async function refresh(stage: Stage, previous?: Snapshot): Promise<Snapshot> {
  const signal = AbortSignal.timeout(3000);
  const origin = games[stage];
  const m = await manifest(origin, signal);
  if (previous?.identity === m.identity) return previous;
  const bytes = await read(origin + m.packageUrl, m.byteSize, signal);
  if (bytes.length !== m.byteSize || hash(bytes) !== m.packageSha256) throw Error("Package mismatch");
  const data = decode(bytes);
  const words: string[] = data.accepted;
  const lengths = ["4", "5", "6", "7"];
  if (data.version !== m.activeVersion || data.language !== "tr" || data.contentSha256 !== m.contentSha256 ||
    !Array.isArray(words) || !words.length || words.length > 100000 ||
    words.some(w => typeof w !== "string" || !/^[ABCÇDEFGĞHIİJKLMNOÖPRSŞTUÜVYZ]{4,7}$/.test(w)) ||
    !data.targets || Object.keys(data.targets).length !== lengths.length) throw Error("Invalid dictionary");
  const accepted = new Set(words);
  const targets: string[] = [];
  for (const length of lengths) {
    const bucket: string[] = data.targets[length];
    if (!Array.isArray(bucket) || bucket.length > words.length ||
        bucket.some(w => !accepted.has(w) || w.length !== Number(length))) throw Error("Invalid target");
    for (const w of bucket) targets.push(w);
  }
  if (accepted.size !== words.length || !targets.length || new Set(targets).size !== targets.length ||
      hash([data.version, "tr", ...targets, "--", ...words].join("\n")) !== m.contentSha256 ||
      (await manifest(origin, signal)).identity !== m.identity) throw Error("Unstable dictionary");
  const sha256 = hash(words.join("\n"));
  return {
    identity: m.identity, etag: '"' + sha256 + '"',
    body: JSON.stringify({ version: m.activeVersion, sha256, words }),
  };
}

// One check per process per interval, even on a burst. Never replace a valid list on error.
// The manifest is authoritative even when an operator rolls back to a previous release.
export function createReader(stage: Stage) {
  let current: Snapshot | undefined;
  let due = 0;
  let inFlight: Promise<Snapshot | undefined> | undefined;
  return async function snapshot() {
    if (Date.now() < due) return current;
    if (!inFlight) {
      inFlight = refresh(stage, current).then(next => {
        current = next;
        due = Date.now() + 15000;
        return current;
      }, () => {
        due = Date.now() + 5000;
        return current;
      }).finally(() => { inFlight = undefined; });
    }
    return inFlight;
  };
}
