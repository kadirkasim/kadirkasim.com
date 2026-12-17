import type { Metadata } from "next";
import { getLocale } from "@/lib/locale";
import { getProduct } from "@/lib/content";
import { getWoDue, type WoDuePage } from "@/lib/wodue";
import { products, publicOrigin, type Product } from "../registry";
import { copy as woDue } from "../wodue/copy";
import { labels } from "./labels";

export async function gameMeta(
  site: Product,
  path: string,
  index: boolean,
  page?: { title: string; meta: string },
): Promise<Metadata> {
  const locale = await getLocale();
  const { name } = products[site];
  const home = site === "wodue" && path === "/" ? woDue[locale] : undefined;
  const title = page?.title ?? (path === "/" ? (home?.title ?? name) : labels(locale)[path] + " · " + name);
  const origin = publicOrigin(site);
  const canonical = origin + path;
  const description =
    site === "wodue"
      ? page?.meta ?? home?.meta ?? getWoDue(path.slice(1) as WoDuePage, locale).metaDescription
      : getProduct(site, locale).description;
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
