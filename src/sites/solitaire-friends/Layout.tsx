import type { ReactNode } from "react";
import localFont from "next/font/local";
import { getLocale } from "@/lib/locale";
import { getUi } from "@/lib/ui";
import wordmark from "./assets/wordmark.webp";
import { Icon } from "./Icons";
import { Navigation, SiteLink } from "./Navigation";
import { Store } from "./Store";
import { copy } from "./copy";
import "./solitaire.css";

const nunito = localFont({
  src: "./assets/nunito.ttf",
  weight: "200 1000",
  display: "swap",
  preload: false,
  variable: "--sf-font",
});

export default async function SolitaireLayout({ children }: { children: ReactNode }) {
  const locale = await getLocale();
  const text = copy(locale);
  const { home, guide, support, language, menu, privacy, terms } = text;
  return (
    <html lang={locale} data-game="solitaire-friends" className={nunito.variable}>
      <body id="top">
        <a className="sr-only focus:not-sr-only" href="#content">
          {getUi(locale).skip}
        </a>
        <header className="sf-header sf-wrap">
          <SiteLink className="sf-brand" href="/">
            <img src={wordmark.src} alt="Solitaire Friends" width={154} height={68} />
          </SiteLink>
          <Navigation
            locale={locale}
            labels={{ home, guide, support, language, menu, privacy, terms }}
          />
          <Store locale={locale} />
        </header>
        <main id="content">{children}</main>
        <footer className="sf-footer" id="footer">
          <div className="sf-wrap">
            <div className="sf-signature">
              <SiteLink href="/" aria-label={home}>
                <img src={wordmark.src} alt="Solitaire Friends" width="172" height="76" />
              </SiteLink>
            </div>
            <nav className="sf-quick-links" aria-label={text.game}>
              <SiteLink href="/#how-to-play"><Icon name="book" />{guide}</SiteLink>
              <SiteLink href="/#game-guide"><Icon name="trophy" />{text.features}</SiteLink>
              <SiteLink href="/#faq"><Icon name="help" />{text.faq}</SiteLink>
              <SiteLink href="/#contact"><Icon name="mail" />{text.contact}</SiteLink>
            </nav>
            <Store locale={locale} />
            <div className="sf-credit">
              <a href="https://kadirkasim.com">© {new Date().getFullYear()} Kadir Kasim</a>
              <nav aria-label={support + " · " + text.legal}>
                <SiteLink href="/support">{support}</SiteLink>
                <SiteLink href="/privacy">{privacy}</SiteLink>
                <SiteLink href="/terms">{terms}</SiteLink>
              </nav>
              <a href="#top">{text.back}<Icon name="next" /></a>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
