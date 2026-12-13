import type { MetadataRoute } from "next";
import { currentSite } from "@/sites/request";
import { products, publicOrigin } from "@/sites/registry";
import { indexedPaths } from "@/lib/seo";

export const dynamic = "force-dynamic";
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { site } = await currentSite();
  const paths = site === "kadirkasim" ? indexedPaths : products[site].paths;
  return paths.map((path) => ({
    url: publicOrigin(site) + (path === "/" ? "" : path),
    changeFrequency: path === "/" ? "weekly" : "monthly",
    priority: path === "/" ? 1 : 0.6,
  }));
}
