import type { ReactNode } from "react";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { getUi } from "@/lib/ui";
import { getLocale } from "@/lib/locale";
import { products, type Product } from "../registry";
import { labels } from "./labels";
import "./sites.css";

export default async function GameLayout({
  site,
  children,
}: {
  site: Product;
  children: ReactNode;
}) {
  const product = products[site];
  const locale = await getLocale();
  const text = labels(locale);
  return (
    <html lang={locale} data-game={site}>
      <body>
        <a className="sr-only focus:not-sr-only" href="#content">
          {getUi(locale).skip}
        </a>
        <header className="game-bar">
          <div>
            <a href="/" className="game-name">
              <img width={40} height={40} src={product.icon} alt="" />
              {product.name}
            </a>
            <div className="game-language">
              <LanguageSwitcher locale={locale} label={locale === "tr" ? "Dil" : "Language"} />
            </div>
          </div>
        </header>
        <main id="content">{children}</main>
        <footer className="game-foot">
          <nav>
            {product.paths.map((path) => (
              <a key={path} href={path}>
                {text[path]}
              </a>
            ))}
          </nav>
          <a href="https://kadirkasim.com">Kadir Kasim ↗</a>
        </footer>
      </body>
    </html>
  );
}
