import { NextRequest, NextResponse } from "next/server";
import { accepts, enabled, isPublic, resolveSite } from "./sites/registry";

export function middleware(req: NextRequest) {
  const authority = req.headers.get("host");
  const site = resolveSite(authority);
  const path = req.nextUrl.pathname;
  // Next 15's local image optimizer makes a second, hostless request.
  // Only allow public image files here, never a page or application route.
  if (
    authority === null &&
    (req.method === "GET" || req.method === "HEAD") &&
    /^\/(brand|media|apps)\/[a-zA-Z0-9_/-]+\.(png|jpg|jpeg|webp|avif)$/.test(path)
  ) {
    return NextResponse.next();
  }
  if (!site || !enabled(site) || !accepts(site, path, req.method)) {
    return new NextResponse(null, {
      status: 404,
      headers: { "Cache-Control": "no-store", "X-Robots-Tag": "noindex" },
    });
  }
  const headers = new Headers(req.headers);
  headers.delete("x-web-language");
  headers.delete("authorization");
  headers.delete("proxy-authorization");
  headers.delete("x-api-key");
  headers.delete("x-admin-key");
  headers.set("x-forwarded-host", authority!);
  // Keep the existing product ingress. Only this exact, language-independent GET/HEAD
  // is a data request. No search input, account or preview fields go to the game.
  if (site === "wodue" && path === "/dictionary" && req.nextUrl.search === "?data=accepted-v1") {
    const url = req.nextUrl.clone();
    url.pathname = "/dictionary/accepted";
    headers.delete("cookie");
    return NextResponse.rewrite(url, { request: { headers } });
  }
  const requested = req.nextUrl.searchParams.get("lang");
  const saved = req.cookies.get("locale")?.value;
  const defaultTurkish =
    site === "wodue" ||
    (site === "solitaire-friends" && /^tr\b/i.test(headers.get("accept-language") || ""));
  const language =
    [requested, saved].find((x) => x === "tr" || x === "en") || (defaultTurkish ? "tr" : "en");
  headers.delete("cookie");
  if (saved === "en" || saved === "tr") headers.set("cookie", "locale=" + saved);
  headers.set("x-web-language", language);
  const response = NextResponse.next({ request: { headers } });
  if (!isPublic(authority)) response.headers.set("X-Robots-Tag", "noindex, nofollow");
  if (!path.startsWith("/_next/static/")) {
    response.headers.set("Cache-Control", "private, no-store");
  }
  return response;
}
