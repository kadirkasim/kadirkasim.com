import { getWoDue, type WoDuePage } from "@/lib/wodue";
import { getSite } from "@/lib/content";
import { getLocale } from "@/lib/locale";
import { getUi } from "@/lib/ui";
import { SectionBody, Rich } from "@/components/WoDuePages";
import { labels } from "../shared/labels";

export default async function Document({ section }: { section: Exclude<WoDuePage, "landing"> }) {
  const locale = await getLocale();
  const doc = getWoDue(section, locale);
  const email = getSite(locale).supportEmail;
  return (
    <article className="game-doc">
      <span className="game-caption">
        {doc.title} {doc.updated && "· " + doc.updated}
      </span>
      <h1>{section === "delete-account" ? doc.title : labels(locale)["/" + section]}</h1>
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
          <SectionBody section={s} email={email} />
        </section>
      ))}
      {section === "support" && <a href="/delete-account">{labels(locale)["/delete-account"]}</a>}
      <p>
        <a href={section === "support" ? "/privacy" : "/support"}>
          {section === "support" ? getUi(locale).privacy : getUi(locale).support}
        </a>
      </p>
    </article>
  );
}
