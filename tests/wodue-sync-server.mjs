import test from "node:test";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {createReader} from "../src/sites/wodue/acceptedSnapshot.ts";

const sha = s => createHash("sha256").update(s).digest("hex");
function release(version="v4", additions=[], changes={}) {
  const accepted = ["KEDİ","KIVAM","SARMAŞ","MERHABA",...additions];
  const targets = {"4":["KEDİ"],"5":["KIVAM"],"6":["SARMAŞ"],"7":["MERHABA"]};
  const contentSha256=sha([version,"tr",...Object.values(targets).flat(),"--",...accepted].join("\n"));
  const payload=JSON.stringify({language:"tr",version,accepted,targets,contentSha256,...changes});
  const manifest={language:"tr",activeVersion:version,contentSha256,byteSize:Buffer.byteLength(payload),
    packageUrl:"/api/words/packages/tr/"+version,packageSha256:sha(payload)};
  return {manifest,payload};
}
function fixture(t,stage="staging"){
  let time=0;
  t.mock.method(Date, "now",()=>time);
  const state={active:release(),calls:[],advance:()=>{time+=16000;}};
  t.mock.method(globalThis, "fetch",async (url,options)=>{
    state.calls.push(url);
    assert.equal(options.credentials,"omit"); assert.equal(options.redirect,"error");
    assert.equal(options.cache,"no-store"); assert.deepEqual(Object.keys(options.headers),["Accept"]);
    const base="https://wodue-api"+(stage==="production"?"":"-staging")+".kadirkasim.com";
    const {manifest,payload}=state.active;
    const isManifest=url===base+"/api/words/manifest?language=tr";
    if(!isManifest) assert.equal(url,base+manifest.packageUrl);
    const response= new Response(isManifest?JSON.stringify(manifest):payload,
      {headers:{"content-type":"application/json"}, status:state.status??200});
    if(!isManifest && state.switchTo) state.active=state.switchTo;
    return response;
  });
  return {...state, state, read:createReader(stage)};
}
test("same-stage verified snapshot, one transfer per version, no targets or metadata", async t=>{
  const {state,read}=fixture(t);
  const results=await Promise.all(Array.from({length:60},()=>read()));
  assert.equal(new Set(results).size,1);assert.equal(state.calls.length,3);
  const snapshot=results[0], {words}=JSON.parse(snapshot.body);
  assert.deepEqual(JSON.parse(snapshot.body),{words:JSON.parse(state.active.payload).accepted,version:"v4",sha256:sha(words.join("\n"))});
  assert.equal(snapshot.etag,'"'+sha(words.join("\n"))+'"');
  state.advance(); assert.equal(await read(),snapshot);assert.equal(state.calls.length,4);
});
test("two new guesses arrive together after publication and disappear on rollback",async t=>{
  const {state,read}=fixture(t,"production");
  state.active=release("v19");const old=await read();
  state.active=release("v20",["HIZIR","KALAN"]);
  assert.equal(await read(),old);state.advance();
  const next=await read();assert.deepEqual(JSON.parse(next.body).words.slice(-2),["HIZIR","KALAN"]);
  state.active=release("v19");state.advance();assert.deepEqual(await read(),old);
});
test("manifest race, last known copy and recovery",async t=>{
  const {state,read}=fixture(t); const baseline=await read();
  state.advance(); state.active=release("v5",["KALAN"]); state.switchTo=release("v6",["HIZIR"]);
  assert.equal(await read(),baseline); state.advance();assert.equal(JSON.parse((await read()).body).version,"v6");
});
test("unavailable first load, recovery, then upstream outage",async t=>{
  const {state,read}=fixture(t); state.status=503;assert.equal(await read(),undefined);
  state.status=200;state.advance();const good=await read();assert.ok(good);
  state.status=500;state.advance();assert.equal(await read(),good);
});
for (const [name,invalid] of Object.entries({
  "wrong language":v=>v.manifest.language="en",
  "invalid path":v=>v.manifest.packageUrl="https://example.org/file",
  "unbounded size":v=>v.manifest.byteSize=1e9,
  "truncated data":v=>v.payload=v.payload.slice(1),
  "invalid digest":v=>v.manifest.packageSha256="a".repeat(64),
  "invalid content":v=>v.manifest.contentSha256="0".repeat(64),
  "invalid target":v=>Object.assign(v,release("v5",[],{targets:{4:["HATA"],5:[],6:[],7:[]}})),
  "duplicate":v=>Object.assign(v,release("v5",["KEDİ"])),
  "foreign letter":v=>Object.assign(v,release("v5",["HELLOQ"])),
  "word markup":v=>Object.assign(v,release("v5",["<abc>"])),
})) test("preserves last copy for "+name, async t=>{
  const {state,read}=fixture(t); const good=await read();assert.ok(good);
  state.advance();state.active=release("v5",["KALAN"]); invalid(state.active);
  assert.equal(await read(),good);
  assert.ok(state.calls.every(url=>url.startsWith("https://wodue-api-staging.kadirkasim.com/api/words/")));
});
