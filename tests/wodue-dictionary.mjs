import { test } from "node:test";
import assert from "node:assert/strict";
import { checkSpelling, similarWord, validSource, prepareSuggestion } from "../src/sites/wodue/wordCheck.ts";
import data from "../content/wodue/guesses.json" with { type: "json" };
import picks from "../content/wodue/discover.json" with { type: "json" };

const words = new Set(data.words.split(" "));

test("all accepted guesses and featured words round trip in Turkish", () => {
  for (const word of words) assert.equal(checkSpelling(word.toLocaleLowerCase("tr-TR")).word, word);
  for (const word of picks.words) assert.ok(words.has(word), word);
  for (const n of [4, 5, 6, 7]) assert.ok(picks.words.filter((w) => w.length === n).length > 1);
});

test("dotted I, NFC and circumflexes", () => {
  for (const [raw, normalized] of [[" işıK ", "İŞIK"], ["ışık", "IŞIK"], ["kedi", "KEDİ"],
    ["I\u0307ncir", "İNCİR"], ["kâğıt", "KAĞIT"], ["millî", "MİLLİ"], ["rüzgâr", "RÜZGAR"]])
    assert.equal(checkSpelling(raw).word, normalized);
  assert.equal(similarWord("KEDI", words), "KEDİ");
  assert.equal(similarWord("GUNES", words), "GÜNEŞ");
});

test("invalid input cannot turn into a valid word by truncation or expansion", () => {
  for (const raw of ["  ", "kitaplar", "su", "ßan", "kedi!", "kit ap", "ağ2ç", "XOXO"])
    assert.ok(checkSpelling(raw).error, raw);
});

test("optional sources accept web links only", () => {
  for (const link of ["", "https://example.org/mevsim", "http://example.org"]) assert.ok(validSource(link));
  for (const link of ["https://", "javascript:alert(1)", "data:text/html,ok", "https://a:b@example.org", "https://example.org/a b"])
    assert.ok(!validSource(link));
});

test("source checks use the original percent-decoded citation including removed segments", () => {
  const base = "https://example.org/";
  for (const value of ["ders-1_2", "sözlük/ışıK", "a%C4%9Fa%C3%A7", "a".repeat(500 - base.length)])
    assert.ok(validSource(base + value), value);
  for (const value of ["user", "Users/../text", "abc%2FPrOfIl", "kullanıcı", "s%40x", "a b", "a\\b",
    "example#x", "abc?", "a%3fb", "abc%23foo", "%25", "bad%", "%40", "%2540", "%00", "12345/67",
    "१२३४५६७", "account/a", "x/telefon/", "%75sers/name", "a".repeat(501 - base.length)])
    assert.equal(validSource(base + value), false, value);
  for (const value of ["https://localhost", "http://127.1", "https://[::1]", "http://2130706433",
    "https://example", "http://user:pw@host.io", "https://example.org:8080/123", "https://example..org",
    "https://10.0.0.1/soz", "https://x.localhost", "https://example.org:1000000/"])
    assert.equal(validSource(value), false, value);
});

test("preview payload is normalized, allowlisted and uses raw UTF-16 lengths", () => {
  const draft = { word: " sükût ", meaning: "   ", sentence: "  örnek\tcümle\n", source: "", id: 42 };
  const { payload } = prepareSuggestion(draft);
  assert.deepEqual(payload, { word: "SÜKUT", sentence: "örnek\tcümle" });
  for (const key of ["meaning", "sentence"]) {
    assert.ok(prepareSuggestion({ ...draft, [key]: "🌙".repeat(150) }).payload);
    for (const s of ["🌙".repeat(150) + " ", "\x00", "\x0B", "\x0C", "\x1f", "\x7f", "x\u009f"])
      assert.equal(prepareSuggestion({ ...draft, [key]: s }).field, key);
  }
  assert.equal(prepareSuggestion({ ...draft, source: " ".repeat(501) }).field, "source");
});
