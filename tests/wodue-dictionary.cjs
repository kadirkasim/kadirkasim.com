// Local staging only. Block everything except this preview and same-origin assets.
const { chromium } = require("playwright");
const assert = require("node:assert/strict");
const origin = "http://127.0.0.1:" + (process.argv[2] || 15366);

async function run() {
  const errors = [];
  const browser = await chromium.launch({
    headless: true,
    executablePath: process.env.CHROME || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    args: ["--disable-background-networking", "--disable-sync", "--disable-component-update"],
  });
  try {
    for (const width of [390, 1440, 320, 768, 865, 866, 1100, 1280]) {
      for (const lang of ["tr", "en"]) {
        const p = await browser.newPage({
          viewport: { width, height: width === 320 ? 640 : width === 390 ? 844 : 960 },
          hasTouch: width < 768, reducedMotion: "reduce", locale: "en-US",
        });
        p.setDefaultTimeout(4000);
        let formActive = false;
        p.on("pageerror", (e) => errors.push(e.message));
        p.on("response", (r) => { if (r.status() >= 400) errors.push(r.status() + " " + r.url()); });
        await p.route("**/*", (route) => {
          const r = route.request();
          const u = new URL(r.url());
          if (route.request().url() === origin + "/dictionary?data=accepted-v1")
            return require("./wodue-snapshot-fixture.cjs")(route);
          if (u.origin === origin && !u.search && r.method() === "GET" &&
              /^\/_next\/static\/media\/wd-celebrate\.[a-f0-9]+\.webp$/.test(u.pathname))
            return route.continue();
          if (u.origin === origin && !formActive && (
            (r.method() === "GET" && (["/", "/dictionary"].includes(u.pathname) ||
              u.pathname.startsWith("/_next/static/"))) ||
            (r.method() === "POST" && u.pathname === "/api/locale")
          )) return route.continue();
          errors.push("Unexpected request " + r.url());
          return route.abort();
        });

        const open = async (path) => {
          const r = await p.goto(origin + path);
          assert.equal(r.status(), 200);
          assert.ok(r.headers()["x-robots-tag"].includes("noindex"));
        };
        const t = require("../content/" + (lang === "tr" ? "tr/" : "") + "wodue/dictionary.json");
        const checkLayout = async () => {
          assert.deepEqual(await p.evaluate(() => {
            const problems = [...document.querySelectorAll("header, main, footer, dialog, button, a, h1, h2, label")]
              .filter((el) => el.offsetWidth && ((el.matches("button, a, h1, h2") && el.scrollWidth > el.clientWidth + 2) ||
                el.getBoundingClientRect().right > innerWidth + 1 ||
                (el.matches("button, a") && (el.offsetWidth < 44 || el.offsetHeight < 44))))
              .map((el) => el.tagName + " " + el.innerText.slice(0, 35));
            return problems;
          }), []);
        };
        const q = p.locator("form[role=search] input");
        const status = p.locator("#dictionary-status");
        const positions = () => p.evaluate(() =>
          ["form[role=search]", "main h2", "footer"].map((selector) =>
            Math.round(document.querySelector(selector).getBoundingClientRect().top + scrollY),
          ),
        );
        const submit = async (word) => {
          await q.fill(word);
          await q.press("Enter");
        };
        const expectResult = async (word, hit) => {
          await submit(word);
          await p.locator('[data-match="' + hit + '"]').waitFor();
          assert.ok((await status.innerText()).includes(hit ? t.found : t.missing));
          assert.deepEqual(await positions(), initialPositions, [width, lang, word].join(" "));
        };
        await open("/?lang=" + lang);
        await p.locator('footer a[href="/dictionary?lang=' + lang + '"]').click();
        await p.locator("form[role=search] button:enabled").waitFor();
        await p.evaluate(() => document.fonts.ready);
        assert.equal(await p.title(), t.title);
        assert.equal(new URL(p.url()).pathname, "/dictionary");
        assert.equal(await p.locator("html").getAttribute("lang"), lang);
        assert.equal(await p.locator('link[rel="canonical"]').getAttribute("href"),
          "https://wodue.kadirkasim.com/dictionary");
        await checkLayout();
        assert.equal(await p.getByRole("button", { name: /^(IŞIK|KÖPRÜ|YAĞMUR)$/ }).count(), 0);
        assert.equal(await p.getByText(/^(Dene|Try)$/).count(), 0);
        const initialPositions = await positions();
        const shadow = await q.evaluate((el) => getComputedStyle(el.form).boxShadow);
        await q.focus();
        assert.ok(await q.evaluate((el, before) => {
          const style = getComputedStyle(el);
          const group = getComputedStyle(el.form);
          return style.outlineStyle === "none" && style.borderWidth === "0px" &&
            style.boxShadow === "none" && group.boxShadow !== before && group.boxShadow !== "none";
        }, shadow));
        await expectResult("  kedi ", true);
        assert.equal(await q.inputValue(), "KEDİ");
        await expectResult("uçurtma", true);
        await checkLayout();
        await expectResult("ışık", true);
        await expectResult("I\u0307ncir", true);
        await expectResult("kâğıt", true);
        for (const [value, msg] of [["", t.empty], ["su", t.length], ["kitaplar", t.length],
          ["kit ap", t.invalid], ["a1b2", t.invalid], ["xaxa", t.invalid]]) {
          await submit(value);
          assert.equal(await status.innerText(), msg);
          assert.deepEqual(await positions(), initialPositions);
        }
        await expectResult("UCURTMA", false);
        await checkLayout();
        await expectResult("KEDI", false);
        await status.getByRole("button", { name: /KEDİ/ }).click();
        await p.locator('[data-match="true"]').waitFor();
        await expectResult("ZZZZZZZ", false);
        await checkLayout();
        const trigger = status.locator('[aria-haspopup="dialog"]');
        const dialog = p.locator("dialog[open]");
        await trigger.click();
        await dialog.waitFor();
        formActive = true;
        await dialog.getByText(t.personal).waitFor();
        const word = dialog.locator('input[required]');
        const source = dialog.locator('input[type=url]');
        const preview = dialog.locator("button[type=submit]");
        assert.equal(await word.inputValue(), "ZZZZZZZ");
        await checkLayout();
        await word.fill("kedi");
        await preview.click();
        await dialog.getByText(t.already).waitFor();
        await word.fill("zuzu");
        await source.fill("javascript:alert(1)");
        await preview.click();
        await dialog.getByText(t.linkError).waitFor();
        await source.fill("https://example.org/soz");
        await dialog.locator("textarea").first().fill("Yerel deneme");
        await dialog.locator("textarea").last().fill("Örnek cümlem.");
        await preview.click();
        await dialog.locator("dl").waitFor();
        assert.ok((await dialog.innerText()).includes(t.local));
        assert.equal(await dialog.getByRole("button", { name: t.submit, exact: true }).count(), 0);
        assert.equal(await dialog.locator("dd").first().innerText(), "ZUZU");
        await checkLayout();
        await dialog.getByRole("button", { name: t.edit }).click();
        assert.equal(await dialog.locator("textarea").first().inputValue(), "Yerel deneme");
        await p.keyboard.press("Escape");
        await dialog.waitFor({ state: "detached" });
        assert.ok(await trigger.evaluate((el) => el === document.activeElement));
        assert.ok(!p.url().includes("ZUZU"));
        formActive = false;
        await p.getByRole("button", { name: t.clear, exact: true }).click();
        assert.deepEqual(await positions(), initialPositions);
        const group = p.getByRole("group", { name: t.filter });
        for (const size of [4, 5, 6, 7]) {
          await group.getByRole("button", { name: size + " " + t.letters }).click();
          const selected = p.locator("main [aria-live=polite] button");
          const initial = await selected.getAttribute("aria-label");
          assert.equal(initial.split(" · ")[1].length, size);
          await p.getByRole("button", { name: t.shuffle }).click();
          assert.notEqual(await selected.getAttribute("aria-label"), initial);
          await checkLayout();
        }
        await p.locator("main [aria-live=polite] button").click();
        await p.locator('[data-match="true"]').waitFor();
        await p.locator('header [aria-pressed="false"]').click();
        await p.waitForFunction((l) => document.documentElement.lang !== l, lang);
        assert.equal(new URL(p.url()).pathname, "/dictionary");
        assert.deepEqual(errors, []);
        console.log("dictionary", width, lang, "OK");
        await p.close();
      }
    }
  } finally {
    await browser.close();
  }
}
run().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
