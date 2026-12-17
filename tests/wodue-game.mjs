// Run with Node 22.21.1: node --test tests/wodue-game.mjs
import assert from "node:assert/strict";
import test from "node:test";
import dictionary from "../content/wodue/guesses.json" with { type: "json" };
import {
  begin, finished, keyboard, letters, markGuess, play, puzzle, secondsPerGuess,
} from "../src/sites/wodue/demoGame.ts";

const words = new Set(dictionary.words.split(" "));
const board = (state) => puzzle(state.mode, state.index);
const advance = (state) => play(state, { type: "advance" });
const tick = (state, now) => play(state, { type: "tick", now });

function type(state, text, now = 0) {
  for (const letter of text) state = play(state, { type: "type", letter, now });
  return state;
}

function guess(state, word, now = 0) {
  return play(type(state, word, now), { type: "send", now, words, failed: false });
}

function miss(state) {
  const { answer, clues, attempts } = board(state);
  const candidates = ["KALEM", "KİTAP", "ŞEKER", "BULUT", "ARMUT", "YEŞİL", "ÇOCUK"];
  for (const word of candidates.filter((w) => w !== answer && !clues.includes(w)).slice(0, attempts)) {
    state = guess(state, word);
  }
  assert.equal(state.result, "missed");
  return state;
}

test("classic Turkish Q layout and local v19 guess list", () => {
  assert.deepEqual(keyboard, ["QWERTYUIOPĞÜ", "ASDFGHJKLŞİ", "ZXCVBNMÖÇ"]);
  assert.equal(words.size, 41259);
  assert.match(dictionary.notice, /Apache License/);
  assert.match(dictionary.notice, /Copyright 2018 Ahmet/);
});

test("every demo answer and clue is in the local dictionary and can be typed", () => {
  assert.equal(new Set(letters).size, 29);
  const alphabet = new RegExp("^[" + letters + "]{4,7}$");
  for (const word of words) assert.match(word, alphabet);
  for (const mode of ["duel", "marathon", "daily", "last"]) {
    const answers = new Set();
    for (let i = 0; i < puzzle(mode, 0).total; i++) {
      const { answer, clues } = puzzle(mode, i);
      assert.equal(answer.length, mode === "duel" ? i + 4 : 5);
      assert.ok(!answers.has(answer));
      answers.add(answer);
      for (const word of [answer, ...clues]) assert.ok(words.has(word), word);
    }
  }
});

test("Turkish input distinguishes I and İ, normalizes letters and respects the row width", () => {
  let state = type(begin("duel"), "ıiğ");
  state = play(state, { type: "type", letter: "s\u0327", now: 0 });
  assert.equal(state.draft, "IİĞŞ");
  assert.equal(type(state, "a").draft, "IİĞŞ");
  assert.equal(play(state, { type: "undo", now: 0 }).draft, "IİĞ");
  for (const letter of ["q", "w", "x", "1", "!", "ab", ""]) {
    const rejected = play(begin("duel"), { type: "type", letter, now: 0 });
    assert.equal(rejected.error, "invalid");
    assert.equal(rejected.draft, "");
    assert.equal(rejected.started, undefined);
  }
});

test("exact matches take precedence and extra copies of a letter are grey", () => {
  assert.deepEqual(markGuess("LAMA", "ELMA"), [1, 2, 0, 0]);
  assert.deepEqual(markGuess("ANNE", "MANA"), [1, 2, 0, 2]);
  assert.deepEqual(markGuess("ARPA", "KAPI"), [1, 2, 0, 2]);
  assert.deepEqual(markGuess("IŞIK", "IŞIK"), [0, 0, 0, 0]);
});

test("duel spans four sets and accumulates points and active time only", () => {
  let state = begin("duel");
  assert.equal(board(state).total, 4);
  for (const [i, wrong] of ["ELMA", "KALEM", "YAPRAK", "PATATES"].entries()) {
    assert.equal(state.index, i);
    assert.equal(board(state).attempts, 5);
    assert.equal(state.guesses.length, 0);
    assert.equal(advance(state), state);
    const start = 100_000 * i;
    state = guess(state, wrong, start);
    state = guess(state, board(state).answer, start + 1_500);
    assert.equal(state.result, "solved");
    assert.equal(state.elapsed, (i + 1) * 1_500);
    assert.equal(finished(state), i === 3);
    assert.equal(tick(state, start + 99_000), state);
    if (!finished(state)) state = advance(state);
  }
  assert.deepEqual(state.scores, [80, 80, 80, 80]);
  assert.deepEqual(advance(state), begin("duel"));
});

test("duel awards 100 to 20 points or zero on five misses", () => {
  const wrong = ["ELMA", "KALE", "MASA", "KARE", "OYUN"];
  let state = begin("duel");
  for (const [i, word] of wrong.entries()) {
    const solved = guess(state, board(state).answer);
    assert.deepEqual(solved.scores, [100 - 20 * i]);
    state = guess(state, word);
  }
  assert.equal(state.result, "missed");
  assert.deepEqual(state.scores, [0]);
  assert.equal(advance(state).index, 1);
});

test("duel starts on first input and gives a new 60 seconds per accepted guess", () => {
  assert.equal(secondsPerGuess, 60);
  const game = tick(begin("duel"), 90_000);
  assert.equal(game.started, undefined);
  const first = type(game, "elma", 90_000);
  const next = play(first, { type: "send", now: 149_999, words, failed: false });
  assert.equal(next.started, 149_999);
  assert.equal(next.elapsed, 59_999);
  assert.equal(tick(next, 209_998).result, undefined);
  const loss = guess(next, board(next).answer, 209_999);
  assert.equal(loss.result, "timeout");
  assert.deepEqual(loss.scores, [0]);
  assert.equal(loss.elapsed, 119_999);
  assert.deepEqual(tick(next, 500_000), loss);
});

test("incomplete, unknown and repeated guesses never consume attempts or restart the clock", () => {
  const first = guess(begin("duel"), "ELMA", 0);
  for (const [word, error] of [["ka", "short"], ["zzzz", "unknown"], ["elma", "repeat"]]) {
    const rejected = guess(first, word, 59_000);
    assert.equal(rejected.error, error);
    assert.deepEqual(rejected.guesses, ["ELMA"]);
    assert.equal(tick(rejected, 60_000).result, "timeout");
  }
});

test("a pending or failed dictionary does not cost an attempt or discard typed letters", () => {
  const state = type(begin("daily"), "çilek");
  for (const failed of [false, true]) {
    const pending = play(state, { type: "send", now: 0, failed });
    assert.equal(pending.error, failed ? "failed" : "loading");
    assert.equal(pending.draft, "ÇİLEK");
    assert.deepEqual(pending.guesses, []);
    assert.equal(guess(pending, "").result, "solved");
  }
});

test("daily is a single untimed five-letter board with six attempts", () => {
  const game = begin("daily");
  assert.equal(board(game).total, 1);
  assert.equal(board(game).attempts, 6);
  const input = type(game, "çi");
  assert.equal(tick(input, 600_000), input);
  const solved = guess(input, "lek", 600_000);
  assert.equal(solved.result, "solved");
  assert.equal(solved.elapsed, 0);
  assert.deepEqual(advance(miss(game)), game);
});

test("marathon ends on a miss and keeps the best streak when replaying", () => {
  let state = begin("marathon");
  assert.equal(board(state).attempts, 6);
  for (let i = 1; i <= 2; i++) {
    state = advance(guess(state, board(state).answer));
    assert.equal(state.best, i);
  }
  state = miss(state);
  assert.equal(finished(state), true);
  assert.deepEqual(state.scores, [1, 1, 0]);
  const replay = advance(state);
  assert.deepEqual(replay, { ...begin("marathon"), best: 2 });
  assert.equal(miss(replay).best, 2);
});

test("marathon can reach the final demo word without overrunning the list", () => {
  let state = begin("marathon");
  const total = board(state).total;
  for (let i = 0; i < total; i++) {
    const solved = guess(state, board(state).answer, i * 90_000);
    assert.equal(finished(solved), i === total - 1);
    state = advance(solved);
  }
  assert.deepEqual(state, { ...begin("marathon"), best: total });
});

test("each Last Move clue pair has a unique solution in the demo dictionary", () => {
  const candidates = [...words].filter((word) => word.length === 5);
  for (let i = 0; i < 3; i++) {
    const { answer, clues } = puzzle("last", i);
    assert.equal(clues.length, 2);
    const patterns = clues.map((clue) => markGuess(clue, answer).join(""));
    const matches = candidates.filter((word) =>
      clues.every((clue, j) => markGuess(clue, word).join("") === patterns[j]),
    );
    assert.deepEqual(matches, [answer]);
  }
});

test("Last Move rejects existing clues and awards two, one or zero stars per board", () => {
  let state = begin("last");
  assert.equal(board(state).total, 3);
  assert.equal(board(state).attempts, 2);
  for (const clue of board(state).clues) {
    const rejected = guess(state, clue);
    assert.equal(rejected.error, "repeat");
    assert.deepEqual(rejected.guesses, []);
  }
  state = advance(guess(state, board(state).answer));
  state = advance(guess(guess(state, "KALEM"), board(state).answer));
  state = miss(state);
  assert.deepEqual(state.scores, [2, 1, 0]);
  assert.equal(finished(state), true);
  assert.deepEqual(advance(state), begin("last"));
});
