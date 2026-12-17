"use client";

import { usePathname } from "next/navigation";
import { type ComponentProps, useEffect, useRef, useState } from "react";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import type { Locale } from "@/lib/locale";
import type { Copy } from "./copy";
import { Icon } from "./Icons";

// Carry an explicit language choice across local links without setting a cookie on GET.
export function SiteLink({ href, ...props }: ComponentProps<"a"> & { href: string }) {
  const [lang, setLang] = useState("");
  useEffect(() => {
    const query = new URLSearchParams(window.location.search).get("lang");
    if (query === "tr" || query === "en") setLang(query);
  }, []);
  const [path, hash] = href.split("#");
  return <a {...props} href={path + (lang ? "?lang=" + lang : "") + (hash ? "#" + hash : "")} />;
}

export function Navigation({
  locale,
  labels,
}: {
  locale: Locale;
  labels: Pick<Copy, "menu" | "home" | "guide" | "support" | "language" | "privacy" | "terms">;
}) {
  const [open, setOpen] = useState(false);
  const path = usePathname();
  const menu = useRef<HTMLButtonElement>(null);
  const container = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    function close(event: Event) {
      if (!container.current?.contains(event.target as Node)) setOpen(false);
    }
    function key(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
        menu.current?.focus();
      }
    }
    document.addEventListener("pointerdown", close);
    document.addEventListener("focusin", close);
    document.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("pointerdown", close);
      document.removeEventListener("focusin", close);
      document.removeEventListener("keydown", key);
    };
  }, [open]);
  return (
    <div className="sf-controls" ref={container}>
      <LanguageSwitcher locale={locale} label={labels.language} />
      <button
        className="sf-toggle"
        ref={menu}
        aria-label={labels.menu}
        aria-controls="sf-links"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      >
        <Icon name={open ? "close" : "menu"} />
      </button>
      <nav id="sf-links" aria-label={labels.menu} onClick={() => setOpen(false)}>
        <SiteLink href="/" aria-current={path === "/" ? "page" : undefined}>
          <Icon name="home" />
          {labels.home}
        </SiteLink>
        <SiteLink href="/#how-to-play">
          <Icon name="book" />
          {labels.guide}
        </SiteLink>
        <SiteLink href="/support" aria-current={path === "/support" ? "page" : undefined}>
          <Icon name="help" />
          {labels.support}
        </SiteLink>
        <SiteLink href="/privacy" className="sf-mobile-only">
          <Icon name="shield" />
          {labels.privacy}
        </SiteLink>
        <SiteLink href="/terms" className="sf-mobile-only">
          <Icon name="cards" />
          {labels.terms}
        </SiteLink>
      </nav>
    </div>
  );
}
