import type { MetadataRoute } from "next";
import { currentSite } from "@/sites/request";
import { publicOrigin } from "@/sites/registry";

export const dynamic = "force-dynamic";
export default async function robots(): Promise<MetadataRoute.Robots> {
  const { site, index } = await currentSite();
  const origin = publicOrigin(site);
  return {
    rules: index ? { userAgent: "*", allow: "/" } : { userAgent: "*", disallow: "/" },
    sitemap: origin + "/sitemap.xml",
    host: new URL(origin).host,
  };
}
