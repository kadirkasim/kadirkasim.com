import { getWoDue, type WoDuePage, type WoDueSection } from "@/lib/wodue";
import { getSite } from "@/lib/content";
import { getLocale } from "@/lib/locale";
import { getUi } from "@/lib/ui";
import { SectionBody, Rich } from "@/components/WoDuePages";
import PageHero from "./PageHero";
import { LocalLink } from "./Navigation";
import { labels } from "../shared/labels";

// The same content stays readable as plain text on legacy /wodue pages.
function Body({ section, email }: { section: WoDueSection; email: string }) {
  const resources = section.items.map((item) => item.match(/^(.+) \((https:\/\/[^\s()]+)\)$/));
  if (section.after.length || !resources.length || !resources.every((match) => match !== null)) {
    return <SectionBody section={section} email={email} />;
  }
  return (
    <>
      <SectionBody section={{ ...section, items: [] }} email={email} />
      <ul>
        {resources.map(([, name, url]) => (
          <li key={url}>
            <a href={url} rel="noreferrer">
              {name}
            </a>
          </li>
        ))}
      </ul>
    </>
  );
}

export default async function Document({ section }: { section: Exclude<WoDuePage, "landing"> }) {
  const locale = await getLocale();
  const doc = getWoDue(section, locale);
  const email = getSite(locale).supportEmail;
  const names: Record<string, string> = {
    ...labels(locale),
    "/privacy": getUi(locale).privacyPolicy,
  };
  const title = section === "delete-account" ? doc.title : names["/" + section];
  return (
    <article>
      <PageHero title={section === "support" ? "WoDue " + title : title} updated={doc.updated} />
      <div className="game-doc">
        <p>
          <Rich text={doc.lead} email={email} />
        </p>
        {doc.notice && (
          <p>
            <strong>{doc.notice}</strong>
          </p>
        )}
        {doc.sections.map((s) => (
          <section key={s.title}>
            <h2>{s.title}</h2>
            <Body section={s} email={email} />
          </section>
        ))}
        <nav className="flex flex-wrap gap-x-6">
          {["/delete-account", "/privacy", "/support"]
            .filter((path) => path !== "/" + section)
            .map((path) => (
              <LocalLink key={path} href={path}>
                {names[path]}
              </LocalLink>
            ))}
        </nav>
      </div>
    </article>
  );
}
