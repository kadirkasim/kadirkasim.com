// Additional coverage for the frame between hydration and fragment navigation.
// Keep the original immediate activation suite in wodue-zoom.cjs independent.
const assert = require("node:assert/strict");
const { chromium } = require("playwright");
const port = Number(process.argv[2] || 15366);
assert.ok(Number.isInteger(port) && port > 0 && port <= 65535);
const origin = "http://127.0.0.1:" + port;

async function check(browser, width, lang, key) {
  const page = await browser.newPage({
    viewport: { width, height: width === 390 ? 844 : 960 },
    serviceWorkers: "block",
  });
  page.setDefaultTimeout(4000);
  const selector = "#nasil-oynanir figure button";
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.route("**/*", route => {
    const request = route.request();
    const u = new URL(request.url());
    if (u.origin === origin && request.method() === "GET" &&
        (u.pathname === "/" || u.pathname.startsWith("/_next/static/"))) return route.continue();
    errors.push(u.pathname);
    return route.abort();
  });

  await page.addInitScript((selector) => {
    // Simulate keyboard focus at the first instant the server button becomes usable.
    new MutationObserver((_, observer) => {
      const control = document.querySelector(selector + ":enabled");
      if (!control) return;
      observer.disconnect();
      control.focus();
      window.originalControl = control;
    }).observe(document, { childList: true, subtree: true, attributes: true, attributeFilter: ["disabled"] });
  }, selector);
  await page.goto(origin + "/?lang=" + lang + "#nasil-oynanir", { waitUntil: "commit" });
  await page.waitForFunction(() => !!window.originalControl);
  const keptFocus = await page.evaluate(() => new Promise(resolve =>
    requestAnimationFrame(() => requestAnimationFrame(() =>
      resolve(document.activeElement === window.originalControl)))));
  assert.ok(keptFocus, "Fragment navigation stole focus from the first enabled zoom button");
  await page.keyboard.press(key);
  await page.locator("dialog[open] img").evaluate(img => img.decode());
  await page.keyboard.press("Escape");
  await page.locator("dialog[open]").waitFor({ state: "hidden" });
  assert.ok(await page.evaluate(() => document.activeElement === window.originalControl));
  assert.deepEqual(errors, []);
  await page.close();
  console.log("retained focus", width, lang, key === " " ? "Space" : key, "OK");
}

async function run() {
  const browser = await chromium.launch({
    executablePath: process.env.CHROME || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    args: ["--disable-background-networking", "--disable-sync", "--disable-component-update"],
  });
  try {
    for (const width of [390, 1440])
      for (const lang of ["tr", "en"])
        for (const key of [" ", "Enter"]) await check(browser, width, lang, key);
  } finally {
    await browser.close();
  }
}
run().catch(e => { console.error(e); process.exitCode = 1; });
