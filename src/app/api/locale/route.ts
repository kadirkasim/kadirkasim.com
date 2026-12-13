import { NextResponse } from "next/server";
import { LOCALE_COOKIE, isLocale } from "@/lib/locale";

export async function POST(request: Request) {
  const origin = request.headers.get("origin");
  if (origin && URL.parse(origin)?.host !== request.headers.get("host")) {
    return NextResponse.json({ ok: false }, { status: 403 });
  }
  const data = await request.json().catch(() => null);
  if (!isLocale(data?.locale)) return NextResponse.json({ ok: false }, { status: 400 });
  const redirect =
    typeof data.redirect === "string" && /^\/(?!\/)[a-zA-Z0-9/-]*$/.test(data.redirect)
      ? data.redirect
      : "/";
  const response = NextResponse.json({ ok: true, locale: data.locale, redirect });
  response.cookies.set(LOCALE_COOKIE, data.locale, {
    path: "/",
    maxAge: 31536000,
    sameSite: "lax",
    httpOnly: true,
    secure:
      process.env.WEB_STAGE === "production" ||
      request.headers.get("x-forwarded-proto") === "https",
  });
  return response;
}
