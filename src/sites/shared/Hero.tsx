import type { ReactNode } from "react";
import { JsonLd } from "@/components/JsonLd";
import { products, publicOrigin, type Product } from "../registry";

type HeroProps = {
  site: Product;
  title: string;
  description: string;
  store: string;
  children: ReactNode;
};
export function Hero({ site, title, description, store, children }: HeroProps) {
  const { name, icon } = products[site];
  const origin = publicOrigin(site);
  return (
    <article className="game-home">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "VideoGame",
          name,
          description,
          url: origin,
          image: origin + icon,
          operatingSystem: "iOS",
          sameAs: store,
          author: { "@type": "Person", name: "Kadir Kasim" },
        }}
      />
      <div className="game-intro">
        <div>
          <span className="game-caption">{name} · iOS</span>
          <h1>{title}</h1>
          <p>{description}</p>
          <a className="game-store" href={store} rel="noreferrer">
            App Store ↗
          </a>
        </div>
        <div className="game-art" aria-hidden="true">
          {children}
        </div>
      </div>
    </article>
  );
}
