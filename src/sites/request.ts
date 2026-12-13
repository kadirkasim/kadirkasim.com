import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { enabled, isPublic, resolveSite } from "./registry";

export async function currentSite() {
  const host = (await headers()).get("host");
  const site = resolveSite(host);
  if (!site || !enabled(site)) notFound();
  return { site, index: isPublic(host) };
}
