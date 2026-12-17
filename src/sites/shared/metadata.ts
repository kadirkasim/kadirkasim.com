import type { Metadata } from "next";
import { getLocale } from "@/lib/locale";
import { copy as solitaireCopy } from "../solitaire-friends/copy";
import { getWoDue, type WoDuePage } from "@/lib/wodue";
import { products, publicOrigin, type Product } from "../registry";
import { labels } from "./labels";

export async function gameMeta(site: Product, path: string, index: boolean): Promise<Metadata> {
  const locale = await getLocale();
  const { name } = products[site];
  const title = path === "/" ? name : labels(locale)[path] + " · " + name;
  const origin = publicOrigin(site);
  const canonical = origin + path;
  const description =
    site === "wodue"
      ? getWoDue((path.slice(1) || "landing") as WoDuePage, locale).metaDescription
      : solitaireCopy(locale).meta[path];
  const images = [{ url: origin + "/opengraph-image", width: 1200, height: 630, alt: name }];
  return {
    title: { absolute: title },
    description,
    alternates: { canonical },
    robots: { index, follow: index },
    openGraph: {
      type: "website",
      title,
      description,
      siteName: name,
      url: canonical,
      images,
      locale: locale === "tr" ? "tr_TR" : "en_US",
    },
    twitter: { card: "summary_large_image", title, description, images },
  };
}
