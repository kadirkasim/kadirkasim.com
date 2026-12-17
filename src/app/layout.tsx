import type { Metadata } from "next";
import type { ReactNode } from "react";
import MainLayout, { generateMetadata as mainMetadata } from "@/sites/kadirkasim/Layout";
import GameLayout from "@/sites/shared/Layout";
import SolitaireLayout from "@/sites/solitaire-friends/Layout";
import { currentSite } from "@/sites/request";
import { products, publicOrigin } from "@/sites/registry";
import "./globals.css";

export async function generateMetadata(): Promise<Metadata> {
  const { site, index } = await currentSite();
  const robots = index ? undefined : { index: false, follow: false };
  if (site === "kadirkasim") return { ...(await mainMetadata()), robots };
  const { name, icon } = products[site];
  return {
    metadataBase: new URL(publicOrigin(site)),
    title: name,
    icons: { icon, apple: icon },
    robots,
  };
}
export default async function RootLayout({ children }: { children: ReactNode }) {
  const { site } = await currentSite();
  if (site === "kadirkasim") return <MainLayout>{children}</MainLayout>;
  if (site === "solitaire-friends") return <SolitaireLayout>{children}</SolitaireLayout>;
  return <GameLayout site={site}>{children}</GameLayout>;
}
