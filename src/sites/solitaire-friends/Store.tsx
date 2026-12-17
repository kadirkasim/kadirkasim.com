import type { StaticImageData } from "next/image";
import trBadge from "./assets/app-store-tr.svg";
import enBadge from "../../../public/badges/app-store-us.svg";
import { getProduct } from "@/lib/content";
import type { Locale } from "@/lib/locale";
import { copy } from "./copy";
import { Icon } from "./Icons";

type Listing = { url: string; badge: StaticImageData };

// Set both localized badges and the verified Play URL together at Android release.
const playListings: Partial<Record<Locale, Listing>> = {};

export function appStoreUrl(locale: Locale) {
  const { storeUrl } = getProduct("solitaire-friends", locale);
  return storeUrl.replace(/^https:\/\/apps\.apple\.com\/.*\/(id\d+)$/, "https://apps.apple.com/app/$1");
}

export function Store({ locale }: { locale: Locale }) {
  const badge = locale === "tr" ? trBadge : enBadge;
  const text = copy(locale);
  const play = playListings[locale];
  return (
    <div className="sf-stores">
      <a className="sf-store" href={appStoreUrl(locale)} rel="noreferrer">
        <img src={badge.src} alt={text.store} width={badge.width} height={badge.height} />
      </a>
      {play ? (
        <a className="sf-store" href={play.url} rel="noreferrer">
          <img src={play.badge.src} alt={text.playStore} width={play.badge.width} height={play.badge.height} />
        </a>
      ) : (
        <span className="sf-play-status">
          <Icon name="clock" />
          <span>{text.playStore}<small>{text.playStatus}</small></span>
        </span>
      )}
    </div>
  );
}
