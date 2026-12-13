import { notFound } from "next/navigation";
import { currentSite } from "@/sites/request";
import { products } from "@/sites/registry";
import { gameMeta } from "@/sites/shared/metadata";
import WoDue from "@/sites/wodue/Document";
import Solitaire from "@/sites/solitaire-friends/Document";

type Props = { params: Promise<{ section: string }> };

async function route({ params }: Props) {
  const { site, index } = await currentSite();
  const { section } = await params;
  if (site === "kadirkasim" || !products[site].paths.includes("/" + section)) notFound();
  return { site, index, section };
}
export async function generateMetadata(props: Props) {
  const { site, index, section } = await route(props);
  return gameMeta(site, "/" + section, index);
}
export default async function Page(props: Props) {
  const { site, section } = await route(props);
  if (
    site === "wodue" &&
    (section === "support" || section === "privacy" || section === "delete-account")
  )
    return <WoDue section={section} />;
  if (
    site === "solitaire-friends" &&
    (section === "privacy" || section === "support" || section === "terms")
  )
    return <Solitaire section={section} />;
  notFound();
}
