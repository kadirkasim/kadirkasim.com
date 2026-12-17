"use client";

import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";
import type { Locale } from "@/lib/locale";
import en from "../../../content/wodue/hunt.json";
import tr from "../../../content/tr/wodue/hunt.json";
import { media } from "./media";
import Zoom from "./Zoom";
import styles from "./Hunt.module.css";

const yesterday = "PAMUK";
const extra = "LO";
const answer = "LOKUM";
const found = ["KUPA", "OKUL"];

// Match the Unity wheel, starting at twelve o’clock and moving clockwise.
const wheel = [..."KUPALOM"].map((letter, i, all) => {
  const angle = (2 * Math.PI * i) / all.length;
  const x = (50 + 38 * Math.sin(angle)).toFixed(2);
  const y = (50 - 38 * Math.cos(angle)).toFixed(2);
  return { letter, x, y };
});

function tiles(word: string) {
  return [...word].map((letter) => (
    <span key={letter} className={extra.includes(letter) ? styles.gold : undefined}>
      {letter}
    </span>
  ));
}

export function WordNotebook({
  locale,
  showEntry,
  retry,
}: {
  locale: Locale;
  showEntry?: boolean;
  retry?: () => void;
}) {
  const copy = locale === "tr" ? tr : en;
  const [practice, setPractice] = useState(false);

  return (
    <section id="defter" className={styles.book} aria-labelledby="book-title">
      <div className={styles.inner}>
        <div className={styles.bookCopy}>
          <p className={styles.label}>
            <span className={styles.paper} aria-hidden="true">
              <img src={media.notebookIcon.src} width={54} height={23} loading="lazy" alt="" />
              <svg
                viewBox="0 0 54 23"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
              >
                <path d="M14 7h28M14 11.5h28M14 16h17" />
              </svg>
            </span>
            {copy.book}
          </p>
          <h2 id="book-title">
            {copy.secondChance} <em>{copy.again}</em>
          </h2>
          {showEntry && (
            <div className={styles.entry} id="lokum" tabIndex={-1}>
              <span>
                {copy.example} · {copy.source}
              </span>
              <h3 lang="tr">{answer}</h3>
              <p lang="tr">{copy.sentence}</p>
              {copy.meaning && <p>{copy.meaning}</p>}
              <button className={styles.retry} onClick={retry}>
                {copy.retry}
              </button>
            </div>
          )}
          <div className={styles.switcher} role="group" aria-label={copy.views}>
            <button aria-pressed={!practice} onClick={() => setPractice(false)}>
              {copy.words}
            </button>
            <button aria-pressed={practice} onClick={() => setPractice(true)}>
              {copy.practice}
            </button>
          </div>
          <p className={styles.body} aria-live="polite">
            {practice ? copy.practiceText : copy.wordsText}
          </p>
          <p className={styles.note}>{copy.device}</p>
        </div>
        <figure className={styles.screen}>
          <div className={styles.frame}>
            <Zoom
              image={practice ? media.practice : media.notebook}
              alt={practice ? copy.practiceAlt : copy.notebookAlt}
              locale={locale}
            />
          </div>
          <figcaption>{copy.preview}</figcaption>
        </figure>
      </div>
    </section>
  );
}

export default function Hunt({ locale, children }: { locale: Locale; children: ReactNode }) {
  const copy = locale === "tr" ? tr : en;
  const [word, setWord] = useState("");
  const [hint, setHint] = useState(false);
  const [entry, setEntry] = useState(false);
  const board = useRef<HTMLDivElement>(null);
  const complete = useRef<HTMLButtonElement>(null);
  const solved = word === answer;
  const full = word.length === answer.length;
  const points = [...word]
    .map((letter) => {
      const tile = wheel.find((point) => point.letter === letter)!;
      return tile.x + "," + tile.y;
    })
    .join(" ");

  useEffect(() => {
    if (solved) complete.current?.focus({ preventScroll: true });
  }, [solved]);

  function select(letter: string, dragging = false) {
    setWord((current) => {
      if (current === answer) return current;
      if (current.length === answer.length) return dragging ? current : letter;
      return current.includes(letter) ? current : current + letter;
    });
  }

  function keyDown(event: KeyboardEvent<HTMLElement>) {
    if (event.ctrlKey || event.altKey || event.metaKey || solved) return;
    const key = event.key.toLocaleUpperCase("tr-TR");
    if (key === "BACKSPACE") {
      event.preventDefault();
      setWord((value) => value.slice(0, -1));
    } else if (key.length === 1 && wheel.some((tile) => tile.letter === key)) {
      event.preventDefault();
      if (!event.repeat) select(key);
    }
  }

  function begin(event: PointerEvent<HTMLButtonElement>, letter: string) {
    if (!event.isPrimary || event.button !== 0) return;
    event.currentTarget.focus({ preventScroll: true });
    event.currentTarget.setPointerCapture(event.pointerId);
    select(letter);
  }

  function drag(event: PointerEvent<HTMLButtonElement>) {
    if (!event.currentTarget.hasPointerCapture(event.pointerId)) return;
    const button = document.elementFromPoint(event.clientX, event.clientY)?.closest("button");
    if (button?.dataset.letter && board.current?.contains(button)) {
      select(button.dataset.letter, true);
    }
  }

  function retry() {
    setEntry(false);
    setHint(false);
    setWord("");
    requestAnimationFrame(() => {
      board.current?.querySelector("button")?.focus({ preventScroll: true });
      board.current?.scrollIntoView({ block: "center" });
    });
  }

  function openBook() {
    setEntry(true);
    requestAnimationFrame(() => {
      const item = document.getElementById("lokum");
      item?.focus({ preventScroll: true });
      item?.scrollIntoView({ block: "center" });
    });
  }

  const message = full
    ? copy.hint + (hint ? " " + copy.clue : "")
    : hint
      ? copy.clue
      : copy.keyboard;

  return (
    <>
      <section
        id="harf-avi"
        className={styles.hunt}
        aria-labelledby="hunt-title"
        tabIndex={-1}
        onKeyDown={keyDown}
      >
        <div className={styles.inner}>
          <div className={styles.intro}>
            <p className={styles.label}>{copy.label}</p>
            <h2 id="hunt-title">
              {copy.title} <em>{copy.titleEnd}</em>
            </h2>
            <div className={styles.seed} lang="tr" aria-hidden="true">
              {tiles(yesterday)}
              <b>+</b>
              {tiles(extra)}
            </div>
            <p className={styles.body}>{copy.intro}</p>
            <div className={styles.words} role="group" aria-label={copy.found}>
              {found.map((value) => (
                <span lang="tr" key={value}>
                  <svg aria-hidden="true" width="17" height="17" viewBox="0 0 20 20">
                    <path
                      d="m3 10 5 5 9-10"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="3"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                  {value}
                </span>
              ))}
            </div>
            <h3>{solved ? copy.success : copy.question}</h3>
            <div className={styles.boxes} data-solved={solved} aria-hidden="true">
              {[...answer].map((letter, i) => (
                <span key={letter}>{word[i]}</span>
              ))}
            </div>
            <p className={styles.message} role="status" aria-atomic="true">
              <span className="sr-only">{solved ? copy.success : [...word].join(" ") + " "}</span>
              {!solved && message}
            </p>
          </div>
          {solved ? (
            <div className={styles.result}>
              <img
                className={styles.celebrate}
                alt=""
                src={media.celebrate.src}
                width={media.celebrate.width}
                height={media.celebrate.height}
              />
              <button className={styles.primary} ref={complete} onClick={openBook}>
                {copy.complete}
              </button>
              <button className={styles.retry} onClick={retry}>
                {copy.retry}
              </button>
              <div className={styles.win}>
                <Zoom image={media.huntWin} alt={copy.resultAlt} locale={locale} />
              </div>
            </div>
          ) : (
            <div className={styles.play}>
              <div role="group" className={styles.wheel} ref={board} aria-label={copy.letters}>
                <img
                  alt=""
                  className={styles.center}
                  src={media.huntIcon.src}
                  width={68}
                  height={68}
                  loading="lazy"
                />
                <svg aria-hidden="true" className={styles.trail} viewBox="0 0 100 100">
                  <polyline
                    points={points}
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="3.6"
                    strokeLinejoin="round"
                  />
                </svg>
                {wheel.map(({ letter, x, y }) => (
                  <button
                    key={letter}
                    data-letter={letter}
                    className={extra.includes(letter) ? styles.gold : undefined}
                    style={{ left: x + "%", top: y + "%" }}
                    aria-pressed={word.includes(letter)}
                    onPointerDown={(event) => begin(event, letter)}
                    onPointerMove={drag}
                    onClick={(event) => {
                      if (event.detail === 0) select(letter);
                    }}
                  >
                    {letter}
                  </button>
                ))}
              </div>
              <div className={styles.controls}>
                <button disabled={!word} onClick={() => setWord(word.slice(0, -1))}>
                  {copy.undo}
                </button>
                <button aria-pressed={hint} onClick={() => setHint(!hint)}>
                  {copy.help}
                </button>
                <button onClick={() => setWord(answer)}>{copy.reveal}</button>
              </div>
            </div>
          )}
        </div>
      </section>
      {children}
      <WordNotebook locale={locale} showEntry={entry} retry={retry} />
    </>
  );
}
