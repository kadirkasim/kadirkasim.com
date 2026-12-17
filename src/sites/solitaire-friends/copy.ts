import "server-only";
import { cache } from "react";
import { readFileSync } from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import type { Locale } from "@/lib/locale";

type Feature = {
  title: string;
  detail: string;
  note: string;
};
type Mode = { name: string; description: string; alt: string };
export type Copy = Record<
  | "menu"
  | "game"
  | "home"
  | "guide"
  | "support"
  | "contact"
  | "faq"
  | "legal"
  | "privacy"
  | "terms"
  | "contents"
  | "language"
  | "store"
  | "playStore"
  | "playStatus"
  | "features"
  | "more"
  | "moreAccent"
  | "rankingIntro"
  | "contactIntro"
  | "contactHint"
  | "back"
  | "close"
  | "zoom"
  | "previous"
  | "next"
  | "modes"
  | "title"
  | "accent"
  | "learn"
  | "learnAccent"
  | "slotAlt"
  | "slotCost"
  | "friendsAlt"
  | "resultAlt"
  | "helpTitle"
  | "helpIntro"
  | "moreHelp",
  string
> &
  Record<"deck" | "ranking", Feature> &
  Record<"classic" | "challenge" | "daily", Mode> & {
    meta: Record<string, string>;
    steps: { title: string; body: string }[];
  };

export const copy = cache((locale: Locale) => {
  const file = path.join(process.cwd(), "content/solitaire-friends", `site.${locale}.md`);
  return matter(readFileSync(file, "utf8")).data as Copy;
});
