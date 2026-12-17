import type { ReactNode } from "react";
import { getLocale } from "@/lib/locale";
import { getUi } from "@/lib/ui";
import { getWoDue } from "@/lib/wodue";
import { labels } from "../shared/labels";
import { copy } from "./copy";
import { Header, LocalLink } from "./Navigation";
import { media } from "./media";
import s from "./Layout.module.css";

function Brand() {
  return (
    <span className={s.brand}>
      <img className={s.icon} src={media.icon.src} alt="" width={48} height={48} />
      <span>
        <img src={media.logo.src} alt="WoDue" width={media.logo.width} height={media.logo.height} />
      </span>
    </span>
  );
}

export default async function Layout({ children }: { children: ReactNode }) {
  const locale = await getLocale();
  const text = copy[locale];
  const paths = labels(locale);
  return (
    <html lang={locale} data-game="wodue" className={s.site}>
      <body id="ust">
        <a className={s.skip} href="#content">
          {getUi(locale).skip}
        </a>
        <Header locale={locale} store={getWoDue("landing", locale).storeUrl}>
          <Brand />
        </Header>
        <main id="content">{children}</main>
        <footer className={s.foot}>
          <LocalLink href="/" aria-label={text.home}>
            <Brand />
          </LocalLink>
          <nav>
            <LocalLink href="/dictionary">{text.dictionary}</LocalLink>
            {["/support", "/privacy", "/delete-account"].map((path) => (
              <LocalLink key={path} href={path}>
                {paths[path]}
              </LocalLink>
            ))}
          </nav>
          <a href="https://kadirkasim.com" rel="noreferrer">
            © Kadir Kasim
          </a>
          <a className={s.up} href="#ust" aria-label={text.goTop}>
            <svg
              viewBox="0 0 24 24"
              width="24"
              height="24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M12 20V4M5 11l7-7 7 7" />
            </svg>
          </a>
        </footer>
      </body>
    </html>
  );
}
