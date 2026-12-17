import { test } from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { createAcceptedWords } from "../src/sites/wodue/acceptedWords.ts";

const hash = words => createHash("sha256").update(words.join("\n")).digest("hex");
const sample = ["KEDİ", "HIZIR", "ŞEKER", "KEDİLER"];
const packet = (words = sample, version = "v4") => ({ version, words, sha256: hash(words) });
function response(data = packet(), tag = '"' + data.sha256 + '"') {
  return Response.json(data, { headers: { ETag: tag } });
}

// Every request is handled in memory. No real server or timer is needed.
function setup(t, fallback = new Set(["ARMUT"])) {
  let now = 1_000_000;
  t.mock.method(Date, "now", () => now);
  const queue = [];
  const fetch = t.mock.method(globalThis, "fetch", async (...args) => {
    const item = queue.shift();
    if (typeof item === "function") return item(...args);
    if (!item) throw new Error("offline");
    return item;
  });
  return {
    client: createAcceptedWords(fallback), fallback, fetch,
    enqueue: (...args) => queue.push(...args),
    advance: (ms = 60_000) => { now += ms; },
  };
}

test("lazy first use, shared request, no word, credentials, referrer or redirects", async t => {
  const { client, fetch, enqueue } = setup(t);
  assert.equal(fetch.mock.callCount(), 0);
  enqueue(response());
  const pending = client.current();
  assert.equal(client.current(), pending);
  const result = await pending;
  assert.deepEqual([...result], sample);
  assert.equal(result.has("ARMUT"), false);
  assert.equal(result.has("HİZİR"), false);
  assert.equal(result, await client.current());
  assert.equal(fetch.mock.callCount(), 1);
  const [path, init] = fetch.mock.calls[0].arguments;
  assert.equal(path, "/dictionary?data=accepted-v1");
  assert.ok(init.signal instanceof AbortSignal);
  assert.deepEqual(init, {
    method: "GET", mode: "same-origin", credentials: "omit", redirect: "error", cache: "no-store",
    referrerPolicy: "no-referrer", headers: { Accept: "application/json" }, signal: init.signal,
  });
});

test("conditional revalidation, unchanged identity and complete replacement on rollback", async t => {
  const { client, enqueue, fetch, advance } = setup(t);
  enqueue(response(packet(sample, "v19")), new Response(null, { status: 304 }),
    response(packet(["MASA"], "v4"), 'W/"' + hash(["MASA"]) + '-gzip"'));
  const initial = await client.current();
  advance(59_999);
  assert.equal(await client.current(), initial);
  assert.equal(fetch.mock.callCount(), 1);
  advance(1);
  assert.equal(await client.current(), initial);
  assert.equal(fetch.mock.calls[1].arguments[1].headers["If-None-Match"], '"' + hash(sample) + '"');
  advance();
  const rollback = await client.current();
  assert.deepEqual([...rollback], ["MASA"]);
  assert.deepEqual([...initial], sample);
});

test("malformed, partial, extra, oversized or corrupt data cannot overwrite a good list", async t => {
  const { client, enqueue, advance, fetch } = setup(t);
  enqueue(response());
  const initial = await client.current();
  const invalid = [
    response(packet([])), response(packet(["KEDİ", "KEDİ"])), response(packet(["KAÇ"])),
    response(packet(["KEDİLERİ"])), response(packet(["KEDİ\n"])), response(packet(["QWER"])),
    response(packet(["kedi"])), response(packet(["KIŞI", 55])), response(packet(["MASA"], "v0")),
    response(packet(["MASA"], "bad")), response({ ...packet(["MASA"]), targets: [] }),
    response({ ...packet(["MASA"]), sha256: hash(sample) }), response(packet(["MASA"]), '"bad"'),
    new Response("x".repeat(2_000_001), { headers: { "Content-Type": "application/json" } }),
    new Response(JSON.stringify(packet(["MASA"])), { headers: { "Content-Type": "text/html" } }),
    new Response("{}", { status: 503 }), new Response("error", { status: 502 }),
    new Response("{", { headers: { "Content-Type": "application/json" } }), undefined,
  ];
  for (const item of invalid) {
    enqueue(item);
    advance();
    assert.equal(await client.current(), initial);
  }
  assert.equal(fetch.mock.callCount(), invalid.length + 1);
});

test("outage preserves the local fallback, staging can start empty, retries recover", async t => {
  const { client, enqueue, advance, fallback } = setup(t);
  const staging = createAcceptedWords(null);
  assert.equal(await client.current(), fallback);
  assert.equal(await staging.current(), null);
  enqueue(response(), response());
  advance(5000);
  assert.deepEqual([...(await staging.current())], sample);
  assert.deepEqual([...(await client.current())], sample);
});

test("request timeout aborts after 3500 ms without losing the fallback", async t => {
  const { client, enqueue, fallback, fetch } = setup(t);
  t.mock.timers.enable({ apis: ["setTimeout"] });
  enqueue((_, { signal }) => new Promise((_, reject) =>
    signal.addEventListener("abort", () => reject(signal.reason), { once: true })));
  const pending = client.current();
  const signal = fetch.mock.calls[0].arguments[1].signal;
  t.mock.timers.tick(3499);
  assert.equal(signal.aborted, false);
  t.mock.timers.tick(1);
  assert.equal(await pending, fallback);
  assert.equal(signal.aborted, true);
});

test("visible tabs refresh once per minute, resume on focus and stop after unmount", async t => {
  const { client, enqueue, advance, fetch } = setup(t);
  const page = new EventTarget();
  const doc = new EventTarget();
  let tick;
  page.setInterval = (fn, delay) => {
    assert.equal(delay, 60_000);
    assert.equal(tick, undefined);
    tick = fn;
    return 9;
  };
  t.mock.method(globalThis, "clearInterval", id => { assert.equal(id, 9); tick = undefined; });
  globalThis.window = page;
  globalThis.document = doc;
  t.after(() => { delete globalThis.window; delete globalThis.document; });
  const seen = [];
  enqueue(response(), response(packet(["MASA"])), response(packet(["İNCİR"])),
    new Response(null, { status: 304 }));
  const unsubscribe = client.watch(words => seen.push([...words]));
  const stop = client.watch(() => assert.fail("stale subscriber"));
  stop();
  await client.current();
  assert.deepEqual(seen, [sample]);
  doc.hidden = true;
  advance();
  tick();
  assert.equal(fetch.mock.callCount(), 1);
  doc.hidden = false;
  doc.dispatchEvent(new Event("visibilitychange"));
  page.dispatchEvent(new Event("focus"));
  await client.current();
  assert.deepEqual(seen, [sample, ["MASA"]]);
  advance(10_000);
  page.dispatchEvent(new Event("focus"));
  await client.current();
  advance();
  tick();
  await client.current();
  assert.deepEqual(seen, [sample, ["MASA"], ["İNCİR"]]);
  unsubscribe();
  assert.equal(tick, undefined);
  advance();
  page.dispatchEvent(new Event("focus"));
  page.dispatchEvent(new Event("online"));
  doc.dispatchEvent(new Event("visibilitychange"));
  assert.equal(fetch.mock.callCount(), 4);
});
