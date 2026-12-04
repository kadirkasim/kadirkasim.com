import type { Metadata } from "next";
import { WoDueSupport } from "@/components/WoDuePages";
import { getSite } from "@/lib/content";
import { getLocale, isLocale } from "@/lib/locale";
import { pageMetadata } from "@/lib/seo";
import { getWoDue } from "@/lib/wodue";

type DeletionPageProps = { searchParams: Promise<{ lang?: string | string[] }> };

async function deletionLocale({ searchParams }: DeletionPageProps) {
  const { lang } = await searchParams;
  return isLocale(lang) ? lang : getLocale();
}

export async function generateMetadata(props: DeletionPageProps): Promise<Metadata> {
  const locale = await deletionLocale(props);
  const doc = getWoDue("delete-account", locale);
  return pageMetadata({
    title: doc.title,
    description: doc.metaDescription,
    path: "/wodue/delete-account",
  });
}

export default async function WoDueDeletionPage(props: DeletionPageProps) {
  const locale = await deletionLocale(props);
  return (
    <WoDueSupport doc={getWoDue("delete-account", locale)} email={getSite(locale).supportEmail} locale={locale} privacyHref={`/wodue/privacy?lang=${locale}`} />
  );
}
