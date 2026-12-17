import type { ReactNode } from "react";
import { media } from "./media";
import s from "./PageHero.module.css";

type Props = { title: string; updated?: string; children?: ReactNode };

export default function PageHero({ title, updated, children }: Props) {
  const start = title.lastIndexOf(" ") + 1;
  return (
    <section className={s.hero} data-document={!children}>
      <img className={s.city} src={media.city.src} width={media.city.width}
        height={media.city.height} alt="" fetchPriority="high" />
      <div className={s.sky} aria-hidden="true">
        <b>Ç</b><b>Ö</b><b>Ş</b><b>İ</b><i /><i /><i /><i />
      </div>
      <div className={s.center}>
        <h1>{title.slice(0, start)}<strong>{title.slice(start)}
          <svg viewBox="0 0 310 30" preserveAspectRatio="none" fill="none" stroke="#ffb333" strokeLinecap="round" aria-hidden="true">
            <path d="M4 21Q84 1 234 9Q312 12 301 18" strokeWidth="8" />
            <path d="M40 25Q158 6 265 20" strokeWidth="4" />
          </svg>
        </strong></h1>
        {updated && <p className={s.date}>WoDue · <time dateTime={updated}>{updated}</time></p>}
        {children}
      </div>
    </section>
  );
}
