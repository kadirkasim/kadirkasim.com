// Run against a private, enabled staging preview: node tests/wodue-suggestions.cjs <port>
// Only local page and static GETs may leave Playwright. Every write is intercepted here.
const assert = require("node:assert/strict");
const { chromium } = require("playwright");

const port = process.argv[2];
assert.ok(/^[1-9]\d{0,4}$/.test(port) && Number(port) <= 65535, "Specify a loopback port");
const origin = "http://127.0.0.1:" + port;
const endpoint = origin + "/api/word-suggestions";
const queued = { status: 202, json: { code: "queued" } };
const fields = {
  word: "ZUZU",
  meaning: "<b>Deneme</b> <img src=x onerror=alert(1)>",
  sentence: "Örnek cümle.\nİkinci satır.",
  source: "https://example.org/soz",
};

async function exercise(browser, width, lang) {
  const t = require("../content/" + (lang === "tr" ? "tr/" : "") + "wodue/dictionary.json");
  const p = await browser.newPage({
    viewport: { width, height: width === 320 ? 640 : width === 390 ? 844 : 960 },
    hasTouch: width < 768, reducedMotion: "reduce", serviceWorkers: "block",
  });
  p.setDefaultTimeout(4000);
  const ctx = p.context();
  const pageUrl = origin + "/dictionary?lang=" + lang;
  const errors = [];
  const posts = [];
  let reply;
  let expected = 0;
  let changingLanguage = false;

  // Observe the browser's request policy, including options absent from HTTP headers.
  await ctx.addCookies([{ name: "synthetic", value: "must-not-send", url: origin }]);
  await p.addInitScript((target) => {
    const nativeFetch = window.fetch;
    window.suggestionCalls = [];
    window.fetch = function (input, init) {
      const url = input instanceof Request ? input.url : new URL(input, location.href).href;
      if (url === target) {
        const r = new Request(input, init);
        window.suggestionCalls.push([r.mode, r.credentials, r.cache, r.redirect, [...r.headers.keys()]]);
      }
      return nativeFetch.call(this, input, init);
    };
  }, endpoint);

  p.on("pageerror", () => errors.push("Browser error"));
  p.on("dialog", async (d) => { errors.push("Unexpected script dialog"); await d.dismiss(); });
  p.on("console", (e) => {
    if (/ZUZU|example\.org|Örnek cümle|onerror=alert|UNTRUSTED/i.test(e.text()))
      errors.push("Suggestion content in console");
  });

  await ctx.route("**/*", async (route) => {
    const req = route.request();
    const url = new URL(req.url());
    if (route.request().url() === origin + "/dictionary?data=accepted-v1")
      return require("./wodue-snapshot-fixture.cjs")(route);
    if (url.origin === origin && req.method() === "GET" &&
        (req.url() === pageUrl || req.url() === origin + "/dictionary" ||
          (url.pathname.startsWith("/_next/static/") && !url.search))) return route.continue();
    if (changingLanguage && req.method() === "POST" && req.url() === origin + "/api/locale") {
      const next = lang === "tr" ? "en" : "tr";
      if (req.postData() !== JSON.stringify({ locale: next, redirect: "/dictionary" }))
        errors.push("Unexpected locale payload");
      return route.fulfill({ status: 200, json: {}, headers: { "Set-Cookie": "locale=" + next + "; Path=/" } });
    }
    if (req.method() !== "POST" || req.url() !== endpoint || !reply) {
      errors.push("Unexpected " + req.method() + " request");
      return route.abort();
    }
    const handle = reply;
    reply = undefined;
    posts.push(req);
    return handle(route);
  });

  const dialog = p.locator("dialog[open]");
  const search = p.locator('form[role="search"] input');
  const trigger = p.locator("#dictionary-status [aria-haspopup=dialog]");
  const word = dialog.locator("input[required]");
  const meaning = dialog.locator("textarea").first();
  const sentence = dialog.locator("textarea").last();
  const source = dialog.locator("input[type=url]");
  const preview = dialog.locator("button[type=submit]");
  const button = (name) => dialog.getByRole("button", { name, exact: true });
  const submit = button(t.submit);
  const edit = button(t.edit);

  async function checkCount() {
    assert.equal(posts.length, expected);
    assert.equal(await p.evaluate(() => window.suggestionCalls.length), expected);
    assert.equal(p.url(), pageUrl);
    assert.deepEqual(errors, []);
  }

  async function checkPost(payload) {
    await checkCount();
    const req = posts.at(-1);
    const headers = await req.allHeaders();
    assert.equal(headers.cookie, undefined);
    assert.equal(headers.authorization, undefined);
    assert.equal(headers["content-type"], "application/json");
    assert.equal(headers.accept, "application/json");
    assert.ok(req.postDataBuffer().length <= 8192);
    assert.deepEqual(req.postDataJSON(), payload);
    assert.deepEqual(await p.evaluate(() => window.suggestionCalls.at(-1)),
      ["same-origin", "omit", "no-store", "error", ["accept", "content-type"]]);
  }

  async function send(handler, action = () => submit.click()) {
    await checkCount();
    await submit.waitFor();
    assert.equal(await submit.getAttribute("type"), "button");
    const sent = p.waitForRequest((r) => r.url() === endpoint && r.method() === "POST");
    reply = handler;
    expected++;
    await Promise.all([action(), sent]);
  }

  async function dismiss() {
    await p.keyboard.press("Escape");
    await dialog.waitFor({ state: "detached" });
    assert.ok(await trigger.evaluate((el) => document.activeElement === el));
    await checkCount();
  }

  async function review() {
    await trigger.click();
    assert.equal(await word.inputValue(), "ZUZU");
    await preview.click();
    await submit.waitFor();
    await checkCount();
  }

  async function success(payload) {
    await dialog.getByText(t.queued).waitFor();
    assert.equal(await submit.and(dialog.locator("button:enabled")).count(), 0);
    await checkPost(payload);
    await dismiss();
  }

  const response = (options) => (route) => route.fulfill(options);
  const pageResponse = await p.goto(pageUrl);
  assert.equal(pageResponse.status(), 200);
  assert.match(pageResponse.headers()["x-robots-tag"], /noindex/);
  await p.locator('form[role="search"] button:enabled').waitFor();
  await search.fill("zuzu");
  await search.press("Enter");
  await trigger.click();
  assert.equal(await word.inputValue(), "ZUZU");
  const personal = await dialog.getByText(t.personal).count();
  await meaning.fill(fields.meaning);
  await sentence.fill(fields.sentence);
  await source.fill(fields.source);
  await word.press("Enter");
  await submit.waitFor();
  assert.ok(personal || await dialog.getByText(t.personal).count(), "Missing personal information warning");
  assert.ok(await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth + 1));
  assert.deepEqual(await dialog.locator("dd").allTextContents(), Object.values(fields));
  assert.equal(await dialog.locator("dd a, dd img, dd b").count(), 0);
  await checkCount();
  await edit.click();
  assert.equal(await meaning.inputValue(), fields.meaning);
  assert.equal(await source.inputValue(), fields.source);
  await preview.click();
  await submit.waitFor();
  await checkCount();

  const control = await submit.elementHandle();
  const gate = Promise.withResolvers();
  try {
    await send(async (route) => {
      await gate.promise;
      return route.fulfill(queued);
    }, () => width === 1440 ? submit.press("Enter") : submit.dblclick());
    await dialog.getByText(t.sending).first().waitFor();
    assert.ok(await control.isDisabled());
    assert.ok(await dialog.locator('[aria-live], [role="status"], [aria-busy="true"]').count());
    await checkCount();
  } finally {
    gate.resolve();
  }
  await success(fields);

  if (width === 390) {
    await trigger.click();
    await word.fill("iızz");
    for (const [field, value] of [
      [meaning, "ü".repeat(300) + " "], [sentence, "a".repeat(299) + "🌙"],
      [source, "https://example.org/" + "a".repeat(481)],
    ]) {
      await field.fill(value);
      assert.equal(await field.inputValue(), value);
      await preview.click();
      await dialog.locator("form [role=alert]:not(:empty)").first().waitFor();
      await field.fill("");
      await checkCount();
    }
    for (const badURL of ["https://example.org/users/test", "https://example.org/a%40b",
      "https://example.org/1234567", "http://127.0.0.1/soz", "https://example.org/x?q=1"]) {
      await source.fill(badURL);
      await preview.click();
      await dialog.getByText(t.linkError).waitFor();
      await checkCount();
    }
    await source.fill("");
    await meaning.fill("  ");
    await word.press("Enter");
    await submit.waitFor();
    await send(response(queued), () => submit.press("Enter"));
    await success({ word: "İIZZ" });

    const minimal = { word: fields.word };
    const codes = [
      [400, "invalid_json"], [403, "origin_denied"], [409, "already_valid"],
      [413, "payload_too_large"], [415, "unsupported_media_type"], [422, "invalid_input"],
      [503, "suggestions_unavailable"], [429, "rate_limited"],
    ];
    for (const [status, code] of codes) {
      await review();
      await send(response({
        status, json: { code }, headers: status === 429 ? { "Retry-After": "3" } : {},
      }));
      await dialog.getByText(t.errors[code]).first().waitFor();
      await checkPost(minimal);
      if (status === 429) {
        await dialog.getByText(t.retryAfter.replace("{seconds}", "3")).first().waitFor();
        assert.ok(await submit.isDisabled());
        await submit.and(dialog.locator("button:enabled")).waitFor({ timeout: 5500 });
        await send(response(queued));
        await success(minimal);
      } else {
        await edit.click();
        assert.equal(await word.inputValue(), "ZUZU");
        await dismiss();
      }
    }

    const unexpected = [
      response({ status: 200, json: { code: "queued" } }),
      response({ status: 202, json: { code: "invalid_input" } }),
      response({ status: 422, json: { code: "UNTRUSTED" } }),
      response({ status: 404, contentType: "text/html", body: "<b>UNTRUSTED</b>" }),
      response({ status: 202, body: "" }),
      response({ status: 307, headers: { Location: origin + "/unexpected" } }),
      (route) => route.abort("internetdisconnected"),
    ];
    for (const handler of unexpected) {
      await review();
      await send(handler);
      await dialog.getByText(t.unconfirmed).waitFor();
      assert.ok(!(await dialog.innerText()).includes("UNTRUSTED"));
      await checkPost(minimal);
      await dismiss();
    }

    await trigger.click();
    await sentence.fill(fields.sentence);
    await preview.click();
    let held;
    await send((route) => { held = route; });
    try {
      await dialog.getByText(t.unconfirmed).waitFor({ timeout: 12000 });
      await checkPost({ ...minimal, sentence: fields.sentence });
    } finally {
      await held.abort().catch(() => {}); // The browser may already have cancelled it.
    }
    await edit.click();
    assert.equal(await sentence.inputValue(), fields.sentence);
    await dismiss();

    await ctx.setOffline(true);
    await search.fill("ışık");
    await search.press("Enter");
    await p.locator('[data-match="true"]').waitFor();
    await ctx.setOffline(false);
  }

  await checkCount();
  assert.deepEqual(await p.evaluate(() => [
    Object.keys(localStorage), Object.keys(sessionStorage), document.cookie,
  ]), [[], [], "synthetic=must-not-send"]);
  changingLanguage = true;
  await p.locator('header [aria-pressed="false"]').click();
  await p.waitForFunction((old) => document.documentElement.lang !== old, lang);
  assert.equal(posts.length, expected);
  assert.deepEqual(errors, []);
  await ctx.close();
  console.log("synthetic submissions", width, lang, expected, "OK");
}

async function run() {
  const browser = await chromium.launch({
    headless: true,
    executablePath: process.env.CHROME || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    args: ["--disable-background-networking", "--disable-sync", "--disable-component-update",
      "--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1"],
  });
  try {
    for (const width of [390, 1440, 320, 768, 865, 866, 1100, 1280]) {
      for (const lang of ["tr", "en"]) await exercise(browser, width, lang);
    }
  } finally {
    await browser.close();
  }
}
run().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
