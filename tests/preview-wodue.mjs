// Local Node 22 preview after npm run build. No external upstreams.
import { createServer, request } from "node:http";
import { spawn } from "node:child_process";
import { cpSync } from "node:fs";
import { accepts, products } from "../src/sites/registry.ts";

const ip = "127.0.0.1";
const port = Number(process.argv[2] || 15366);
// The synthetic submit tests use the staging host, still behind the same local
// deny-by-default preview filter. Only Playwright can fulfill the POST.
const host = process.env.WODUE_WORD_SUGGESTIONS === "staging" ? products.wodue.stage : products.wodue.host;
const address = ip + ":" + port;
const directory = ".next/standalone";
for (const tree of ["content", "public", ".next/static"]) {
  cpSync(tree, directory + "/" + tree, { recursive: true });
}

const preview = createServer((input, output) => {
  const { url, method, headers } = input;
  if (headers.host !== address || !accepts("wodue", url.split("?")[0], method)) {
    output.writeHead(404).end();
    return;
  }
  if (headers.origin && headers.origin !== "http://" + address) {
    output.writeHead(403).end();
    return;
  }
  const pass = { host, "x-forwarded-proto": "http" };
  for (const key of [
    "content-length",
    "content-type",
    "accept",
    "accept-language",
    "accept-encoding",
    "if-none-match",
  ]) {
    if (headers[key]) pass[key] = headers[key];
  }
  if (headers.origin) pass.origin = "http://" + host;
  const locale = headers.cookie?.match(/(?:^|;\s*)(locale=(?:en|tr))(?:;|$)/);
  if (locale) pass.cookie = locale[1];
  const upstream = request(
    { hostname: ip, port: port + 1, path: url, method, headers: pass },
    (response) => {
      output.writeHead(response.statusCode, response.headers);
      response.pipe(output);
    },
  );
  upstream.on("error", () => output.writeHead(503).end());
  input.pipe(upstream);
});

// Only bind the public-facing loopback after our own Next process reports readiness.
const next = spawn(process.execPath, ["server.js"], {
  cwd: directory,
  env: {
    ...process.env,
    NEXT_TELEMETRY_DISABLED: "1",
    WEB_STAGE: "staging",
    WEB_PRODUCTS: "wodue",
    PORT: String(port + 1),
    HOSTNAME: ip,
  },
  stdio: ["ignore", "pipe", "inherit"],
});
next.stdout.on("data", (chunk) => {
  process.stdout.write(chunk);
  if (chunk.toString().includes("Ready in") && !preview.listening) {
    preview.listen(port, ip, () => console.log("http://" + address));
  }
});
process.on("exit", () => next.kill());
for (const signal of ["SIGINT", "SIGTERM"]) process.on(signal, () => next.kill());
next.on("exit", (code) => {
  preview.close();
  process.exitCode = code ?? 0;
});
