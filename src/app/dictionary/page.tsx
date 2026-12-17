import { headers } from "next/headers";
import { products } from "@/sites/registry";
import { notFound } from "next/navigation";
import { getLocale } from "@/lib/locale";
import { currentSite } from "@/sites/request";
import { gameMeta } from "@/sites/shared/metadata";
import WordLookup from "@/sites/wodue/WordLookup";
import tr from "../../../content/tr/wodue/dictionary.json";
import en from "../../../content/wodue/dictionary.json";

async function dictionaryPage() {
  const { site, index } = await currentSite();
  if (site !== "wodue") notFound();
  const locale = await getLocale();
  return { index, text: locale === "tr" ? tr : en };
}

export async function generateMetadata() {
  const { index, text } = await dictionaryPage();
  return gameMeta("wodue", "/dictionary", index, text);
}

export default async function Page() {
  const { text } = await dictionaryPage();
  // Runtime opt-in for exactly one environment and its product host. No public env var.
  const stage = process.env.WEB_STAGE;
  const host = (await headers()).get("host")?.toLowerCase();
  const canSubmit = process.env.WODUE_WORD_SUGGESTIONS === stage && (
    (stage === "staging" && host === products.wodue.stage) ||
    (stage === "production" && host === products.wodue.host)
  );
  return <WordLookup text={text} canSubmit={canSubmit} />;
}
