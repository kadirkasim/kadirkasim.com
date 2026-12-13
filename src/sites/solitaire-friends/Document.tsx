import { readFile } from "node:fs/promises";
import path from "node:path";
import { getLocale } from "@/lib/locale";
import { getUi } from "@/lib/ui";
import { getSite } from "@/lib/content";
import { labels } from "../shared/labels";

export type Section = "privacy" | "terms" | "support";

// Only the approved paragraphs, headings and explicit links. No raw HTML.
function paragraph(line: string, base: string) {
  return line.split(/(\[[^\]]+\]\([^)]+\))/g).map((text, i) => {
    const link = text.match(/^\[([^\]]+)\]\(((?:https:\/\/|mailto:)[^)]+)\)$/);
    if (!link) return text;
    return (
      <a key={i} href={link[2].replace("https://solitaire.kadirkasim.com/", base + "/")}>
        {link[1]}
      </a>
    );
  });
}

export default async function Document({
  section,
  legacy = false,
}: {
  section: Section;
  legacy?: boolean;
}) {
  const locale = await getLocale();
  const base = legacy ? "/games/solitaire-friends" : "";
  const text = labels(locale);
  const msg = await readFile(
    path.join(
      process.cwd(),
      "content/solitaire-friends",
      section === "support" ? "" : "legal",
      section + "." + locale + ".md",
    ),
    "utf8",
  );
  const email = getSite(locale).supportEmail;
  return (
    <article className={"game-doc" + (legacy ? " legacy-doc" : "")}>
      <a href={base || "/"}>← Solitaire Friends 2026</a>
      {msg
        .trim()
        .split(/\n\n+/)
        .map((line, i) => {
          if (line.startsWith("# "))
            return (
              <div key={i}>
                <h1>{line.slice(2)}</h1>
                {section !== "support" && (
                  <small>
                    iOS 2.2 ·{" "}
                    <time dateTime="2026-12-13">
                      {locale === "tr" ? "13 Aralık 2026" : "13 December 2026"}
                    </time>
                  </small>
                )}
              </div>
            );
          if (line.startsWith("## ")) return <h2 key={i}>{line.slice(3)}</h2>;
          return <p key={i}>{paragraph(line, base)}</p>;
        })}
      {section === "support" && <a href={"mailto:" + email}>{email}</a>}
      <nav>
        {["/privacy", "/terms", "/support"]
          .filter((p) => p !== "/" + section)
          .map((p) => (
            <a key={p} href={base + p}>
              {p === "/support" ? getUi(locale).support : text[p]}
            </a>
          ))}
      </nav>
    </article>
  );
}
