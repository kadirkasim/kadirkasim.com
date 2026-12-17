import { JsonLd } from "@/components/JsonLd";
import { getLocale } from "@/lib/locale";
import { products, publicOrigin } from "../registry";
import { copy } from "./copy";
import { Guide, Modes } from "./Playground";
import { Features } from "./Features";
import { Help } from "./Help";
import { appStoreUrl, Store } from "./Store";
import heart from "./assets/heart.webp";
import spade from "./assets/spade.webp";
import trClassic from "./assets/tr-classic.webp";
import trChallenge from "./assets/tr-challenge.webp";
import trDaily from "./assets/tr-daily.webp";
import trFriends from "./assets/tr-friends.webp";
import trResult from "./assets/tr-result.webp";
import enClassic from "./assets/en-classic.webp";
import enChallenge from "./assets/en-challenge.webp";
import enDaily from "./assets/en-daily.webp";
import enFriends from "./assets/en-friends.webp";
import enResult from "./assets/en-result.webp";

function Ace({ red = false }: { red?: boolean }) {
  const corner = (
    <b>
      A
      <svg viewBox="0 0 100 100">
        <path
          fill="currentColor"
          d={
            red
              ? "M50 92C39 81 4 57 4 32 4 6 34 -2 50 20 66 -2 96 6 96 32 96 57 61 81 50 92Z"
              : "M50 4C43 16 4 39 4 60 4 82 30 92 45 73 44 84 40 89 33 96H67C60 89 56 84 55 73 70 92 96 82 96 60 96 39 57 16 50 4Z"
          }
        />
      </svg>
    </b>
  );
  const portrait = red ? heart : spade;
  return (
    <div className={"sf-ace " + (red ? "sf-heart" : "sf-spade")}>
      {corner}
      <img src={portrait.src} width={portrait.width} height={portrait.height} alt="" />
      {corner}
    </div>
  );
}

export default async function Home() {
  const locale = await getLocale();
  const product = products["solitaire-friends"];
  const url = publicOrigin("solitaire-friends");
  const text = copy(locale);
  const { zoom, close, modes, previous, next, guide, learn, learnAccent } = text;
  const [classic, challenge, daily, friends, result] =
    locale === "tr"
      ? [trClassic, trChallenge, trDaily, trFriends, trResult]
      : [enClassic, enChallenge, enDaily, enFriends, enResult];
  const screens = [
    { ...text.classic, src: classic.src },
    { ...text.challenge, src: challenge.src },
    { ...text.daily, src: daily.src },
  ];
  const shots = [
    screens[0],
    { src: friends.src, alt: text.friendsAlt },
    screens[1],
    { src: challenge.src, alt: text.slotAlt, slotCost: text.slotCost },
    { src: result.src, alt: text.resultAlt },
  ];
  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "VideoGame",
          name: product.name,
          description: text.meta["/"],
          softwareVersion: "3.0",
          url,
          image: url + product.icon,
          operatingSystem: "iOS",
          sameAs: appStoreUrl(locale),
          author: { "@type": "Person", name: "Kadir Kasim" },
        }}
      />
      <section className="sf-hero sf-table">
        <h1>
          {text.title} <em>{text.accent}</em>
        </h1>
        <Store locale={locale} />
        <Modes modes={screens} labels={{ zoom, close, modes, previous, next }}>
          <div className="sf-deck" aria-hidden="true">
            <div className="sf-back sf-red" />
            <div className="sf-back sf-blue" />
            <Ace red />
            <Ace />
            <i>✦</i>
            <i>✦</i>
            <i>✦</i>
            <i>✦</i>
          </div>
        </Modes>
      </section>
      <Guide
        steps={text.steps.map((step, i) => ({ ...step, ...shots[i] }))}
        labels={{ guide, learn, learnAccent, zoom, close }}
      />
      <Features text={text} />
      <Help locale={locale} home />
    </>
  );
}
