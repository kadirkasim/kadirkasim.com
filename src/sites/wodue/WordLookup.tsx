"use client";

import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import type tr from "../../../content/tr/wodue/dictionary.json";
import picks from "../../../content/wodue/discover.json";
import { media } from "./media";
import { checkSpelling, similarWord } from "./wordCheck";
import SuggestWord from "./SuggestWord";
import PageHero from "./PageHero";
import s from "./WordLookup.module.css";

type Text = typeof tr;
type Result = { word: string; found: boolean; alternative?: string };

const icons = {
  search: "M21 21l-5.3-5.3 M17.5 10.5a7 7 0 1 1-14 0 7 7 0 1 1 14 0Z",
  clear: "M6 6l12 12M6 18 18 6",
  arrow: "M4 12h16m-7-7 7 7-7 7",
  shuffle: "M3 6h2c5 0 8 12 13 12h3m-3-3 3 3-3 3M3 18h2c1.8 0 3.2-1.7 4.5-3.5M14 9c1.2-1.7 2.6-3 4-3h3m-3-3 3 3-3 3",
  pencil: "M4 16 16.6 3.4a2 2 0 0 1 3 0l1 1a2 2 0 0 1 0 3L8 20l-5 1 1-5Zm10-10 4 4",
  tick: "M4 12l5 5L20 6",
};

function Icon({ name }: { name: keyof typeof icons }) {
  return (
    <svg aria-hidden="true" width="21" height="21" viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <path d={icons[name]} />
    </svg>
  );
}

function Tiles({ word }: { word: string }) {
  return (
    <span className={s.tiles} key={word} lang="tr">
      <span className="sr-only">{word}</span>
      {Array.from(word, (letter, i) => <b aria-hidden="true" key={i}>{letter}</b>)}
    </span>
  );
}

function Discover({ text, ready, search }: { text: Text; ready: boolean; search: (word: string) => void }) {
  const [size, setSize] = useState(0);
  const [word, setWord] = useState(picks.words[0]);

  function shuffle(length: number) {
    const choices = picks.words.filter((w) => w !== word && (!length || w.length === length));
    setSize(length);
    setWord(choices[Math.floor(Math.random() * choices.length)]);
  }

  return (
    <section className={s.discover}>
      <div className={s.cardHead}>
        <h2>{text.discover}</h2>
        <button type="button" className={s.shuffle} onClick={() => shuffle(size)} disabled={!ready}>
          <Icon name="shuffle" />{text.shuffle}
        </button>
      </div>
      <div aria-live="polite" aria-atomic="true">
        <button type="button" className={s.pick} disabled={!ready}
          aria-label={text.inspect + " · " + word} onClick={() => search(word)}>
          <Tiles word={word} />
        </button>
      </div>
      <div className={s.filters} role="group" aria-label={text.filter}>
        <span>{text.filter}</span>
        {[0, 4, 5, 6, 7].map((n) => (
          <button key={n} type="button" disabled={!ready} aria-pressed={size === n}
            aria-label={n ? n + " " + text.letters : text.all} onClick={() => shuffle(n)}>
            {n || text.all}
          </button>
        ))}
      </div>
    </section>
  );
}

export default function WordLookup({ text, canSubmit }: { text: Text; canSubmit: boolean }) {
  const [ready, setReady] = useState(false);
  const [query, setQuery] = useState("");
  const [submitted, setSubmitted] = useState<{ word: string } | null>(null);
  const [words, setWords] = useState<Set<string> | null>();
  const [feedback, setFeedback] = useState("");
  const [suggestion, setSuggestion] = useState<string | null>(null);
  const input = useRef<HTMLInputElement>(null);
  const opener = useRef<HTMLButtonElement | null>(null);
  const retryAt = useRef(0);

  useEffect(() => setReady(true), []);

  useEffect(() => {
    if (!submitted) return;
    let active = true;
    let unsubscribe: (() => void) | undefined;
    import("./dictionary").then(({ accepted }) => {
      if (active) unsubscribe = accepted.watch(setWords);
    }, () => { if (active) setWords(null); });
    return () => { active = false; unsubscribe?.(); };
  }, [submitted]);

  const result = useMemo<Result | null>(() => {
    if (!submitted || !words) return null;
    const { word } = submitted;
    const found = words.has(word);
    return { word, found, alternative: found ? undefined : similarWord(word, words) };
  }, [submitted, words]);
  const message = !submitted ? feedback : words === undefined ? text.busy : !words ? text.unavailable : "";

  function update(value: string) {
    setQuery(value);
    setFeedback("");
    setSubmitted(null);
    setWords(undefined);
  }

  function search(value: string) {
    update(value);
    const checked = checkSpelling(value);
    if (checked.error) {
      setFeedback(text[checked.error]);
      input.current?.focus();
      return;
    }
    const { word } = checked;
    input.current?.blur();
    setQuery(word);
    setSubmitted({ word });
  }

  function submit(e: FormEvent) {
    e.preventDefault();
    search(query);
  }

  function suggest(button: HTMLButtonElement, word: string) {
    opener.current = button;
    setSuggestion(word);
  }

  return (
    <div className={s.page}>
      <PageHero title={text.title}>
        <p className={s.lead}>{text.lead}</p>
        <form className={s.search} onSubmit={submit} role="search" aria-label={text.label} autoComplete="off">
          <Icon name="search" />
          <input ref={input} aria-label={text.label} aria-describedby="dictionary-status"
            readOnly={!ready} value={query} maxLength={80} enterKeyHint="search" lang="tr"
            spellCheck={false} autoCorrect="off" autoCapitalize="none"
            onChange={(event) => update(event.target.value)} placeholder={text.placeholder} />
          {query && (
            <button type="button" aria-label={text.clear} className={s.clear}
              onClick={() => { update(""); input.current?.focus(); }}>
              <Icon name="clear" />
            </button>
          )}
          <button type="submit" className={s.primary} disabled={!ready}>{text.search}<Icon name="arrow" /></button>
        </form>
        <div className={s.status} id="dictionary-status" role="status" aria-atomic="true">
          {message && <p className={s.message}>{message}</p>}
          {result && (
            <div className={s.result} data-match={result.found}>
              <div className={s.answer}>
                <Tiles word={result.word} />
                <p>
                  <Icon name={result.found ? "tick" : "search"} />
                  {result.found ? text.found : text.missing}
                  <span>· {result.word.length} {text.letters}</span>
                </p>
                {!result.found && (
                  <button className={s.primary} type="button" aria-haspopup="dialog"
                    onClick={(e) => suggest(e.currentTarget, result.word)}>
                    <Icon name="pencil" />{text.suggest}
                  </button>
                )}
              </div>
              {result.alternative && (
                <button className={s.alternative} type="button" onClick={() => search(result.alternative!)}>
                  {text.alternative} <b lang="tr">{result.alternative}</b>
                </button>
              )}
            </div>
          )}
        </div>
      </PageHero>
      <div className={s.cards}>
        <Discover ready={ready} text={text} search={(word) => {
          search(word);
          input.current?.closest("form")?.scrollIntoView({ block: "center" });
        }} />
        <section className={s.contribute}>
          <div>
            <h2>{text.call}</h2>
            <p>{text.explain}</p>
            <button className={s.primary} type="button" aria-haspopup="dialog" disabled={!ready}
              onClick={(e) => suggest(e.currentTarget, result?.found ? "" : query.trim())}>
              <Icon name="pencil" />{text.suggest}
            </button>
          </div>
          <img src={media.waveW.src} alt="" width={media.waveW.width} height={media.waveW.height} />
        </section>
      </div>
      {suggestion !== null && (
        <SuggestWord text={text} canSubmit={canSubmit} retryAt={retryAt} initial={suggestion} onClose={() => {
          setSuggestion(null);
          const target = opener.current?.isConnected ? opener.current : input.current;
          target?.focus({ preventScroll: true });
        }} />
      )}
    </div>
  );
}
