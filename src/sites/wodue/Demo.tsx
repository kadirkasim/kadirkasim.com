"use client";

import { useEffect, useReducer, useRef, useState, type KeyboardEvent } from "react";
import type tr from "../../../content/tr/wodue/demo.json";
import {
  begin, finished, keyboard, letters, markGuess, nova, novaSeconds, play, puzzle, secondsPerGuess, type Mode,
} from "./demoGame";
import { media } from "./media";
import s from "./Demo.module.css";

type Props = {
  mode: Mode;
  id: string;
  name: string;
  copy: typeof tr;
  legend: string[];
};

const total = (scores: number[]) => scores.reduce((a, b) => a + b, 0);
const clock = (value: number) => Math.floor(value / 60) + ":" + String(value % 60).padStart(2, "0");
const symbols = ["M4 12l5 5L20 6", "M3 8h17l-4-4m5 12H4l4 4", "M6 6l12 12M6 18 18 6"];

function Mark({ index }: { index: number }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" width="14" height="14">
      <path d={symbols[index]} stroke="currentColor" strokeWidth="3" strokeLinecap="round"
        strokeLinejoin="round" fill="none" />
    </svg>
  );
}

function Timer({ started, label }: { started?: number; label: string }) {
  const [now, setNow] = useState(0);
  useEffect(() => {
    if (started === undefined) return;
    const update = () => setNow(Date.now());
    update();
    const id = window.setInterval(update, 250);
    return () => clearInterval(id);
  }, [started]);
  const elapsed = started === undefined ? 0 : Math.max(0, now - started);
  const left = Math.max(0, secondsPerGuess - Math.floor(elapsed / 1000));
  return <b role="timer" aria-label={label} data-low={left <= 10}>{clock(left)}</b>;
}

export default function Demo({ mode, id, name, copy: t, legend }: Props) {
  const [state, dispatch] = useReducer(play, mode, begin);
  const [hint, setHint] = useState(false);
  const [largeKeys, setLargeKeys] = useState(false);
  const [dictionary, setDictionary] = useState<typeof import("./dictionary")>();
  const [words, setWords] = useState<Set<string> | null>();
  const [failed, setFailed] = useState(false);
  const pending = useRef(false);
  const board = useRef<HTMLDivElement>(null);
  const advance = useRef<HTMLButtonElement>(null);
  const { index, result, draft, scores, guesses, started, error } = state;
  const round = puzzle(mode, index);
  const size = round.answer.length;
  const submitted = [...round.clues, ...guesses];
  const rows = submitted.map((word) => ({ word, marks: markGuess(word, round.answer) }));
  const known = new Map<string, number>();
  for (const row of rows) {
    row.marks.forEach((mark, i) => {
      const key = row.word[i];
      known.set(key, Math.min(known.get(key) ?? 2, mark));
    });
  }

  const points = total(scores);
  const opponent = total(nova.slice(0, scores.length));
  const seconds = Math.round(state.elapsed / 1000);
  const end = finished(state);
  const duel = mode === "duel";
  const hintText = (duel || mode === "marathon") && t[mode].hints[index];
  const duelOutcome = points - opponent || novaSeconds - seconds;
  const announcement = duel && end
    ? duelOutcome > 0 ? t.victory : duelOutcome < 0 ? t.lose : t.tie
    : result === "timeout" ? t.timeout
    : result === "missed" ? t.missed
    : mode === "marathon" && end ? t.full : t.correct;
  const help = duel && !guesses.length && !draft && started === undefined ? t.press : t.keyboard;
  const message = error === "loading" || error === "failed"
    ? (words ? t.ready : failed || words === null ? t.failed : t.loading)
    : error && t[error];
  const icon = media[`${mode}Icon`];

  function prepare() {
    if (dictionary || pending.current) return;
    pending.current = true;
    setFailed(false);
    import("./dictionary").then(setDictionary, () => {
      pending.current = false;
      setFailed(true);
    });
  }

  useEffect(() => dictionary?.accepted.watch(setWords), [dictionary]);

  // A deadline also checked on every input survives background timer throttling.
  useEffect(() => {
    if (started === undefined) return;
    const timeout = window.setTimeout(() => {
      dispatch({ type: "tick", now: Date.now() });
    }, Math.max(0, started + secondsPerGuess * 1000 - Date.now()));
    return () => clearTimeout(timeout);
  }, [started]);

  useEffect(() => {
    if (result && board.current?.contains(document.activeElement)) {
      advance.current?.focus({ preventScroll: true });
    }
  }, [result]);

  function input(key: string) {
    const now = Date.now();
    prepare();
    if (key === "Enter") {
      // The independent demo must remain solvable if its example leaves the live list.
      const allowed = draft === round.answer ? new Set([draft]) : words ?? undefined;
      dispatch({ type: "send", now, words: allowed, failed: failed || words === null });
    } else if (key === "Backspace") dispatch({ type: "undo", now });
    else dispatch({ type: "type", letter: key, now });
  }

  function keyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.metaKey || event.altKey || event.ctrlKey || event.nativeEvent.isComposing || result) return;
    if (event.key === "Enter" && (event.target as HTMLElement).closest("button:not([data-key])")) return;
    if (event.key === "Backspace" || event.key === "Enter" || /^\p{Letter}$/u.test(event.key)) {
      event.preventDefault();
      if (!event.repeat || event.key === "Backspace") input(event.key);
    }
  }

  function proceed() {
    dispatch({ type: "advance" });
    setHint(false);
    board.current?.focus({ preventScroll: true });
    board.current?.scrollIntoView({ block: "center" });
  }

  const label = duel ? t.set : mode === "last" ? t.board : t.answer;
  const current = submitted.length;
  return (
    <section className={s.demo} aria-labelledby="demo-title">
      <div className={s.wrap}>
        <div className={s.intro}>
          <div className={s.kicker}>
            <span aria-hidden="true">
              <img src={icon.src} width={icon.width} height={icon.height} alt="" loading="lazy" />
              {mode === "daily" && <b>8</b>}
            </span>
            {name} · {t.sample}
          </div>
          <h2 id="demo-title">{t[mode].lead} <em>{t[mode].accent}</em></h2>
          <p>{t[mode].text}</p>
          <ul className={s.guide}>
            {legend.map((item, i) => (
              <li key={item}><i data-mark={i}><Mark index={i} /></i>{item}</li>
            ))}
          </ul>
          <p className={s.note}>{t[mode].note}</p>
        </div>
        <div className={s.column}>
          <div id={id} ref={board} role="group" tabIndex={0} aria-label={name + " · " + t.sample}
            data-demo={mode} className={s.panel} onFocus={prepare} onPointerDown={prepare} onKeyDown={keyDown}>
            <div className={s.top}>
              <h3>{name}</h3>
              <span>{round.total > 1 ? label + " " + (index + 1) + "/" + round.total : t.sample}</span>
            </div>
            <div className={s.hud} aria-live="off">
              {duel ? (
                <>
                  <span>{t.me} <b>{points}</b></span>
                  {result ? <b>+{scores[index]}</b> : <Timer started={started} label={t.time} />}
                  <span>Nova <b>{opponent}</b></span>
                </>
              ) : mode === "marathon" ? (
                <><span>{t.streak} <b>{result === "missed" ? 0 : points}</b></span>
                <span>{t.record} <b>{state.best}</b></span></>
              ) : mode === "last" ? (
                <><span>{t.stars} <b>{points}/6</b></span>
                <span aria-hidden="true" className={s.stars}>
                  {Array.from({ length: 6 }, (_, i) => (
                    <svg width="18" height="18" viewBox="0 0 20 20" key={i} fill={i < points ? "#ffae18" : "#d5c7eb"}>
                      <path d="M10 0l3 6.4 7 .9-5.2 4.9 1.4 7L10 16l-6.2 3.2 1.4-7L0 7.3l7-.9Z" />
                    </svg>
                  ))}
                </span></>
              ) : (
                <><span>{t.guess} <b>{Math.min(guesses.length + 1, 6)}/6</b></span>
                <span>{size} {t.letters}</span></>
              )}
            </div>
            <div className={s.grid} data-size={size} key={index}>
              {Array.from({ length: round.clues.length + round.attempts }, (_, line) => {
                const active = !result && line === current;
                const row = rows[line];
                const word = row?.word ?? (active ? draft : "");
                return (
                  <div className={s.row} data-active={active} key={line}>
                    {Array.from({ length: size }, (_, col) => {
                      const mark = row?.marks[col];
                      return (
                        <span key={col} data-mark={mark} data-cursor={active && col === draft.length}>
                          <span lang="tr">{word[col]}</span>
                          {mark !== undefined && <Mark index={mark} />}
                        </span>
                      );
                    })}
                  </div>
                );
              })}
            </div>
            <div className={s.sr} role="status" aria-atomic="true">
              {rows.map(({ word, marks }) => (
                <span key={word}>{[...word].map((l, i) => l + " " + legend[marks[i]]).join(", ")}. </span>
              ))}
              {draft}
            </div>
            <div hidden={!!result} className={s.controls}>
              <div className={s.help}>
                <button
                  type="button"
                  className={s.resize}
                  aria-label={largeKeys ? t.classic : t.bigKeys}
                  title={largeKeys ? t.classic : t.bigKeys}
                  onClick={() => setLargeKeys(!largeKeys)}
                >
                  <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24"
                    stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none">
                    <path d="M2.5 19 8 5l5.5 14M4.5 14h7M15 10h7" />
                    {!largeKeys && <path d="M18.5 6.5v7" />}
                  </svg>
                </button>
                <span role="status">
                  {message && <span data-error="true">{message} </span>}
                  {hint ? hintText : !message && help}
                </span>
                {hintText && (
                  <button type="button" aria-pressed={hint} onClick={() => setHint(!hint)}>
                    {hint ? t.hide : t.hint}
                  </button>
                )}
              </div>
              <div className={s.keys} data-keyboard={largeKeys ? "large" : "classic"}>
                {keyboard.map((row, i) => (
                  <div key={row} className={s.keyRow} data-key-row={i}>
                    {[...row].map((letter) => (
                      <button
                        type="button"
                        key={letter}
                        lang="tr"
                        data-key={letter}
                        data-extra={!letters.includes(letter)}
                        onClick={() => input(letter)}
                      >
                        <span data-mark={known.get(letter)}>{letter}</span>
                      </button>
                    ))}
                    {i === keyboard.length - 1 && (
                      <button type="button" data-key="Backspace" aria-label={t.undo} onClick={() => input("Backspace")}>
                        <span>
                          <svg aria-hidden="true" width="23" height="23" viewBox="0 0 24 24" stroke="currentColor"
                            strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M9 5h12v14H9L2 12zM12 9l6 6m0-6-6 6"/>
                          </svg>
                        </span>
                      </button>
                    )}
                  </div>
                ))}
              </div>
              <button type="button" className={s.send} data-key="Enter" onClick={() => input("Enter")}>
                {t.enter}
              </button>
            </div>
            {result && (
              <div className={s.result}>
                <div role="status">
                  <h4>{announcement}</h4>
                  <p>{t.answer} · <strong lang="tr">{round.answer}</strong></p>
                  {duel && end &&
                    <p>{t.me} {points} · {clock(seconds)} / Nova {opponent} · {clock(novaSeconds)}</p>}
                  {mode === "marathon" && <p>{t.streak} · {points}</p>}
                </div>
                <button type="button" ref={advance} className={s.send} onClick={proceed} data-advance="">
                  {end ? t.tryAgain : duel ? t.nextSet : mode === "last" ? t.nextBoard : t.next}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
