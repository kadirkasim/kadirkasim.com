// Exact hosts and paths. API, admin and invite traffic stays upstream of Next.
export const products = {
  wodue: {
    name: "WoDue",
    host: "wodue.kadirkasim.com",
    stage: "wodue-staging.kadirkasim.com",
    icon: "/media/wodue/icon.png",
    color: "#5226ab",
    paths: ["/", "/dictionary", "/support", "/privacy", "/delete-account"],
  },
  "solitaire-friends": {
    name: "Solitaire Friends",
    host: "solitaire.kadirkasim.com",
    stage: "solitaire-staging.kadirkasim.com",
    icon: "/media/solitaire-friends/icon.png",
    color: "#113b30",
    paths: ["/", "/support", "/privacy", "/terms"],
  },
};
export type Product = keyof typeof products;
export type Site = Product | "kadirkasim";

export function resolveSite(authority: string | null): Site | null {
  const host = authority?.toLowerCase().replace(/:\d{1,5}$/, "");
  if (host === "kadirkasim.com" || host === "localhost" || host === "127.0.0.1")
    return "kadirkasim";
  for (const id of Object.keys(products) as Product[]) {
    const entry = products[id];
    if (host === entry.host || host === entry.stage) return id;
  }
  return null;
}

export function enabled(site: Site) {
  return (
    site === "kadirkasim" ||
    (process.env.WEB_PRODUCTS || "")
      .split(",")
      .map((x) => x.trim())
      .includes(site)
  );
}

export function publicOrigin(site: Site) {
  return "https://" + (site === "kadirkasim" ? "kadirkasim.com" : products[site].host);
}

export function isPublic(host: string | null) {
  return (
    process.env.WEB_STAGE === "production" &&
    !!host &&
    (host === "kadirkasim.com" || Object.values(products).some((product) => product.host === host))
  );
}

export function accepts(site: Site, path: string, method: string) {
  if (path === "/api/locale") return method === "POST";
  if (method !== "GET" && method !== "HEAD") return false;
  if (site === "kadirkasim")
    return !["/dictionary", "/support", "/privacy", "/delete-account", "/terms"].includes(path);
  return (
    products[site].paths.includes(path) ||
    path === products[site].icon ||
    ["/robots.txt", "/sitemap.xml", "/opengraph-image", "/app-ads.txt"].includes(path) ||
    path.startsWith("/_next/static/")
  );
}
