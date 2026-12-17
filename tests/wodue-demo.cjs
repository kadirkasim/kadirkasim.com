const { chromium } = require("playwright");
const assert = require("node:assert/strict");
const origin = "http://127.0.0.1:" + (process.argv[2] || 15366);
const dir = "docs/mockups/wodue/A3";
const errors = [];
const paths = { duel: "demo", marathon: "maraton", daily: "gunun-kelimesi", last: "son-hamle" };

async function run() {
  const browser = await chromium.launch({
    headless: true,
    executablePath: process.env.CHROME || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    args: ["--disable-background-networking", "--disable-sync", "--no-first-run"],
  });
  try {
    for (const width of [390, 1440, 320, 768, 1280]) {
      const mobile = width < 768;
      const page = await browser.newPage({
        viewport: { width, height: width === 320 ? 640 : mobile ? 844 : 960 },
        reducedMotion: "reduce", hasTouch: mobile, locale: "en-US",
      });
      page.setDefaultTimeout(5000);
      page.on("pageerror", e => errors.push(e.message));
      page.on("response", r => { if (r.status() >= 400) errors.push(r.url()); });
      await page.route("**/*", route => {
        const u = new URL(route.request().url());
        if (route.request().url() === origin + "/dictionary?data=accepted-v1")
          return require("./wodue-snapshot-fixture.cjs")(route);
        if (u.origin === origin && (u.pathname === "/" || u.pathname.startsWith("/_next/static/"))) {
          return route.continue();
        }
        errors.push(u.href);
        return route.abort();
      });

      const board = page.locator("[data-demo]");
      const key = letter => board.locator('[data-key="' + letter + '"]');
      const press = locator => mobile ? locator.tap() : locator.click();
      const tap = async word => {
        for (const letter of word) await press(key(letter));
        await press(key("Enter"));
      };
      const cdp = await page.context().newCDPSession(page);
      const type = async word => {
        await board.focus();
        for (const letter of word) {
          if (letter === "ı") {
            await cdp.send("Input.dispatchKeyEvent", {type:"keyDown",key:"ı",code:"KeyI"});
            await cdp.send("Input.dispatchKeyEvent", {type:"keyUp",key:"ı",code:"KeyI"});
          } else await page.keyboard.press(letter);
        }
        await page.keyboard.press("Enter");
      };
      const next = () => press(board.locator("[data-advance]"));
      const includes = async (needle) => {
        const text = await board.innerText();
        assert.ok(text.includes(needle), needle + " not found in " + text);
      };
      const audit = async (id) => {
        assert.equal(await board.getAttribute("data-demo"), id);
        const metrics = await board.evaluate(el => ({
          width: document.documentElement.scrollWidth,
          bad: [...el.querySelectorAll("button")].filter(b => b.offsetWidth &&
            (b.offsetWidth < (b.closest('[data-keyboard="classic"] [data-key-row]') ? 24 : 44) ||
              b.offsetHeight < 44 || b.scrollWidth > b.offsetWidth + 2)
          ).map(b => b.textContent),
          clipped: el.scrollWidth > el.clientWidth,
        }));
        assert.deepEqual(metrics, {width, bad: [], clipped: false}, id + " " + JSON.stringify(metrics));
      };
      const select = async id => {
        await press(page.locator('[data-game-id="' + id + '"]'));
        await press(page.locator('#oyunlar a[href="#' + paths[id] + '"]').first());
        await page.waitForFunction(id => document.activeElement?.id === id, paths[id]);
        await audit(id);
      };
      const shot = async (id, lang) => {
        if ([390, 1440].includes(width) && (lang === "tr" || id === "duel" || id === "marathon")) {
          await board.locator("xpath=../../..").screenshot({path: dir + "/" + id + "-" + lang + "-" + width + ".png"});
        }
      };
      for (const lang of ["tr", "en"]) {
        const t = require("../content/" + (lang === "tr" ? "tr/" : "") + "wodue/demo.json");
        const url = origin + (lang === "tr" ? "/" : "/?lang=en");
        await page.goto(url);
        await page.evaluate(() => document.fonts.ready);
        assert.equal(await page.locator("html").getAttribute("lang"), lang);
        assert.equal(await page.locator("[data-game-id=duel]").getAttribute("aria-pressed"), "true");
        await select("duel");
        assert.doesNotMatch(await page.locator("main").textContent(), /Zemberek|Apache 2\.0/i);
        await includes("1:00");
        const keyRows = board.locator("[data-key-row]");
        assert.deepEqual(await keyRows.allTextContents(), ["QWERTYUIOPĞÜ", "ASDFGHJKLŞİ", "ZXCVBNMÖÇ"]);
        const coords = await keyRows.evaluateAll(rows => rows.map(row => {
          const boxes = [...row.children].map(b => b.getBoundingClientRect());
          const sameRow = boxes.every((b, i) => b.top === boxes[0].top &&
            (!i || boxes[i-1].right <= b.left + .01));
          return { sameRow, start: boxes[0].x, end: boxes[boxes.length-1].right,
            top: boxes[0].top, bottom: boxes[0].bottom };
        }));
        assert.ok(coords.every(r=>r.sameRow), JSON.stringify(coords));
        assert.ok(coords[0].start < coords[1].start && coords[1].start < coords[2].start);
        assert.ok(coords[0].bottom < coords[1].top && coords[1].bottom < coords[2].top);
        const enlarge = board.getByRole("button", { name: t.bigKeys });
        const narrow = await key("Q").evaluate(el => el.getBoundingClientRect().width < 44);
        if (narrow) assert.ok(await enlarge.isVisible());
        if (await enlarge.isVisible()) {
          await press(enlarge);
          await audit("duel");
          assert.equal(await board.locator('[data-keyboard="large"] button:visible').count(), 30);
          await press(key("İ"));
          await press(key("Backspace"));
          await press(board.getByRole("button", { name: t.classic }));
        }
        assert.equal(await board.locator('[data-keyboard="classic"] button:visible').count(), 33);
        for (const letter of "QWX") {
          await press(key(letter));
          await includes(t.invalid);
        }
        await board.focus();
        if (width !== 390 && width !== 1440) {
          for (const id of ["duel", "marathon", "daily", "last"]) {
            await select(id);
            const bounds = await board.boundingBox();
            assert.ok(bounds.height <= page.viewportSize().height, id + " " + width + " " + bounds.height);
          }
          continue;
        }
        await press(board.getByRole("button", {name: t.hint, exact: true}));
        await includes(t.duel.hints[0]);
        await press(board.getByRole("button", {name: t.hide, exact: true}));
        await type("iı");
        await includes(t.short);
        assert.equal(await board.locator('[data-active=true] [lang=tr]').allTextContents().then(a=>a.join("")), "İI");
        for (let i=0; i<2; i++) await page.keyboard.press("Backspace");
        await type("AAAA");
        await includes(t.unknown);

        await type("kedi");
        await includes(t.correct);
        await includes("+100");
        await next();
        await tap("KALEM");
        await type("KALEM");
        await includes(t.repeat);

        await tap("BULUT");
        await shot("duel",lang);
        await tap("GÜNEŞ");
        await includes("+60");
        await next();
        await tap("KARPUZ");
        await next();
        await tap("UÇURTMA");
        await includes(t.victory);
        await includes("360");
        await next();
        await includes("1/4");

        await press(page.locator("[data-next-demo=marathon]"));
        await page.waitForFunction(() => document.activeElement?.id === "maraton");
        await audit("marathon");
        await tap("LİMON");
        await next();
        await tap("KALEM");
        await shot("marathon",lang);
        for (const word of ["KİTAP","ŞEKER","ARMUT","MASAL","ÇOCUK"]) await tap(word);
        await includes(t.missed);
        await next();
        assert.equal(await board.locator("b").nth(1).innerText(), "1");

        await press(page.locator("[data-next-demo=daily]"));
        await page.waitForFunction(() => document.activeElement?.id === "gunun-kelimesi");
        await audit("daily");
        await tap("KİRAZ");
        await shot("daily",lang);
        await tap("ÇİLEK");
        await includes(t.correct);
        await next();
        await select("last");
        await shot("last",lang);
        await tap("ARTIK");
        await includes(t.repeat);
        for (let i=0; i<5; i++) await press(key("Backspace"));
        for (const word of ["BALIK", "DENİZ", "BAHÇE"]) {
          await tap(word);
          await includes(t.correct);
          if (word !== "BAHÇE") await next();
        }
        await includes("6/6");
        await next();
        assert.equal(await page.evaluate(() => localStorage.length + sessionStorage.length), 0);
        assert.deepEqual(await page.context().cookies(), []);
      }
      if (width === 390) {
        for (const hash of ["maraton", "harf-avi", "son-hamle", "gunun-kelimesi", "demo"]) {
          await page.goto(origin + "/#" + hash);
          await page.waitForFunction(id => document.activeElement?.id === id, hash);
          assert.ok(await page.locator("#" + hash).isVisible());
        }
        await page.clock.install();
        await press(key("K"));
        await page.clock.fastForward(61000);
        await board.locator("[data-advance]").waitFor();
        await includes("Süre doldu.");
        await includes("+0");
      }
      console.log("Browser demo checks passed", width, "TR + EN");
      await page.close();
    }
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
  }
}
run().catch(e => {
  console.error(e, errors.slice(0, 4));
  process.exitCode = 1;
});
