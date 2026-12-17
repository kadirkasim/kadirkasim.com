"use client";

import { useEffect, useRef, useState, type ComponentProps, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import type { Locale } from "@/lib/locale";
import { copy } from "./copy";
import s from "./Layout.module.css";

// Keep an explicit language override across document links without setting a second cookie.
export function LocalLink({ href, ...props }: ComponentProps<"a"> & { href: string }) {
  const [query, setQuery] = useState("");
  useEffect(() => {
    const lang = new URLSearchParams(location.search).get("lang");
    if (lang === "tr" || lang === "en") setQuery("?lang=" + lang);
  }, []);
  return <a {...props} href={href.replace(/^[^#]+/, (path) => path + query)} />;
}

const destinations = ["#oyunlar", "#nasil-oynanir", "#ligler", "#sorular"];

type Props = { locale: Locale; store: string; children: ReactNode };

export function Header({ locale, store, children }: Props) {
  const home = usePathname() === "/";
  const [open, setOpen] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  const root = useRef<HTMLElement>(null);
  const text = copy[locale];

  useEffect(() => {
    if (!open) return;
    function close(event: Event) {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    }
    function escape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
        toggle.current?.focus();
      }
    }
    document.addEventListener("keydown", escape);
    document.addEventListener("pointerdown", close);
    document.addEventListener("focusin", close);
    return () => {
      document.removeEventListener("keydown", escape);
      document.removeEventListener("pointerdown", close);
      document.removeEventListener("focusin", close);
    };
  }, [open]);

  return (
    <header ref={root} className={s.header}>
      <LocalLink href={home ? "#ust" : "/"} aria-label={text.home} onClick={() => setOpen(false)}>
        {children}
      </LocalLink>
      <button
        type="button"
        ref={toggle}
        aria-label={text.menu}
        className={s.toggle}
        aria-controls="wo-menu"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      >
        <svg
          width="25"
          height="25"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
        >
          <path d={open ? "M5 5l14 14M5 19 19 5" : "M3 6h18M3 12h18M3 18h18"} />
        </svg>
      </button>
      <nav
        aria-label={text.navigation}
        data-open={open}
        id="wo-menu"
        onClick={() => setOpen(false)}
      >
        {destinations.map((hash, i) => (
          <LocalLink key={hash} href={(home ? "" : "/") + hash}>
            {text.nav[i]}
          </LocalLink>
        ))}
        <a className={s.download} href={store} rel="noreferrer">
          {text.download}
        </a>
      </nav>
      <div className={s.language}>
        <LanguageSwitcher locale={locale} label={text.language} />
      </div>
      <a className={s.download} href={store} rel="noreferrer">
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4" />
        </svg>
        {text.download}
      </a>
    </header>
  );
}
