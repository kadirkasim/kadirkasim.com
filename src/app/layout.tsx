import type { Metadata } from "next";
import type { ReactNode } from "react";
import MainLayout, { generateMetadata as mainMetadata } from "@/sites/kadirkasim/Layout";
import GameLayout from "@/sites/shared/Layout";
import { currentSite } from "@/sites/request";
import { products, publicOrigin } from "@/sites/registry";
import WoDueLayout from "@/sites/wodue/Layout";
import iconWoDue from "../../public/media/wodue/a3/w-og.png";
import "./globals.css";

export async function generateMetadata(): Promise<Metadata> {
  const { site, index } = await currentSite();
  const robots = index ? undefined : { index: false, follow: false };
  if (site === "kadirkasim") return { ...(await mainMetadata()), robots };
  const { name } = products[site];
  const icon = site === "wodue" ? iconWoDue.src : products[site].icon;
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
  if (site === "wodue") return <WoDueLayout>{children}</WoDueLayout>;
  return <GameLayout site={site}>{children}</GameLayout>;
}
