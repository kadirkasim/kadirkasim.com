import type { Copy } from "./copy";
import { Icon } from "./Icons";
import redHeart from "./assets/avatar-1.webp";
import spade from "./assets/avatar-2.webp";
import diamond from "./assets/avatar-3.webp";
import greenClub from "./assets/avatar-4.webp";
import heart from "./assets/avatar-5.webp";
import club from "./assets/avatar-8.webp";

const podiums = {
  deck: [greenClub, diamond, redHeart],
  ranking: [spade, heart, club],
};

function Podium({ kind }: { kind: keyof typeof podiums }) {
  return (
    <div aria-hidden="true" className="sf-podium">
      {podiums[kind].map((avatar, index) => (
        <span key={avatar.src}>
          {index === 1 && (
            <svg viewBox="0 0 32 22" fill="currentColor">
              <path d="M4 15 1 3l9 6 6-9 6 9 9-6-3 12zM5 17h22v4H5z" />
            </svg>
          )}
          <img src={avatar.src} width="56" height="56" loading="lazy" alt="" />
          <b>{[2, 1, 3][index]}</b>
        </span>
      ))}
    </div>
  );
}

export function Features({ text }: { text: Copy }) {
  return (
    <section className="sf-features sf-wrap" id="game-guide" aria-labelledby="sf-feature-title">
      <h2 id="sf-feature-title">
        {text.more} <em>{text.moreAccent}</em>
      </h2>
      <p className="sf-ranking-intro">{text.rankingIntro}</p>
      <div className="sf-feature-list">
        {(["deck", "ranking"] as const).map((kind) => {
          const item = text[kind];
          return (
            <article key={kind}>
              <Podium kind={kind} />
              <h3>{item.title}</h3>
              <p>{item.detail}</p>
              <p className="sf-renewal">
                <Icon name="clock" />
                {item.note}
              </p>
            </article>
          );
        })}
      </div>
    </section>
  );
}
