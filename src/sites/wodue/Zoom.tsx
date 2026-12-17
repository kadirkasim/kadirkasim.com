"use client";

import type { StaticImageData } from "next/image";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import type { Locale } from "@/lib/locale";
import { copy } from "./copy";
import styles from "./Zoom.module.css";

type Props = { image: StaticImageData; alt: string; locale: Locale; className?: string };

export default function Zoom({ image, alt, locale, className }: Props) {
  const [ready, setReady] = useState(false);
  const [open, setOpen] = useState(false);
  const opener = useRef<HTMLButtonElement>(null);
  const { zoom, close } = copy[locale];

  // The rules can be visible in the server HTML before this button has a click handler.
  useEffect(() => setReady(true), []);

  return (
    <>
      <button
        type="button"
        className={styles.zoom + " " + (className ?? "")}
        disabled={!ready}
        aria-haspopup="dialog"
        aria-label={zoom + " — " + alt}
        onClick={() => setOpen(true)}
        ref={opener}
      >
        <img src={image.src} alt={alt} width={image.width} height={image.height} loading="lazy" />
        {ready && (
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
          >
            <path d="M5 10V5h5m4 0h5v5m0 4v5h-5m-4 0H5v-5" />
          </svg>
        )}
      </button>
      {open &&
        createPortal(
          <dialog
            className={styles.panel}
            aria-label={alt}
            ref={(node) => {
              if (node && !node.open) node.showModal();
            }}
            onClose={() => {
              setOpen(false);
              opener.current?.focus({ preventScroll: true });
            }}
            onClick={(e) => {
              if (e.target === e.currentTarget) e.currentTarget.close();
            }}
          >
            <form method="dialog">
              <button type="submit" aria-label={close}>
                <svg
                  aria-hidden="true"
                  width="22"
                  height="22"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                >
                  <path d="m6 6 12 12M6 18 18 6" />
                </svg>
              </button>
            </form>
            <img src={image.src} alt={alt} width={image.width} height={image.height} />
          </dialog>,
          document.body,
        )}
    </>
  );
}
