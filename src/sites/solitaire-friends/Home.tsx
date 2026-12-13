import { getProduct } from "@/lib/content";
import { getLocale } from "@/lib/locale";
import { Hero } from "../shared/Hero";

export default async function Home() {
  const game = getProduct("solitaire-friends", await getLocale());
  return (
    <Hero
      site="solitaire-friends"
      title={game.tagline}
      description={game.description}
      store={game.storeUrl}
    >
      <img width="250" height="250" alt="" src={game.icon} />
    </Hero>
  );
}
