// Run against the isolated tests/preview-wodue.mjs loopback, never a public host.
const assert = require("node:assert/strict");
const { chromium } = require("playwright");

const origin = "http://127.0.0.1:" + (process.argv[2] || 15366);
const trigger = "#nasil-oynanir figure button";

async function check(browser, width, lang, fromSupport, slow, input) {
  // Use a fresh document and cache for each first activation.
  const page = await browser.newPage({
    viewport: { width, height: width === 390 ? 844 : 960 },
    deviceScaleFactor: width === 390 ? 2 : 1,
    hasTouch: width === 390,
    reducedMotion: "no-preference",
    locale: "en-US",
  });
  page.setDefaultTimeout(4000);
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("response", (r) => {
    if (r.status() >= 400) errors.push(r.status() + " " + r.url());
  });

  let hold = false;
  let blocked = 0;
  let release;
  const scripts = new Promise((resolve) => { release = resolve; });
  try {
    await page.route("**/*", async (route) => {
      const req = route.request();
      const url = new URL(req.url());
      if (url.origin !== origin || !(["/", "/support"].includes(url.pathname) ||
          url.pathname.startsWith("/_next/static/"))) {
        errors.push("Unexpected request " + url.href);
        return route.abort();
      }
      if (hold && req.resourceType() === "script") {
        blocked++;
        await scripts;
      }
      return route.continue();
    });
    await page.addInitScript((selector) => {
      window.zoomClicks = [];
      document.addEventListener("click", (event) => {
        const button = event.target.closest(selector);
        if (button && event.isTrusted) window.zoomClicks.push(button);
      }, true);
    }, trigger);

    const button = page.locator(trigger);
    const rules = page.locator("#nasil-oynanir fieldset");
    if (fromSupport) {
      await page.goto(origin + "/support?lang=" + lang);
      // Only the source document needs its locale link, exactly as in wodue.cjs.
      await page.waitForFunction(() =>
        document.querySelector('footer a[href*="support"]').search.includes("lang="),
      );
      if (width === 390) await page.locator("[aria-controls=wo-menu]").click();
      hold = slow;
      await page.locator('header a[href*="#nasil-oynanir"]').click({ noWaitAfter: true });
    } else {
      hold = slow;
      await page.goto(origin + "/?lang=" + lang + "#nasil-oynanir", { waitUntil: "commit" });
    }

    await rules.waitFor();
    if (slow) {
      // Do not release scripts until the server-rendered controls have been inspected.
      assert.ok(blocked > 0, "No scripts intercepted");
      assert.ok(await button.locator("img").isVisible());
      assert.ok(await button.evaluate((b) => b.disabled), "Zoom enabled before hydration");
      assert.equal(await button.locator("svg").isVisible(), false);
    }

    // No readiness proxy, delay or second click. Native disabled is the actionability gate.
    if (input === "click" || input === "tap") {
      const action = input === "tap" ? button.tap() : button.click();
      release();
      await action;
    } else {
      release();
      await page.locator(trigger + ":enabled").focus();
      await page.keyboard.press(input);
    }

    const image = page.locator("dialog[open] img");
    const src = await image.evaluate(async (img) => {
      await img.decode();
      return img.complete && img.naturalWidth > 0 && img.naturalHeight > 0 && img.currentSrc;
    });
    assert.ok(src);
    assert.equal(src, await button.locator("img").evaluate((img) => img.src));
    assert.equal(await page.locator("html").getAttribute("lang"), lang);
    assert.equal(new URL(page.url()).hash, "#nasil-oynanir");
    assert.equal(await page.locator('[data-game-id="duel"]').getAttribute("aria-pressed"), "true");
    assert.ok(await button.locator("svg").isVisible());
    await page.keyboard.press("Escape");
    await image.waitFor({ state: "hidden" });
    assert.ok(await button.evaluate((b) => window.zoomClicks.length === 1 &&
      window.zoomClicks[0] === b && document.activeElement === b && !b.disabled),
      "Expected exactly one activation and focus on the original button");
    assert.deepEqual(errors, []);
  } finally {
    release();
    await page.close();
  }
}

async function run() {
  const browser = await chromium.launch({
    headless: true,
    executablePath: process.env.CHROME || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    args: ["--disable-background-networking", "--disable-sync", "--no-first-run", "--disable-component-update"],
  });
  let passed = 0;
  try {
    for (const width of [390, 1440]) {
      for (const lang of ["tr", "en"]) {
        for (const fromSupport of [true, false]) {
          for (const slow of [false, true]) {
            const inputs = ["click", "click", width === 390 ? "tap" : "click", slow ? " " : "Enter"];
            for (const input of inputs) {
              const label = [width, lang, fromSupport ? "support" : "direct",
                slow ? "held scripts" : "fast", input === " " ? "Space" : input].join(" ");
              try {
                await check(browser, width, lang, fromSupport, slow, input);
              } catch (error) {
                throw new Error(label, { cause: error });
              }
              console.log(++passed, label, "OK");
            }
          }
        }
      }
    }
  } finally {
    await browser.close();
  }
  console.log(passed, "first activations, decoded images and Escape focus returns passed");
}

run().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
