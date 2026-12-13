import { pageMetadata } from "@/lib/seo";
import { getLocale } from "@/lib/locale";
import { labels } from "@/sites/shared/labels";
import Document from "@/sites/solitaire-friends/Document";

export async function generateMetadata() {
  const locale = await getLocale();
  const title = labels(locale)["/privacy"] + " · Solitaire Friends 2026";
  return pageMetadata({
    title,
    description: title + " · iOS 2.2",
    path: "/games/solitaire-friends/privacy",
    image: "/games/solitaire-friends/opengraph-image",
  });
}
export default function Page() {
  return <Document section="privacy" legacy />;
}
