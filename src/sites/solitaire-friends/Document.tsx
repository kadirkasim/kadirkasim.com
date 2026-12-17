import { readFile } from "node:fs/promises";
import path from "node:path";
import { getLocale } from "@/lib/locale";
import { getUi } from "@/lib/ui";
import { getSite } from "@/lib/content";
import { copy } from "./copy";
import { Help } from "./Help";
import { Icon } from "./Icons";
import pair from "./assets/pair.webp";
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
  if (section === "support" && !legacy) {
    const ui = copy(locale);
    return (
      <>
        <div className="sf-table sf-banner">
          <img src={pair.src} alt="" width="116" height="80" />
          <h1>{ui.helpTitle}</h1>
          <p>{ui.helpIntro}</p>
        </div>
        <Help locale={locale} />
      </>
    );
  }
  const msg = await readFile(
    path.join(
      process.cwd(),
      "content/solitaire-friends",
      legacy ? (section === "support" ? "" : "legal") : "v3",
      section + "." + locale + ".md",
    ),
    "utf8",
  );
  const email = getSite(locale).supportEmail;
  if (!legacy) {
    const ui = copy(locale);
    const [intro, ...groups] = msg.trim().split(/\n\n## /);
    const [title, lead] = intro.slice(2).split(/\n\n/);
    const parts = groups.map((group, index) => {
      const [heading, ...body] = group.split(/\n\n/);
      return { id: "section-" + (index + 1), heading, body };
    });
    return (
      <>
        <div className="sf-table sf-banner">
          <Icon name={section === "privacy" ? "shield" : "book"} />
          <h1>{title}</h1>
          <p>iOS 3.0</p>
        </div>
        <div className="sf-reading sf-legal">
          <nav aria-label={ui.contents}>
            <strong>{ui.contents}</strong>
            {parts.map(({ id, heading }) => (
              <a key={id} href={"#" + id}>
                {heading}
              </a>
            ))}
          </nav>
          <article>
            <p>{paragraph(lead, base)}</p>
            {parts.map(({ id, heading, body }) => (
              <section key={id} id={id}>
                <h2>{heading}</h2>
                {body.map((line) =>
                  line.startsWith("- ") ? (
                    <ul key={line}>
                      {line.split("\n").map((item) => (
                        <li key={item}>{paragraph(item.slice(2), base)}</li>
                      ))}
                    </ul>
                  ) : (
                    <p key={line}>{paragraph(line, base)}</p>
                  ),
                )}
              </section>
            ))}
          </article>
        </div>
      </>
    );
  }

  // Keep the portfolio pages on their original markup and host-relative links.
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
