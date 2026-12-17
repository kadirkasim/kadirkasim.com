// A synthetic same-origin response keeps these browser tests offline, even if the page
// has an active search. Literal URL, empty credentials and no search text are mandatory.
const assert = require("node:assert/strict");
const words = require("../content/wodue/guesses.json").words.split(" ");
const sha256 = require("node:crypto").createHash("sha256").update(words.join("\n")).digest("hex");
module.exports = function respond(route) {
  const req = route.request();
  const hdr = req.headers();
  assert.equal(req.method(), "GET");
  assert.equal(req.postData(), null);
  assert.equal(hdr.authorization, undefined);
  assert.equal(hdr.cookie, undefined);
  assert.equal(hdr.referer, undefined);
  const etag = '"' + sha256 + '"';
  return route.fulfill(hdr["if-none-match"] === etag ? { status: 304, headers: {etag} } :
    {status: 200, headers: {etag}, json: { words, version: "v19", sha256 }});
};
