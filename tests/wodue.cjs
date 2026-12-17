const { chromium } = require("playwright");
const fs = require("node:fs");
const assert = require("node:assert/strict");
const origin = "http://127.0.0.1:" + (process.argv[2] || 15366);
const dir = "docs/mockups/wodue/A3";
const errors = [];
fs.mkdirSync(dir, { recursive: true });
async function run() {
  const browser = await chromium.launch({
    headless: true,
    executablePath:
      process.env.CHROME || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    args: [
      "--disable-background-networking",
      "--disable-sync",
      "--no-first-run",
      "--disable-component-update",
    ],
  });
  try {
    const make = async (width) => {
      const page = await browser.newPage({
        viewport: { width, height: width < 768 ? 844 : 960 },
        deviceScaleFactor: width < 768 ? 2 : 1,
        hasTouch: width < 900,
        reducedMotion: "reduce",
      });
      page.setDefaultTimeout(4000);
      page.on("pageerror", (e) => errors.push(e.message.slice(0, 200)));
      page.on("console", (e) => {
        if (e.type() === "error") errors.push(e.text().slice(0, 180));
      });
      page.on("response", (r) => {
        if (r.status() >= 400) errors.push([r.status(), r.url()]);
      });
      await page.route("**/*", (route) => {
        const u = new URL(route.request().url());
        if (u.origin === origin && !/^\/(health|v1|v2|api\/words|assets\/email)/.test(u.pathname))
          return route.continue();
        errors.push("Unexpected URL: " + u.href);
        return route.abort();
      });
      return page;
    };
    const inspect = async (page) =>
      page.evaluate(() => ({
        lang: document.documentElement.lang,
        dims: [document.documentElement.scrollWidth, document.body.scrollHeight],
        bad: [...document.images]
          .filter((i) => i.getBoundingClientRect().width && !i.naturalWidth)
          .map((i) => i.getAttribute("src")),
        targets: [...document.querySelectorAll("button,a,summary")]
          .filter((b) => {
            // A full Turkish Q row has 12 keys. Its 44px alternative is checked in wodue-demo.
            const classic = b.closest('[data-keyboard="classic"] [data-key-row]');
            return b.offsetWidth && (b.offsetWidth < (classic ? 24 : 44) || b.offsetHeight < 44);
          })
          .map((b) => [b.textContent.slice(0, 21), b.offsetWidth, b.offsetHeight]),
        overlap: [...document.querySelectorAll("button,h1,h2,a,summary,p")]
          .filter((b) => b.offsetWidth && b.scrollWidth > b.offsetWidth + 3)
          .map((b) => [b.textContent.slice(0, 20), b.offsetWidth, b.scrollWidth]),
      }));
    for (const width of [390, 1440, 320, 768, 1280]) {
      const page = await make(width);
      for (const lang of ["tr", "en"]) {
        const res = await page.goto(origin + "/?lang=" + lang);
        const html = (await res.text()).split("<script>self.__next_f")[0];
        assert.match(html, /data-game="wodue"/);
        assert.equal((html.match(/<h1[ >]/g) || []).length, 1);
        assert.equal((html.match(/data-game-id="/g) || []).length, 5);
        await page.waitForFunction(() =>
          document.querySelector('footer a[href*="support"]')?.search.includes("lang="),
        );
        await page.evaluate(async () => {
          await document.fonts.ready;
          for (const i of document.images) if (i.getBoundingClientRect().width) i.loading = "eager";
          await Promise.all(
            [...document.images]
              .filter((i) => i.getBoundingClientRect().width)
              .map((i) => i.decode().catch(() => null)),
          );
        });
        const expected = JSON.parse(
          fs.readFileSync("content/" + (lang === "tr" ? "tr/" : "") + "wodue/a3.json", "utf8"),
        );
        assert.equal(await page.title(), expected.title);
        const inPreview = require("../content/wodue/release.json").preview;
        const previewCopy = JSON.parse(
          fs.readFileSync("content/" + (lang === "tr" ? "tr/" : "") + "wodue/preview.json", "utf8"),
        );
        const mainText = await page.locator("main").innerText();
        assert.doesNotMatch(mainText, /Zemberek|Apache 2\.0/i);
        assert.equal(await page.locator("[data-motion]").isVisible(), false);
        assert.equal(await page.locator("main section").first().evaluate(
          el => el.getAnimations({subtree:true}).length
        ), 0);
        assert.ok(mainText.includes(inPreview ? previewCopy.label : expected.live));
        assert.equal(mainText.split(previewCopy.notice).length - 1, inPreview ? 2 : 0);
        if (!inPreview)
          assert.doesNotMatch(
            html,
            /2\.0 (önizlemesi|preview)|mevcut sürümü açar|opens the current version/i,
          );
        assert.equal(
          await page
            .locator('a[href="https://apps.apple.com/tr/app/wodue/id6827569088"] img')
            .count(),
          2,
        );
        assert.equal(await page.getAttribute("meta[name=description]", "content"), expected.meta);
        assert.equal(await page.locator("img:not([alt])").count(), 0);
        assert.equal(await page.locator('link[rel="icon"][href*="w-og."]').count(), 1);
        const stats = await inspect(page);
        console.log(width, lang, JSON.stringify(stats));
        assert.deepEqual(stats.bad, []);
        assert.deepEqual(stats.overlap, []);
        assert.deepEqual(stats.targets, []);
        assert.equal(stats.lang, lang);
        assert.equal(stats.dims[0], width);
        if (width === 390 || width === 1440) {
          const prefix = dir + "/" + lang + "-" + width;
          await page.screenshot({ path: prefix + ".png", fullPage: true });
          await page
            .locator("main section")
            .first()
            .screenshot({ path: prefix + "-hero.png" });
        }
        if (width === 320 || width === 768)
          await page.screenshot({ path: ".next/check-" + lang + width + ".png", fullPage: true });
      }
      await page.close();
    }

    for (const width of [390, 1440])
      for (const lang of ["tr", "en"]) {
        const p = await make(width);
        const get = (file) =>
          JSON.parse(
            fs.readFileSync(
              "content/" + (lang === "tr" ? "tr/" : "") + "wodue/" + file + ".json",
              "utf8",
            ),
          );
        const game = get("games"),
          hunt = get("hunt"),
          a3 = get("a3");
        const click = async (sel) => p.locator(sel).first().click();
        const button = async (root, name) =>
          p.locator(root).getByRole("button", { name, exact: true }).click();
        const text = async (sel, t) =>
          assert.ok((await p.locator(sel).first().innerText()).includes(t), sel + " " + t);
        const load = async (url) => {
          await p.goto(origin + url);
          await p.waitForFunction(() =>
            document.querySelector('footer a[href*="support"]').search.includes("lang="),
          );
        };
        const shot = async (label, selector) => {
          if (width !== 390 || lang !== "tr") return;
          await p
            .locator(selector)
            .first()
            .screenshot({ path: dir + "/" + label + ".png" });
        };
        await load("/?lang=" + lang);
        await text("h1", a3.headline);
        assert.equal(await p.locator("header nav a").first().getAttribute("href"), "#oyunlar");
        assert.equal(await p.locator("[data-game-id=duel]").getAttribute("aria-pressed"), "true");
        assert.ok(await p.locator("#nasil-oynanir fieldset").isVisible());
        assert.deepEqual(
          await p.locator("[data-game-id]").evaluateAll((els) => els.map((el) => el.dataset.gameId)),
          ["duel", "marathon", "daily", "hunt", "last"],
        );
        assert.equal(await p.locator("[data-game-id=daily] b").innerText(), "8");
        assert.equal(await p.locator("#harf-avi").count(), 0);
        assert.equal(await p.evaluate(() => window.scrollY), 0);
        assert.equal(await p.locator("img[src*='hunt-win.']").count(), 0);
        const stores = await p
          .locator('a[href*="apps.apple.com"]')
          .evaluateAll((a) => a.map((el) => el.href));
        assert.equal(stores.length, 4);
        assert.ok(
          stores.every((url) => url === "https://apps.apple.com/tr/app/wodue/id6827569088"),
        );
        assert.equal(
          await p.locator('footer a[href*="kadirkasim.com"]').getAttribute("href"),
          "https://kadirkasim.com",
        );
        assert.equal(await p.locator('img[alt="' + a3.badge + '"]').count(), 2);
        await click("main a[href='#oyunlar']");
        assert.equal(new URL(p.url()).hash, "#oyunlar");
        const openNav = async () => {
          if (width < 1100) await click("header [aria-controls=wo-menu]");
        };
        if (width < 1100) {
          await openNav();
          assert.equal(await p.locator("header nav").isVisible(), true);
          assert.deepEqual((await inspect(p)).targets, []);
          await p.keyboard.press("Escape");
          assert.equal(await p.locator("header nav").isVisible(), false);
        }
        await shot("Oyunlar", "#oyunlar > div:first-child");
        for (const id of ["daily", "last", "duel", "marathon", "hunt"]) {
          await click('[data-game-id="' + id + '"]');
          await text("#chosen-game", game[id].title);
          await text("#chosen-game", game[id].intro);
          assert.match(
            await p.locator("#oyunlar figure img").first().getAttribute("src"),
            new RegExp("/" + id + "[.]"),
          );
          await click("#oyunlar figure button");
          await p.locator("dialog[open] img").evaluate((el) => el.decode());
          await p.keyboard.press("Escape");
          await p.waitForSelector("dialog", { state: "hidden" });
          await click("[aria-controls=nasil-oynanir]");
          await text("#nasil-oynanir", game[id].rules[0].heading);
          assert.deepEqual((await inspect(p)).targets, []);
          await click("#nasil-oynanir button");
        }
        for (let pass = 0; pass < 2; pass++) {
          await openNav();
          await click("header a[href='#nasil-oynanir']");
          await p.locator("#nasil-oynanir fieldset").waitFor();
          assert.equal(await p.locator("[data-game-id=duel]").getAttribute("aria-pressed"), "true");
          if (pass === 0) {
            assert.deepEqual(
              await p
                .locator("#nasil-oynanir fieldset + div [data-mark]")
                .evaluateAll((t) => t.map((x) => x.dataset.mark)),
              ["1", "2", "0", "0"],
            );
            for (const [i, ex] of game.tutorial.examples.entries()) {
              await p.locator("#nasil-oynanir fieldset button").nth(i).click();
              await button("#nasil-oynanir", game.tutorial.reveal);
              await text("#nasil-oynanir", ex.answer);
              await button("#nasil-oynanir", game.tutorial.again);
            }
            await p.locator("#nasil-oynanir fieldset button").first().click();
            await shot("Duello", "#nasil-oynanir");
          }
          await click("#nasil-oynanir button");
        }
        await click("[data-game-id=hunt]");
        await click('a[href="#harf-avi"]');
        const tile = (l) => p.locator('[data-letter="' + l + '"]');
        const press = async (q) => (width < 500 ? q.tap() : q.click());
        for (const l of "PAMUK") await press(tile(l));
        await text("#harf-avi", hunt.hint);
        await button("#harf-avi", hunt.undo);
        await button("#harf-avi", hunt.help);
        await text("#harf-avi", hunt.clue);
        await button("#harf-avi", hunt.reveal);
        await text("#harf-avi", hunt.success);
        await p
          .locator('#harf-avi img[src*="hunt-win."]')
          .first()
          .evaluate((img) => {
            img.loading = "eager";
            return img.decode();
          });
        await button("#harf-avi", hunt.retry);
        await tile("L").focus();
        await p.keyboard.type("lo");
        await p.keyboard.press("Backspace");
        await p.keyboard.type("okum");
        await text("#harf-avi", hunt.success);
        await button("#harf-avi", hunt.retry);
        for (const l of "LOKUM") await press(tile(l));
        await text("#harf-avi", hunt.success);
        await button("#harf-avi", hunt.retry);
        await tile("P").evaluate((el) => el.parentElement.scrollIntoView({ block: "center" }));
        const client = width === 390 ? await p.context().newCDPSession(p) : null;
        for (const [i, l] of [..."LOKUM"].entries()) {
          const b = await tile(l).boundingBox(),
            x = b.x + b.width / 2,
            y = b.y + b.height / 2;
          if (client)
            await client.send("Input.dispatchTouchEvent", {
              type: i ? "touchMove" : "touchStart",
              touchPoints: [{ x, y }],
            });
          else {
            await p.mouse.move(x, y, { steps: i ? 8 : 1 });
            if (!i) await p.mouse.down();
          }
        }
        if (client)
          await client.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
        else await p.mouse.up();
        await text("#harf-avi", hunt.success);
        await shot("Harf-Avi", "#harf-avi");
        await button("#harf-avi", hunt.complete);
        await text("#lokum", "Kahvenin yanında bir lokum yedim.");
        await shot("Defter", "#defter");
        await button("#defter [role=group]", hunt.practice);
        await text("#defter", hunt.practiceText);
        await button("#defter", hunt.words);
        await button("#lokum", hunt.retry);
        assert.equal(await p.locator("#lokum").count(), 0);
        await openNav();
        await click('header a[href="#ligler"]');
        await click("#ligler summary");
        await text("#ligler", a3.league.tie);
        assert.doesNotMatch(
          await p.locator("#ligler details").innerText(),
          /sanal oyuncu|virtual players?/i,
        );
        await click("#ligler figure button");
        await click("dialog button");
        await openNav();
        await click('header a[href="#sorular"]');
        for (const detail of await p.locator("#sorular details").all()) {
          const before = await detail.evaluate((d) => d.open);
          await detail.locator("summary").click();
          assert.notEqual(await detail.evaluate((d) => d.open), before);
        }
        assert.equal(await p.locator("#sorular details").count(), 7);
        await click('footer a[href="#ust"]');
        assert.equal(new URL(p.url()).hash, "#ust");
        await click("#sorular a");
        await p.waitForURL(origin + "/support?lang=" + lang);
        for (const path of ["/delete-account", "/privacy", "/", "/support"]) {
          await p.waitForFunction(() =>
            document.querySelector('footer a[href*="support"]').search.includes("lang="),
          );
          await click('footer a[href="' + path + "?lang=" + lang + '"]');
          await p.waitForURL(origin + path + "?lang=" + lang);
        }
        await p.waitForFunction(() =>
          document.querySelector('footer a[href*="support"]').search.includes("lang="),
        );
        const other = lang === "tr" ? "en" : "tr";
        const localeChange = p.waitForResponse((r) => r.url().endsWith("/api/locale"));
        await click('header [aria-pressed="false"]');
        assert.equal((await localeChange).status(), 200);
        await p.waitForURL(origin + "/support");
        await p.waitForFunction((l) => document.documentElement.lang === l, other);
        assert.ok(
          (await p.context().cookies()).some(
            (c) => c.name === "locale" && c.value === other && c.httpOnly,
          ),
        );
        await p.close();
        console.log("Interactions OK", width, lang);
      }
    for (const width of [320, 390, 768, 1280, 1440]) {
      const p = await make(width);
      for (const lang of ["tr", "en"])
        for (const path of ["/support", "/privacy", "/delete-account"]) {
          const result = await p.goto(origin + path + "?lang=" + lang);
          assert.ok(result.headers()["x-robots-tag"].includes("noindex"));
          await p.evaluate(() => document.fonts.ready);
          const stats = await inspect(p);
          assert.equal(stats.dims[0], width);
          assert.equal(stats.lang, lang);
          assert.deepEqual(stats.targets, []);
          assert.deepEqual(stats.bad, []);
          assert.ok(await p.locator('a[href="mailto:support@kadirkasim.com"]').count());
          assert.equal(await p.locator("h1").count(), 1);
          const article = p.locator("article");
          const visible = await article.innerText();
          assert.doesNotMatch(
            visible,
            /\bbeta\b|sandbox|90 (days|gün)|henüz otomatik son silme|without an enforced automatic|\{email\}/i,
          );
          assert.ok(visible.includes("Profil › Hesabım › Hesabı sil"));
          for (const phrase of ["Ayarlar", "Devam", "Hesabımı sil", "support@kadirkasim.com"])
            assert.ok(visible.includes(phrase), phrase);
          assert.equal(await article.locator("nav a").count(), 2);
          if (path !== "/support") {
            for (const term of lang === "tr" ? ["24 ay", "30 gün"] : ["24 months", "30 days"])
              assert.ok(visible.includes(term), term);
          }
          if (path === "/privacy") {
            for (const term of [
              "2026-12-16",
              "Google",
              "UMP",
              "Unity IAP",
              "QR",
              "IDFA",
              lang === "tr" ? "60 gün" : "60 days",
            ])
              assert.ok(visible.includes(term), term);
            assert.equal(await article.locator('a[href^="https://"]').count(), 3);
          }
          if (path !== "/delete-account") {
            assert.ok(visible.includes(lang === "tr" ? "Kelime Defteri" : "Word Notebook"));
          }
          if (width === 390 && lang === "tr")
            await p.screenshot({ path: ".next/document-" + path.slice(1) + ".png" });
        }
      await p.close();
      console.log("Documents OK", width);
    }
    for (const width of [320, 768]) {
      const p = await make(width);
      for (const lang of ["tr", "en"]) {
        const audit = async (name) => {
          const stats = await inspect(p);
          assert.equal(stats.dims[0], width, name + " " + lang);
          assert.deepEqual(
            stats.targets,
            [],
            name + " " + lang + " " + JSON.stringify(stats.targets),
          );
          assert.deepEqual(
            stats.overlap,
            [],
            name + " " + lang + " " + JSON.stringify(stats.overlap),
          );
        };
        await p.goto(origin + "/?lang=" + lang);
        await p.waitForFunction(() =>
          document.querySelector('footer a[href*="support"]').search.includes("lang="),
        );
        await p.locator("[aria-controls=wo-menu]").click();
        await audit("menu");
        await p.locator('header a[href="#oyunlar"]').click();
        for (const id of ["duel", "last", "marathon", "daily", "hunt"]) {
          await p.locator('[data-game-id="' + id + '"]').click();
          await p.locator("[aria-controls=nasil-oynanir]").click();
          await p.locator("#nasil-oynanir").waitFor();
          if (id === "duel") {
            await p.locator("#nasil-oynanir fieldset button").last().click();
            await p.locator("#nasil-oynanir fieldset + div + button").click();
          }
          await audit(id);
        }
        await p.locator("#harf-avi [data-letter=L]").focus();
        await p.keyboard.type("lokum");
        await audit("solved");
        await p.locator("#harf-avi button").first().click();
        await p.locator("#defter [role=group] button").last().click();
        await p.locator("#ligler summary").click();
        await p
          .locator("#sorular summary")
          .evaluateAll((els) => els.forEach((el) => (el.parentElement.open = true)));
        await audit("details");
      }
      console.log("Extra layouts OK", width);
      await p.close();
    }
    // Exercise visible links with real pointer clicks. Cancel external navigation and mail.
    let clicked = 0;
    const external = new Set([
      "https://kadirkasim.com/",
      "https://apps.apple.com/tr/app/wodue/id6827569088",
      "mailto:support@kadirkasim.com",
      "https://unity.com/legal/game-player-and-app-user-privacy-policy",
      "https://docs.unity.com/en-us/iap/privacy-and-consent/overview",
      "https://policies.google.com/privacy?hl=tr",
      "https://policies.google.com/privacy?hl=en",
    ]);
    for (const width of [390, 1440]) {
      const p = await make(width);
      await p.emulateMedia({ reducedMotion: "no-preference" });
      for (const lang of ["tr", "en"])
        for (const path of ["/", "/support", "/privacy", "/delete-account", "/dictionary"]) {
          await p.goto(origin + path + "?lang=" + lang);
          await p.waitForFunction(() =>
            document.querySelector('footer a[href*="support"]').search.includes("lang="),
          );
          for (const link of ["/dictionary", "/support"]) {
            assert.equal(await p.locator('header a[href^="' + link + '"]').count(), 0);
            assert.equal(await p.locator('footer a[href="' + link + '?lang=' + lang + '"]').count(), 1);
          }
          if (path !== "/") {
            const city = p.locator('main img[src*="istanbul."]');
            assert.ok(await city.isVisible());
            await city.evaluate((el) => el.decode());
          }
          await p.keyboard.press("Tab");
          const skip = p.locator('a[href="#content"]');
          assert.ok(
            await skip.evaluate(
              (el) =>
                el === document.activeElement && getComputedStyle(el).outlineStyle === "solid",
            ),
          );
          await p.keyboard.press("Enter");
          assert.equal(new URL(p.url()).hash, "#content");
          await p.evaluate(() => {
            document.addEventListener(
              "click",
              (e) => {
                const a = e.target.closest("a");
                if (a && e.isTrusted) {
                  e.preventDefault();
                  a.dataset.checkedUrl = a.href;
                }
              },
              true,
            );
          });
          const links = await p.locator('a:not([href="#content"])').all();
          for (const a of links) {
            if (width === 390 && (await a.evaluate((el) => !!el.closest("#wo-menu"))))
              await p.locator("[aria-controls=wo-menu]").click();
            if (!(await a.isVisible())) continue;
            const href = await a.evaluate((el) => el.href);
            const u = new URL(href);
            if (u.origin === origin) {
              assert.ok(["/", "/support", "/delete-account", "/privacy", "/dictionary"].includes(u.pathname));
              assert.equal(u.searchParams.get("lang"), lang);
              if (u.hash)
                assert.ok(
                  [
                    "#ust",
                    "#oyunlar",
                    "#nasil-oynanir",
                    "#ligler",
                    "#sorular",
                    "#harf-avi",
                    "#demo",
                    "#maraton",
                  ].includes(u.hash),
                );
            } else assert.ok(external.has(href), href);
            await a.click();
            assert.equal(await a.getAttribute("data-checked-url"), href);
            clicked++;
          }
          const other = lang === "tr" ? "en" : "tr";
          await p.locator('header [aria-pressed="false"]').click();
          await p.waitForFunction((l) => document.documentElement.lang === l, other);
          assert.equal(new URL(p.url()).pathname, path);
          assert.equal(new URL(p.url()).hash, "#content");
        }
      await p.goto(origin + "/support?lang=tr");
      await p.waitForFunction(() =>
        document.querySelector('footer a[href*="support"]').search.includes("lang="),
      );
      if (width === 390) await p.locator("[aria-controls=wo-menu]").click();
      await p.locator('header a[href*="#nasil-oynanir"]').click();
      await p.locator("#nasil-oynanir fieldset").waitFor();
      await p.locator("#nasil-oynanir figure button").click();
      await p.locator("dialog img").evaluate((el) => el.decode());
      await p.keyboard.press("Escape");
      assert.ok(
        await p
          .locator("#nasil-oynanir figure button")
          .evaluate((el) => el === document.activeElement),
      );
      await p.close();
    }
    console.log("Link clicks checked", clicked, "+ keyboard skip and locale on every page");
  } finally {
    await browser.close();
  }
  assert.deepEqual(errors, []);
}
run().catch((e) => {
  console.error(e, errors.slice(0, 8));
  process.exitCode = 1;
});
