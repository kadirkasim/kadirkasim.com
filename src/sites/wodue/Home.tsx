import { JsonLd } from "@/components/JsonLd";
import { getLocale, type Locale } from "@/lib/locale";
import { getWoDue } from "@/lib/wodue";
import { publicOrigin } from "../registry";
import english from "../../../public/badges/app-store-us.svg";
import turkish from "../../../public/media/wodue/a3/app-store-tr.svg";
import release from "../../../content/wodue/release.json";
import enPreview from "../../../content/wodue/preview.json";
import trPreview from "../../../content/tr/wodue/preview.json";
import { copy } from "./copy";
import { media } from "./media";
import Games from "./Games";
import MotionToggle from "./MotionToggle";
import Zoom from "./Zoom";
import { LocalLink } from "./Navigation";
import s from "./Home.module.css";

// Keep preview-only messages out of the shared client dictionary.
const preview = release.preview ? { tr: trPreview, en: enPreview } : null;

function Badge({ locale, url }: { locale: Locale; url: string }) {
  const badge = locale === "tr" ? turkish : english;
  return (
    <a href={url} rel="noreferrer" className={s.badge}>
      <img src={badge.src} alt={copy[locale].badge} width={badge.width} height={badge.height} />
    </a>
  );
}

function Skyline({ priority = false }: { priority?: boolean }) {
  return (
    <img
      className={s.city}
      src={media.city.src}
      alt=""
      width={media.city.width}
      height={media.city.height}
      fetchPriority={priority ? "high" : "low"}
      loading={priority ? "eager" : "lazy"}
    />
  );
}

function Hero({ locale, url }: { locale: Locale; url: string }) {
  const text = copy[locale];
  return (
    <section className={s.hero}>
      <div className={s.panorama}>
        <Skyline priority />
      </div>
      <div className={s.container}>
        <div className={s.lead}>
          <p className={s.eyebrow}>{preview?.[locale].label ?? text.live}</p>
          <h1>
            {text.headline} <br />
            <strong>
              {text.accent}
              <svg
                aria-hidden="true"
                viewBox="0 0 310 30"
                fill="none"
                stroke="#ffb333"
                strokeLinecap="round"
              >
                <path d="M4 21Q84 1 234 9Q312 12 301 18" strokeWidth="8" />
                <path d="M40 25Q158 6 265 20" strokeWidth="4" />
              </svg>
            </strong>
          </h1>
          <p className={s.pitch}>{text.description}</p>
          <div className={s.actions}>
            <Badge locale={locale} url={url} />
            <a href="#oyunlar" className={s.jump}>
              {text.mainAction}
              <svg
                width="22"
                height="22"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth="2.5"
                fill="none"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M12 4v16m-7-7 7 7 7-7" />
              </svg>
            </a>
          </div>
          {preview && <p className={s.notice}>{preview[locale].notice}</p>}
        </div>
      </div>
      <div className={s.art}>
        <div className={s.sparks} aria-hidden="true">
          <i />
          <i />
          <i />
          <i />
          <i />
        </div>
        <div className={s.letters} aria-hidden="true">
          <b>Ç</b>
          <b>Ş</b>
          <b>Ö</b>
          <b>İ</b>
        </div>
        <img
          className={s.duo}
          src={media.duo.src}
          alt={text.scene}
          width={media.duo.width}
          height={media.duo.height}
          fetchPriority="high"
        />
      </div>
      <MotionToggle pause={text.pause} resume={text.resume} />
      <svg aria-hidden="true" className={s.wave} viewBox="0 0 1440 80" preserveAspectRatio="none">
        <path fill="#fff" d="M0 5C328 106 614 -12 871 20S1240 59 1440 7V80H0Z" />
      </svg>
    </section>
  );
}

function Leagues({ locale }: { locale: Locale }) {
  const t = copy[locale].league;
  return (
    <section className={s.leagues} id="ligler" aria-labelledby="weekly">
      <div className={s.container}>
        <h2 id="weekly">
          {t.title} <em>{t.accent}</em>
        </h2>
        <p className={s.reset}>{t.reset}</p>
        <div className={s.compare}>
          {[
            { title: t.duel, first: t.points, second: t.exceptions, image: media.leagueDuo },
            { title: t.marathon, first: t.streak, second: t.practice, image: media.leagueMarathon },
          ].map(({ title, first, second, image }) => (
            <div key={title}>
              <img
                alt=""
                width={image.width}
                height={image.height}
                src={image.src}
                loading="lazy"
              />
              <h3>{title}</h3>
              <p>{first}</p>
              <p>{second}</p>
            </div>
          ))}
        </div>
        <details className={s.rewards}>
          <summary>
            {t.rewards}
            <span aria-hidden="true" />
          </summary>
          <div className={s.prizes}>
            <div>
              <dl>
                {t.places.map(([place, reward]) => (
                  <div key={place}>
                    <dt>{place}</dt>
                    <dd>{reward}</dd>
                  </div>
                ))}
              </dl>
              <p>{t.tie}</p>
              <p>{t.profile}</p>
            </div>
            <figure>
              <Zoom image={media.medals} alt={t.image} locale={locale} />
              <figcaption>{t.caption}</figcaption>
            </figure>
          </div>
        </details>
      </div>
    </section>
  );
}

function Faq({ locale }: { locale: Locale }) {
  const t = copy[locale];
  return (
    <section id="sorular" className={s.help} aria-labelledby="faq-title">
      <div className={s.container}>
        <div className={s.ask}>
          <h2 id="faq-title">
            {t.faqTitle} <em>{t.faqAccent}</em>
          </h2>
          <LocalLink href="/support">
            {t.supportAction} <span aria-hidden="true">→</span>
          </LocalLink>
          <div className={s.mascot} aria-hidden="true">
            <img
              src={media.waveW.src}
              width={media.waveW.width}
              height={media.waveW.height}
              alt=""
              loading="lazy"
            />
            <i>?</i>
          </div>
        </div>
        <div className={s.questions}>
          {t.faq.map(([q, a], i) => (
            <details key={q} open={i === 0}>
              <summary>
                {q}
                <span aria-hidden="true" />
              </summary>
              <p>{a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

export default async function Home() {
  const locale = await getLocale();
  const text = copy[locale];
  const url = getWoDue("landing", locale).storeUrl;
  const origin = publicOrigin("wodue");
  return (
    <div className={s.home}>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "VideoGame",
          name: "WoDue",
          description: text.meta,
          url: origin,
          image: origin + media.icon.src,
          operatingSystem: "iOS",
          sameAs: url,
          inLanguage: "tr",
          author: { "@type": "Person", name: "Kadir Kasim" },
        }}
      />
      <Hero locale={locale} url={url} />
      <Games locale={locale} />
      <Leagues locale={locale} />
      <Faq locale={locale} />
      <section className={s.last}>
        <Skyline />
        <div className={s.container}>
          <img
            className={s.cup}
            src={media.celebrate.src}
            alt=""
            width={media.celebrate.width}
            height={media.celebrate.height}
            loading="lazy"
          />
          <div>
            <h2>
              {text.ending} <em>{text.endingAccent}</em>
            </h2>
            <p>{text.device}</p>
          </div>
          <div>
            <Badge locale={locale} url={url} />
            {preview && <p className={s.notice}>{preview[locale].notice}</p>}
          </div>
        </div>
      </section>
    </div>
  );
}
