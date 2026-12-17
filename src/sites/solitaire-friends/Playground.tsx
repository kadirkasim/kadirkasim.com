"use client";
import { useRef, useState, type ReactNode } from "react";
import { Icon } from "./Icons";
import type { Copy } from "./copy";

type Controls = Pick<Copy, "zoom" | "close">;
type Shot = { src: string; alt: string; slotCost?: string };

// The extra slot is in the same position in both localized Challenge screenshots.
function SlotFocus({ shot }: { shot: Shot }) {
  if (!shot.slotCost) return null;
  return (
    <span aria-hidden="true" className="sf-slot-focus">
      <span className="sf-lens" style={{ backgroundImage: "url(" + shot.src + ")" }} />
      <strong>{shot.slotCost}</strong>
      <svg viewBox="0 0 100 100" fill="none">
        <path d="M70 23 Q87 26 89 43 M83 38 L89 44 L94 37" />
      </svg>
    </span>
  );
}
type Mode = Shot & { name: string; description: string };

function Phone({ shot, labels, eager = false }: { shot: Shot; labels: Controls; eager?: boolean }) {
  const popup = useRef<HTMLDialogElement>(null);
  return (
    <>
      <button
        type="button"
        className="sf-phone"
        onClick={() => popup.current?.showModal()}
        aria-label={labels.zoom + " · " + shot.alt}
        aria-haspopup="dialog"
      >
        <img
          key={shot.src}
          src={shot.src}
          alt={shot.alt}
          width={828}
          height={1791}
          loading={eager ? "eager" : "lazy"}
          fetchPriority={eager ? "high" : "auto"}
        />
        <SlotFocus shot={shot} />
        <span className="sf-zoom">
          <Icon name="zoom" />
        </span>
      </button>
      <dialog
        className="sf-lightbox"
        aria-label={shot.alt}
        ref={popup}
        onClick={(e) => {
          if (e.target === popup.current) popup.current.close();
        }}
      >
        <img src={shot.src} loading="lazy" alt={shot.alt} width={828} height={1791} />
        <SlotFocus shot={shot} />
        <button aria-label={labels.close} onClick={() => popup.current?.close()}>
          <Icon name="close" />
        </button>
      </dialog>
    </>
  );
}

export function Modes({
  modes,
  labels,
  children,
}: {
  modes: Mode[];
  labels: Controls & Pick<Copy, "previous" | "next" | "modes">;
  children: ReactNode;
}) {
  const [index, setIndex] = useState(1);
  const mode = modes[index];
  const icons = ["cards", "bolt", "star"] as const;
  return (
    <>
      <div className="sf-tabs" role="group" aria-label={labels.modes}>
        {modes.map(({ name }, i) => (
          <button key={name} onClick={() => setIndex(i)} aria-pressed={i === index}>
            <Icon name={icons[i]} />
            {name}
          </button>
        ))}
      </div>
      <p className="sf-mode-info" aria-live="polite">
        {mode.description}
      </p>
      <div className="sf-scene">
        {children}
        <button
          className="sf-prev"
          aria-label={labels.previous}
          onClick={() => setIndex((index + modes.length - 1) % modes.length)}
        >
          <Icon name="next" />
        </button>
        <Phone shot={mode} labels={labels} eager />
        <button
          className="sf-next"
          aria-label={labels.next}
          onClick={() => setIndex((index + 1) % modes.length)}
        >
          <Icon name="next" />
        </button>
      </div>
    </>
  );
}

export function Guide({
  steps,
  labels,
}: {
  steps: (Shot & Copy["steps"][number])[];
  labels: Controls & Pick<Copy, "guide" | "learn" | "learnAccent">;
}) {
  const [active, setActive] = useState(0);
  return (
    <section id="how-to-play" className="sf-guide sf-wrap">
      <div>
        <span className="sf-kicker">{labels.guide}</span>
        <h2>
          {labels.learn}
          <br />
          <em>{labels.learnAccent}</em>
        </h2>
        <div className="sf-steps">
          {steps.map((step, i) => (
            <button key={step.title} onClick={() => setActive(i)} aria-pressed={i === active}>
              <b>{i + 1}</b>
              <span>
                {step.title}
                <small>{step.body}</small>
              </span>
            </button>
          ))}
        </div>
      </div>
      <div className="sf-preview">
        <Phone shot={steps[active]} labels={labels} />
      </div>
    </section>
  );
}
