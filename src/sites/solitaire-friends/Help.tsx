import { readFile } from "node:fs/promises";
import path from "node:path";
import { getSite } from "@/lib/content";
import type { Locale } from "@/lib/locale";
import { copy } from "./copy";
import { Icon } from "./Icons";
import pair from "./assets/pair.webp";

export async function Help({ locale, home = false }: { locale: Locale; home?: boolean }) {
  const ui = copy(locale);
  const email = getSite(locale).supportEmail;
  const root = path.join(process.cwd(), "content/solitaire-friends");
  const file = home ? `help.${locale}.md` : `v3/support.${locale}.md`;
  const content = await readFile(path.join(root, file), "utf8");
  const [intro, ...groups] = content.trim().split(/\n\n## /);
  const lead = intro.split("\n\n")[1];

  return (
    <div className={"sf-reading sf-support" + (home ? " sf-home-help" : "")}>
      <section id="faq" aria-labelledby="sf-faq-title">
        <h2 id="sf-faq-title">{ui.faq}</h2>
        {groups.map((group) => {
          const [heading, ...body] = group.split(/\n\n/);
          return (
            <details key={heading}>
              <summary>{heading}<Icon name="plus" /></summary>
              {body.map((line) => <p key={line}>{line}</p>)}
            </details>
          );
        })}
      </section>
      <section className="sf-contact" id="contact" aria-labelledby="sf-contact-title">
        {home ? <img src={pair.src} width="124" height="86" alt="" loading="lazy" /> : <Icon name="mail" />}
        <div>
          <h2 id="sf-contact-title">{home ? ui.contact : ui.moreHelp}</h2>
          <p>{home ? ui.contactIntro : lead}</p>
        </div>
        <a className="sf-email" href={"mailto:" + email}>
          {home && <Icon name="mail" />}
          {email}
          <Icon name="external" />
        </a>
        {home && <p className="sf-hint">{ui.contactHint}</p>}
      </section>
    </div>
  );
}
