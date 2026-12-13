import MainHome, { generateMetadata as mainMetadata } from "@/sites/kadirkasim/Home";
import WoDue from "@/sites/wodue/Home";
import Solitaire from "@/sites/solitaire-friends/Home";
import { currentSite } from "@/sites/request";
import { gameMeta } from "@/sites/shared/metadata";

export async function generateMetadata() {
  const { site, index } = await currentSite();
  if (site === "kadirkasim") return mainMetadata();
  return gameMeta(site, "/", index);
}

export default async function Page() {
  const { site } = await currentSite();
  const Home = { kadirkasim: MainHome, wodue: WoDue, "solitaire-friends": Solitaire }[site];
  return <Home />;
}
