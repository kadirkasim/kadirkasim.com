// Same three rows as the app. Q, W and X are keyboard keys outside the Turkish alphabet.
export const keyboard = ["QWERTYUIOPĞÜ", "ASDFGHJKLŞİ", "ZXCVBNMÖÇ"] as const;
export const letters = keyboard.join("").replace(/[QWX]/g, "");
export type Mode = "duel" | "marathon" | "daily" | "last";
type Result = "solved" | "missed" | "timeout";
export type Message = "short" | "unknown" | "repeat" | "invalid" | "loading" | "failed";

// Independent examples. No live daily answer, leaderboard or opponent data.
const duel = ["KEDİ", "GÜNEŞ", "KARPUZ", "UÇURTMA"];
const marathon = [
  "LİMON", "BULUT", "KÖPRÜ", "SİMİT", "GÖLGE", "ÇİÇEK",
  "YÜZÜK", "ARMUT", "RESİM", "ORMAN", "KİRAZ", "KİLİT",
];
const last = [
  ["BALIK", "ARTIK", "BAVUL"],
  ["DENİZ", "DÖNER", "NAZİK"],
  ["BAHÇE", "BADEM", "SEHPA"],
];

export const nova = [60, 80, 40, 60];
export const novaSeconds = 148;
export const secondsPerGuess = 60;

export function puzzle(mode: Mode, index: number) {
  switch (mode) {
    case "duel":
      return { answer: duel[index], clues: [], attempts: 5, total: duel.length };
    case "marathon":
      return { answer: marathon[index], clues: [], attempts: 6, total: marathon.length };
    case "last": {
      const [answer, ...clues] = last[index];
      return { answer, clues, attempts: 2, total: last.length };
    }
    case "daily":
      return { answer: "ÇİLEK", clues: [], attempts: 6, total: 1 };
  }
}

// Reserve exact matches first, so LAMA's final A gets the only A in ELMA.
export function markGuess(guess: string, answer: string): number[] {
  const available = [...answer].filter((letter, index) => letter !== guess[index]);
  return [...guess].map((letter, index) => {
    if (letter === answer[index]) return 0;
    const slot = available.indexOf(letter);
    if (slot === -1) return 2;
    available.splice(slot, 1);
    return 1;
  });
}

export type GameState = {
  mode: Mode;
  index: number;
  guesses: string[];
  draft: string;
  error?: Message;
  result?: Result;
  scores: number[];
  best: number;
  started?: number;
  elapsed: number;
};

export function begin(mode: Mode): GameState {
  return { mode, index: 0, guesses: [], draft: "", scores: [], best: 0, elapsed: 0 };
}

type Action =
  | { type: "type"; letter: string; now: number }
  | { type: "undo" | "tick"; now: number }
  | { type: "send"; now: number; words?: Set<string>; failed: boolean }
  | { type: "advance" };

export function finished(state: GameState) {
  return state.index + 1 === puzzle(state.mode, state.index).total ||
    (state.mode === "marathon" && state.result === "missed");
}

function finish(state: GameState, result: Result): GameState {
  const gain = state.mode === "duel" ? 120 - state.guesses.length * 20
    : state.mode === "last" ? 3 - state.guesses.length : 1;
  const scores = [...state.scores, result === "solved" ? gain : 0];
  return {
    ...state, result, scores, draft: "", error: undefined, started: undefined,
    best: state.mode === "marathon" ? Math.max(state.best, state.index + (result === "solved" ? 1 : 0)) : 0,
  };
}

export function play(state: GameState, action: Action): GameState {
  const { mode, index, started, guesses, draft } = state;
  const { answer, attempts, clues } = puzzle(mode, index);
  if (action.type === "advance") {
    if (!state.result) return state;
    const fresh = { ...begin(mode), best: state.best };
    return finished(state) ? fresh : {
      ...fresh, index: index + 1, scores: state.scores, elapsed: state.elapsed,
    };
  }
  if (state.result) return state;
  const used = started === undefined ? 0 : Math.max(0, action.now - started);
  if (used >= secondsPerGuess * 1000) {
    return finish({ ...state, elapsed: state.elapsed + secondsPerGuess * 1000 }, "timeout");
  }
  if (action.type === "tick") return state;
  if (action.type === "undo") return { ...state, draft: draft.slice(0, -1), error: undefined };
  if (action.type === "type") {
    const letter = action.letter.normalize("NFC").toLocaleUpperCase("tr-TR");
    if (letter.length !== 1 || !letters.includes(letter)) return { ...state, error: "invalid" };
    const replace = state.error === "unknown" || state.error === "repeat";
    if (!replace && draft.length >= answer.length) return state;
    return { ...state, draft: replace ? letter : draft + letter, error: undefined,
      started: mode === "duel" ? started ?? action.now : undefined };
  }
  if (action.type !== "send") return state;
  if (draft.length !== answer.length) return { ...state, error: "short" };
  if (clues.includes(draft) || guesses.includes(draft)) return { ...state, error: "repeat" };
  if (!action.words) return { ...state, error: action.failed ? "failed" : "loading" };
  if (!action.words.has(draft)) return { ...state, error: "unknown" };
  const next = {
    ...state, guesses: [...guesses, draft], draft: "", error: undefined,
    elapsed: state.elapsed + used, started: mode === "duel" ? action.now : undefined,
  };
  if (draft === answer) return finish(next, "solved");
  return next.guesses.length === attempts ? finish(next, "missed") : next;
}
