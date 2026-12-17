"use client";

import type { Locale } from "@/lib/locale";
import { useEffect, useRef, useState } from "react";
import en from "../../../content/wodue/games.json";
import tr from "../../../content/tr/wodue/games.json";
import { media } from "./media";
import Zoom from "./Zoom";
import Hunt, { WordNotebook } from "./Hunt";
import Demo from "./Demo";
import { markGuess } from "./demoGame";
import enDemo from "../../../content/wodue/demo.json";
import trDemo from "../../../content/tr/wodue/demo.json";
import styles from "./Games.module.css";

const gameIds = ["duel", "marathon", "daily", "hunt", "last"] as const;
type Game = (typeof gameIds)[number];

const demoIds = {
  duel: "demo", marathon: "maraton", daily: "gunun-kelimesi", hunt: "harf-avi", last: "son-hamle",
};

const shapes = {
  check: "M4 12l5 5L20 6",
  exchange: "M3 8h17l-4-4m5 12H4l4 4",
  cross: "M6 6l12 12M6 18 18 6",
  down: "M6 9l6 6 6-6",
  up: "M6 15l6-6 6 6",
  arrow: "M4 12h16m-6-6 6 6-6 6",
  eye: "M2 12Q12-2 22 12 12 26 2 12ZM15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z",
  repeat: "M4 4v6h6m-6 0a8 8 0 1 1 1 7",
};

function Icon({ name }: { name: keyof typeof shapes }) {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={shapes[name]} />
    </svg>
  );
}

const clues = ["check", "exchange", "cross"] as const;

function Tutorial({ copy }: { copy: typeof tr.tutorial }) {
  const [current, setCurrent] = useState(0);
  const [shown, setShown] = useState(false);
  const { guess, answer, tips } = copy.examples[current];
  const marks = markGuess(guess, answer);

  return (
    <div className={styles.tutorial}>
      <div>
        <h4>
          {copy.lead} <em>{copy.emphasis}</em>
        </h4>
        <p>{copy.turn}</p>
        <ul className={styles.legend}>
          {clues.map((clue, index) => (
            <li key={clue}>
              <span data-mark={index} className={styles.tile} aria-hidden="true">
                {guess[marks.indexOf(index)]}
                <Icon name={clue} />
              </span>
              <span>
                <strong>{copy.legend[index]}</strong>
                <span>
                  {copy.definitions[index]} {tips[index]}
                </span>
              </span>
            </li>
          ))}
        </ul>
      </div>
      <div className={styles.board}>
        <fieldset>
          <legend>{copy.choose}</legend>
          <div className={styles.sets}>
            {copy.examples.map((example, index) => (
              <button
                key={example.guess}
                type="button"
                aria-pressed={current === index}
                onClick={() => {
                  setCurrent(index);
                  setShown(false);
                }}
              >
                {example.guess.length} {copy.unit}
              </button>
            ))}
          </div>
        </fieldset>
        <div className={styles.tiles} aria-live="polite" aria-atomic="true">
          <span className={styles.sr}>
            {copy.guess} <span lang="tr">{guess}.</span>{" "}
            {marks.map((mark, i) => (
              <span key={i}>
                <span lang="tr">{guess[i]}</span> {copy.legend[mark]}.{" "}
              </span>
            ))}
          </span>
          <div className={styles.row} aria-hidden="true">
            {[...guess].map((letter, i) => (
              <span className={styles.tile} key={i} data-mark={marks[i]}>
                {letter}
                <Icon name={clues[marks[i]]} />
              </span>
            ))}
          </div>
          <div className={styles.row} aria-hidden="true">
            {[...answer].map((letter, i) => (
              <span key={i} className={styles.tile} data-mark={shown ? 0 : undefined}>
                {shown ? (
                  <>
                    {letter}
                    <Icon name="check" />
                  </>
                ) : (
                  "?"
                )}
              </span>
            ))}
          </div>
          <p>
            {shown ? (
              <>
                {copy.answer} <b lang="tr">{answer}</b>
              </>
            ) : (
              copy.question
            )}
          </p>
        </div>
        <button className={styles.reveal} type="button" onClick={() => setShown(!shown)}>
          <Icon name={shown ? "repeat" : "eye"} />
          {shown ? copy.again : copy.reveal}
        </button>
      </div>
    </div>
  );
}

export default function Games({ locale }: { locale: Locale }) {
  const copy = locale === "tr" ? tr : en;
  const demoCopy = locale === "tr" ? trDemo : enDemo;
  const [selection, setSelection] = useState<Game>("duel");
  const [expanded, setExpanded] = useState(true);
  const section = useRef<HTMLElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const selected = copy[selection];

  function scrollTo(id: string) {
    requestAnimationFrame(() => {
      const target = document.getElementById(id);
      // A newly enabled control may already have focus before this frame.
      // Moving it back to the fragment would swallow the first Space/Enter.
      if (!target || (target !== document.activeElement && target.contains(document.activeElement)) ||
          document.querySelector("dialog[open]")) return;
      target.focus({ preventScroll: true });
      target.scrollIntoView({ block: "start" });
    });
  }

  // A direct demo link selects its game. No focus or scroll change on a plain visit.
  useEffect(() => {
    function follow(hash: string) {
      const id = hash.slice(1);
      const game = gameIds.find((g) => demoIds[g] === id);
      if (id === "nasil-oynanir" || id === "defter" || game) {
        setSelection(game ?? (id === "defter" ? "hunt" : "duel"));
        setExpanded(true);
        scrollTo(id);
      }
    }
    function navigate() {
      follow(location.hash);
    }
    function repeatLink(event: MouseEvent) {
      if (event.target instanceof Element && !event.metaKey && !event.ctrlKey &&
          !event.shiftKey && !event.altKey) {
        const anchor = event.target.closest<HTMLAnchorElement>('a[href^="#"]');
        if (anchor && anchor.hash === location.hash) follow(anchor.hash);
      }
    }
    navigate();
    window.addEventListener("hashchange", navigate);
    document.addEventListener("click", repeatLink);
    return () => {
      window.removeEventListener("hashchange", navigate);
      document.removeEventListener("click", repeatLink);
    };
  }, []);

  function choose(id: Game) {
    setSelection(id);
    setExpanded(true);
    if (location.hash && location.hash !== "#oyunlar") {
      history.replaceState(history.state, "", "#oyunlar");
    }
  }

  const playLink = (
    <a href={"#" + demoIds[selection]} className={styles.play}>
      <svg aria-hidden="true" viewBox="0 0 20 20" width="18" height="18" fill="currentColor">
        <path d="M4 3.5Q4 1 6.4 2.3L17 8.6q2.2 1.4 0 2.8L6.4 17.7Q4 19 4 16.5Z" />
      </svg>
      {demoCopy.play}
    </a>
  );

  const next = gameIds[(gameIds.indexOf(selection) + 1) % gameIds.length];
  const more = (
    <div className={styles.more}>
      <a href="#oyunlar">
        <Icon name="up" />
        {demoCopy.switchGame}
      </a>
      <a href={"#" + demoIds[next]} data-next-demo={next}>
        <span>
          <small>{demoCopy.nextDemo}</small>
          {copy[next].name}
        </span>
        <Icon name="arrow" />
      </a>
    </div>
  );

  function back() {
    setExpanded(false);
    toggle.current?.focus({ preventScroll: true });
    section.current?.scrollIntoView({ block: "start" });
  }

  return (
    <>
      <section ref={section} id="oyunlar" aria-labelledby="games-title" className={styles.games}>
        <div className={styles.stage}>
          <div className={styles.wrap}>
            <div className={styles.picker}>
              <h2 id="games-title">
                {copy.title} <em>{copy.accent}</em>
              </h2>
              <div className={styles.tabs} role="group" aria-label={copy.games}>
                {gameIds.map((id) => {
                  const icon = media[`${id}Icon`];
                  return (
                    <button
                      type="button"
                      key={id}
                      data-game-id={id}
                      aria-pressed={selection === id}
                      aria-controls="chosen-game"
                      onClick={() => choose(id)}
                    >
                      <span className={styles.icon} aria-hidden="true">
                        <img src={icon.src} width={icon.width} height={icon.height} loading="lazy" alt="" />
                        {id === "daily" && <b>8</b>}
                      </span>
                      <span>{copy[id].name}</span>
                      {selection === id && (
                        <i>
                          <Icon name="check" />
                        </i>
                      )}
                    </button>
                  );
                })}
              </div>
              <div id="chosen-game" aria-live="polite" aria-atomic="true">
                <div key={selection} className={styles.description}>
                  <h3>{selected.title}</h3>
                  <p>{selected.intro}</p>
                </div>
              </div>
              <div className={styles.actions}>
                {playLink}
                <button
                  type="button"
                  ref={toggle}
                  aria-expanded={expanded}
                  aria-controls="nasil-oynanir"
                  onClick={() => {
                    setExpanded(true);
                    scrollTo("nasil-oynanir");
                  }}
                >
                  {copy.rules}
                  <Icon name="down" />
                </button>
              </div>
            </div>
            <figure className={styles.showcase}>
              <div className={styles.phone} key={selection}>
                <Zoom
                  image={media[selection]}
                  alt={selected.alt}
                  locale={locale}
                  className={styles.screen}
                />
              </div>
              <figcaption>
                {copy.preview} · <span lang="tr">{tr[selection].name}</span>
              </figcaption>
            </figure>
          </div>
        </div>
        <div
          id="nasil-oynanir"
          hidden={!expanded}
          tabIndex={-1}
          className={styles.details}
          role="region"
          aria-labelledby="rules-title"
        >
          {expanded && (
            <div className={styles.sheet}>
              <div className={styles.detailsHeading}>
                <h3 id="rules-title">
                  {locale === "tr" ? selected.name + " " + copy.how : copy.how + " · " + selected.name}
                </h3>
                <button onClick={back} type="button" aria-label={copy.close}>
                  <Icon name="cross" />
                </button>
              </div>
              {selection === "duel" && <Tutorial copy={copy.tutorial} />}
              <div className={selection === "duel" ? styles.duelRules : undefined}>
                <div className={styles.rules}>
                  {selected.rules.map(({ heading, text }) => (
                    <div key={heading}>
                      <h4>{heading}</h4>
                      <p>{text}</p>
                    </div>
                  ))}
                </div>
                {selection === "duel" && (
                  <figure className={styles.summary}>
                    <Zoom
                      image={media.summary}
                      alt={copy.summaryAlt}
                      locale={locale}
                      className={styles.screen}
                    />
                    <figcaption>{copy.summary}</figcaption>
                  </figure>
                )}
              </div>
              <div className={styles.after}>
                {playLink}
                <button type="button" onClick={back} className={styles.back}>
                  <Icon name="up" />
                  {copy.back}
                </button>
              </div>
            </div>
          )}
        </div>
      </section>
      {selection === "hunt" ? (
        <Hunt locale={locale}>{more}</Hunt>
      ) : (
        <>
          <Demo
            key={selection}
            mode={selection}
            id={demoIds[selection]}
            name={selected.name}
            copy={demoCopy}
            legend={copy.tutorial.legend}
          />
          {more}
          <WordNotebook locale={locale} />
        </>
      )}
    </>
  );
}
