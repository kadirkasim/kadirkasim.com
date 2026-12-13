import { getWoDue, wodueIcon } from "@/lib/wodue";
import { getLocale } from "@/lib/locale";
import { Hero } from "../shared/Hero";

export default async function Home() {
  const doc = getWoDue("landing", await getLocale());
  return (
    <Hero site="wodue" title={doc.tagline} description={doc.description} store={doc.storeUrl}>
      <img width="250" height="250" alt="" src={wodueIcon} />
    </Hero>
  );
}
