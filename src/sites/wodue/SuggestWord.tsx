import { useEffect, useRef, useState, type FormEvent, type RefObject } from "react";
import type tr from "../../../content/tr/wodue/dictionary.json";
import { media } from "./media";
import { prepareSuggestion, type Draft, type Suggestion } from "./wordCheck";
import { submitSuggestion, type Outcome } from "./submitSuggestion";
import s from "./WordLookup.module.css";

type Props = {
  text: typeof tr;
  initial: string;
  canSubmit: boolean;
  retryAt: RefObject<number>;
  onClose: () => void;
};
const optional = ["meaning", "sentence", "source"] as const;

export default function SuggestWord({ text, initial, canSubmit, retryAt, onClose }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const wordField = useRef<HTMLInputElement>(null);
  const pending = useRef<AbortController | null>(null);
  const [draft, setDraft] = useState<Draft>({ word: initial, meaning: "", sentence: "", source: "" });
  const [error, setError] = useState<{ field: keyof Draft; message: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [review, setReview] = useState<Suggestion | null>(null);
  const [sending, setSending] = useState(false);
  const [outcome, setOutcome] = useState<Outcome | null>(null);
  const [seconds, setSeconds] = useState(0);
  const queued = outcome?.code === "queued";

  useEffect(() => {
    dialog.current?.showModal();
    return () => pending.current?.abort();
  }, []);

  useEffect(() => {
    if (review) heading.current?.focus();
    else wordField.current?.focus();
  }, [review, queued]);

  // The deadline survives editing and reopening this dialog, only in page memory.
  useEffect(() => {
    if (!review || !canSubmit) return;
    const remaining = () => Math.max(0, Math.ceil((retryAt.current - Date.now()) / 1000));
    setSeconds(remaining());
    if (!remaining()) return;
    const timer = setInterval(() => {
      const left = remaining();
      setSeconds(left);
      if (!left) clearInterval(timer);
    }, 1000);
    return () => clearInterval(timer);
  }, [review, outcome, canSubmit, retryAt]);

  function change(key: keyof Draft, value: string) {
    setDraft({ ...draft, [key]: value });
    setError(null);
  }

  async function preview(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy || review) return;
    const check = prepareSuggestion(draft);
    if (!check.payload) {
      setError({ field: check.field, message: text[check.error] });
      event.currentTarget.querySelector<HTMLElement>('[data-field="' + check.field + '"]')?.focus();
      return;
    }
    setBusy(true);
    try {
      const { accepted } = await import("./dictionary");
      const words = await accepted.current();
      if (!words) {
        setError({ field: "word", message: text.unavailable });
        return;
      }
      if (words.has(check.payload.word)) {
        setError({ field: "word", message: text.already });
        wordField.current?.focus();
        return;
      }
      setError(null);
      setReview(check.payload);
    } catch {
      setError({ field: "word", message: text.unavailable });
    } finally {
      setBusy(false);
    }
  }

  async function send() {
    if (!canSubmit || !review || pending.current || queued || retryAt.current > Date.now()) return;
    const controller = new AbortController();
    pending.current = controller;
    setSending(true);
    setOutcome(null);
    const result = await submitSuggestion(review, controller);
    if (!dialog.current?.open) return;
    if (result.retryAt) retryAt.current = result.retryAt;
    setOutcome(result);
    setSending(false);
    if (result.code !== "queued") pending.current = null;
  }

  const close = () => dialog.current?.close();
  const feedback = !outcome || outcome.code === "queued" ? "" : outcome.code === "unconfirmed"
    ? text.unconfirmed : text.errors[outcome.code];
  return (
    <dialog ref={dialog} className={s.dialog} aria-labelledby="suggest-title" onClose={onClose}>
      <button type="button" aria-label={text.close} className={s.dismiss} onClick={close}>
        <svg width="20" height="20" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.8"
          strokeLinecap="round"><path d="M6 6l12 12M6 18 18 6" /></svg>
      </button>
      <h2 id="suggest-title" ref={heading} tabIndex={-1}>
        {queued ? text.queued : review ? text.review : text.suggest}
      </h2>
      {review ? (
        <div className={s.review}>
          <img src={media.celebrate.src} width={media.celebrate.width} height={media.celebrate.height} alt="" />
          {!queued && <>
            <p>{canSubmit ? text.reviewHint : text.local}</p>
            {canSubmit && <p className={s.caution}>{text.personal}</p>}
          </>}
          <dl>
            <dt>{text.word}</dt><dd lang="tr">{review.word}</dd>
            {optional.map((key) => review[key] && (
              <div key={key}>
                <dt>{text[key]}</dt><dd>{review[key]}</dd>
              </div>
            ))}
          </dl>
          <div role="status" aria-live="polite" className={s.feedback}>
            {sending ? text.sending : feedback}
          </div>
          {seconds > 0 && <p role="timer">{text.retryAfter.replace("{seconds}", String(seconds))}</p>}
          <div className={s.actions}>
            {!queued && (
              <button type="button" disabled={sending} onClick={() => { setOutcome(null); setReview(null); }}>
                {text.edit}
              </button>
            )}
            {canSubmit && !queued && outcome?.code !== "already_valid" ? (
              <button type="button" className={s.primary} disabled={sending || seconds > 0}
                aria-busy={sending} onClick={(event) => { if (event.detail < 2) void send(); }}>
                {sending ? text.sending : text.submit}
              </button>
            ) : (
              <button type="button" onClick={close} className={s.primary}>{text.close}</button>
            )}
          </div>
        </div>
      ) : (
        <form autoComplete="off" onSubmit={preview} noValidate>
          <p className={s.caution}>{text.personal}</p>
          {!canSubmit && <p className={s.note}>{text.notice}</p>}
          <label>
            {text.word}
            <input ref={wordField} data-field="word" value={draft.word} required lang="tr" spellCheck={false}
              autoCorrect="off" autoCapitalize="none" placeholder={text.wordHint} readOnly={busy}
              aria-invalid={error?.field === "word"} aria-describedby="word-error"
              onChange={(event) => change("word", event.target.value)} />
          </label>
          <p id="word-error" className={s.problem} role="alert">{error?.field === "word" && error.message}</p>
          {optional.map((key) => (
            <div key={key}>
              <label>
                {text[key]} <small>({text.optional})</small>
                {key === "source" ? (
                  <input type="url" data-field={key} value={draft.source} inputMode="url" readOnly={busy}
                    spellCheck={false} placeholder={text.sourceHint} autoCapitalize="none" autoCorrect="off"
                    aria-invalid={error?.field === key} aria-describedby={key + "-error"}
                    onChange={(event) => change(key, event.target.value)} />
                ) : (
                  <textarea rows={2} data-field={key} value={draft[key]} readOnly={busy} spellCheck={false}
                    autoCorrect="off" placeholder={key === "meaning" ? text.meaningHint : text.sentenceHint}
                    aria-invalid={error?.field === key} aria-describedby={key + "-error"}
                    onChange={(event) => change(key, event.target.value)} />
                )}
              </label>
              <p id={key + "-error"} className={s.problem} role="alert">{error?.field === key && error.message}</p>
            </div>
          ))}
          <div className={s.actions}>
            <button type="button" onClick={close}>{text.back}</button>
            <button type="submit" className={s.primary} disabled={busy}>
              {busy ? text.busy : text.preview}
            </button>
          </div>
        </form>
      )}
    </dialog>
  );
}
