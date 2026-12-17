// Local browser entry point for a built Next app running on 127.0.0.1.
// node tests/preview-solitaire.mjs <next-port> [browser-port]
import http from "node:http";

const loopback = "127.0.0.1";
const host = "solitaire.kadirkasim.com";
const upstream = Number(process.argv[2]);
if (!Number.isInteger(upstream) || upstream < 1 || upstream > 65535) throw Error("Invalid Next port");

const preview = http.createServer((request, response) => {
  const local = loopback + ":" + preview.address().port;
  const { origin, cookie, accept } = request.headers;
  if (request.headers.host !== local || (origin && origin !== "http://" + local)) {
    response.writeHead(403).end();
    return;
  }
  const locale = cookie?.split(/;\s*/).find((value) => /^locale=(en|tr)$/.test(value));
  const proxy = http.request(
    {
      hostname: loopback,
      port: upstream,
      method: request.method,
      path: request.url,
      headers: {
        host,
        accept: accept || "*/*",
        "accept-language": request.headers["accept-language"] || "en",
        "x-forwarded-proto": "http",
        ...(origin && { origin: "http://" + host }),
        ...(locale && { cookie: locale }),
        ...(request.headers["content-type"] && { "content-type": request.headers["content-type"] }),
      },
    },
    (result) => {
      response.writeHead(result.statusCode, result.headers);
      result.pipe(response);
    },
  );
  proxy.on("error", () => response.writeHead(502).end());
  request.pipe(proxy);
});
preview.listen(Number(process.argv[3] || 0), loopback, () => {
  console.log("http://" + loopback + ":" + preview.address().port);
});
