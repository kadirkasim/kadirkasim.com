import { createReader } from "@/sites/wodue/acceptedSnapshot";
import { enabled, products } from "@/sites/registry";

export const dynamic = "force-dynamic";
const reads = { staging: createReader("staging"), production: createReader("production") };

export async function GET(request: Request) {
  const stage = process.env.WEB_STAGE;
  const host = request.headers.get("host")?.toLowerCase();
  const headers = new Headers({
    "Cache-Control": "private, no-store", "X-Robots-Tag": "noindex, nofollow",
    "X-Content-Type-Options": "nosniff", "Content-Type": "application/json; charset=utf-8",
  });
  if (!enabled("wodue") || (stage !== "staging" && stage !== "production") ||
      host !== (stage === "staging" ? products.wodue.stage : products.wodue.host) ||
      new URL(request.url).search !== "?data=accepted-v1") {
    return new Response(null, { status: 404, headers });
  }
  const snapshot = await reads[stage]();
  if (!snapshot) {
    headers.set("Retry-After", "5");
    return new Response(null, { status: 503, headers });
  }
  headers.set("ETag", snapshot.etag);
  if (request.headers.get("if-none-match") === snapshot.etag) {
    return new Response(null, { status: 304, headers });
  }
  return new Response(snapshot.body, { headers });
}
