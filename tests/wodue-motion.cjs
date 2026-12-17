const { chromium } = require("playwright");
const assert = require("node:assert/strict");
const origin = "http://127.0.0.1:" + (process.argv[2] || 15366);
const errors = [];

async function run() {
  const browser = await chromium.launch({
    headless: true,
    executablePath: process.env.CHROME || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    args: ["--disable-background-networking", "--disable-sync", "--no-first-run"],
  });
  try {
    for (const width of [320, 390, 768, 1280, 1440]) {
      const page = await browser.newPage({
        viewport: { width, height: width < 768 ? 844 : 960 },
        reducedMotion: "no-preference",
      });
      page.on("pageerror", e => errors.push(e.message));
      await page.route("**/*", route => {
        const url = new URL(route.request().url());
        if (url.origin === origin && (url.pathname === "/" || url.pathname.startsWith("/_next/static/"))) {
          return route.continue();
        }
        errors.push(url.href);
        return route.abort();
      });
      const hero = page.locator("main section").first();
      const button = hero.locator("[data-motion]");
      page.setDefaultTimeout(4500);
      const names = async () => hero.evaluate(el => el.getAnimations({subtree:true})
        .filter(a => a.effect.getTiming().iterations === Infinity).map(a => a.playState));
      for (const lang of ["tr", "en"]) {
        const t = require("../content/" + (lang === "tr" ? "tr/" : "") + "wodue/a3.json");
        await page.goto(origin + "/?lang=" + lang);
        await page.waitForFunction(() => document.querySelector('footer a[href*="support"]')?.search.includes("lang="));
        await page.evaluate(() => document.fonts.ready);
        assert.equal(await button.getAttribute("aria-label"), t.pause);
        assert.deepEqual(await names(), Array(10).fill("running"));
        const sample = async () => hero.evaluate(el => {
          const letters = [...el.querySelectorAll("b")];
          const city = el.querySelector("img[fetchpriority=high]");
          const rect = el.querySelector("[data-motion]").getBoundingClientRect();
          const duo = el.querySelector("img[alt]:not([alt='']):not(a img)");
          const face = duo.getBoundingClientRect();
          // The illustration includes transparent padding. Count only visible pixels behind the control.
          const canvas = document.createElement("canvas");
          canvas.width = rect.width;
          canvas.height = rect.height;
          const ctx = canvas.getContext("2d");
          ctx.drawImage(duo, face.x - rect.x, face.y - rect.y, face.width, face.height);
          const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
          const blocked = pixels.some((v,i) => i % 4 === 3 && v > 30);
          const top = el.getBoundingClientRect().top;
          return {
            city: getComputedStyle(city).transform,
            letters: letters.map(b => +(b.getBoundingClientRect().top - top).toFixed(2)),
            accessible: rect.width >= 44 && rect.height >= 44 &&
              !blocked,
            overflow: document.documentElement.scrollWidth > innerWidth,
          };
        });
        const before = await sample();
        assert.ok(before.accessible, JSON.stringify({width, before}));
        assert.ok(!before.overflow);
        await page.waitForTimeout(350);
        const moving = await sample();
        assert.notEqual(before.city, moving.city);
        assert.notDeepEqual(before.letters, moving.letters);
        if (lang === "tr" && [390,1440].includes(width)) {
          await hero.screenshot({path: "docs/mockups/wodue/A3/motion-" + width + ".png"});
        }
        await button.click();
        await page.waitForTimeout(120);
        assert.equal(await button.getAttribute("aria-label"), t.resume);
        assert.deepEqual(await names(), Array(10).fill("paused"));
        const paused = await sample();
        await page.waitForTimeout(250);
        assert.deepEqual(await sample(), paused);
        await button.press("Enter");
        await page.waitForTimeout(100);
        assert.deepEqual(await names(), Array(10).fill("running"));
        await page.evaluate(() => window.scrollTo({top: document.body.scrollHeight, behavior:"instant"}));
        await page.locator('[data-motion="paused"]').waitFor({state:"attached"});
        assert.deepEqual(await names(), Array(10).fill("paused"));
        await page.emulateMedia({reducedMotion:"reduce"});
        assert.deepEqual(await names(), []);
        assert.equal(await button.isVisible(), false);
        await page.emulateMedia({reducedMotion:"no-preference"});
      }
      console.log("Motion, pause, resume, off-screen pause and reduced motion passed",width,"TR + EN");
      await page.close();
    }
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
  }
}
run().catch(e => {
  console.error(e, errors.slice(0,3));
  process.exitCode = 1;
});
