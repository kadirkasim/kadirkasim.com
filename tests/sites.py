"""C5-B black-box tests against loopback only. No game server or external request."""
import argparse
import http.client
import json
import sys
import xml.etree.ElementTree as ET

parser = argparse.ArgumentParser()
parser.add_argument("port", type=int)
parser.add_argument("--gateway", action="store_true")
parser.add_argument("--disabled",choices=["wodue","solitaire"])
args = parser.parse_args()
hq = "kadirkasim.com"
sf = "solitaire." + hq
wd = "wodue." + hq
cases = []

def get(host,path,status=200,headers=None,post=None,method="GET"):
    c = http.client.HTTPConnection("127.0.0.1",args.port,timeout=16)
    h = {"Host":host,"Accept-Language":"en","X-Forwarded-Proto":"https",**(headers or {})}
    if post is not None:
        method="POST"
        h["Content-Type"]="application/json"
    c.request(method,path,body=post,headers=h)
    r = c.getresponse()
    b = r.read()
    c.close()
    assert r.status == status,(host,path,r.status,status,b[:80])
    cases.append([host,path,status])
    if status==200:
        assert "noindex" in r.getheader("X-Robots-Tag",""),(host,path,r.getheaders())
    return r,b

if args.disabled:
    off,on = (wd,sf) if args.disabled=="wodue" else (sf,wd)
    for path in ["/","/privacy","/robots.txt","/sitemap.xml","/opengraph-image"]:
        get(off,path,404)
    get(on,"/")
    get(hq,"/")
    print("disabled",off,len(cases),"OK")
    sys.exit()

for host,slug,other,extra,appid in [(wd,"wodue","solitaire-friends","/delete-account","6827569088"),
                                    (sf,"solitaire-friends","wodue","/terms","6754052336")]:
    origin="https://"+host
    paths=["/","/privacy","/support",extra]
    if host==wd:
        paths.append("/dictionary")
        get(wd,"/dictionary",method="HEAD")
        get(wd,"/dictionary",404,post="{}")
        get(wd,"/sozluk",404)
        get(hq,"/dictionary",404)
        get(sf,"/dictionary",404)
    for path in paths:
        for lang in ("en","tr"):
            r,b=get(host,path+"?lang="+lang,headers={"Cookie":"locale="+("en" if lang=="tr" else "tr")})
            s=b.decode()
            assert f'<html lang="{lang}"' in s,(host,path,s[:120])
            canonical=(origin+path).rstrip("/")
            assert f'rel="canonical" href="{canonical}"' in s,(host,path,"canonical")
            assert f'property="og:url" content="{canonical}"' in s,(host,path,"og:url")
            assert f'property="og:image" content="{origin}/opengraph-image' in s,(host,path,"og:image")
            assert "no-store" in r.getheader("cache-control",""),r.getheaders()
            assert 'data-game="'+slug+'"' in s
            if path=="/":
                assert appid in s and 'VideoGame' in s and 'href="'+extra+'"' in s
            if host==sf and path in ("/privacy","/terms"):
                assert "iOS 2.2" in s and "support@kadirkasim.com" in s
            if path=="/delete-account" and lang=="tr": assert "Profil › Hesabım › Hesabı sil" in s
    assert b'<html lang="tr"' in get(host,"/",headers={"Accept-Language":"tr-TR"})[1]
    assert b'<html lang="tr"' in get(host,"/",headers={"Cookie":"session=test; locale=tr"})[1]
    default_lang = "tr" if host == wd else "en"
    assert f'<html lang="{default_lang}"'.encode() in get(host,"/")[1]
    if host == wd:
        assert b'<html lang="en"' in get(host,"/",headers={"Cookie":"locale=en","Accept-Language":"tr-TR"})[1]
    assert origin.encode() in get(host,"/robots.txt")[1] and b"Disallow: /" in get(host,"/robots.txt")[1]
    links = {n.text.rstrip("/") for n in ET.fromstring(get(host,"/sitemap.xml")[1]).findall("{*}url/{*}loc")}
    assert links=={(origin+p).rstrip("/") for p in paths},links
    assert get(host,"/opengraph-image")[1].startswith(b"\x89PNG")
    assert get(host,"/media/"+slug+"/icon.png")[1].startswith(b"\x89PNG")
    assert get(host,"/app-ads.txt")[1]
    r,_=get(host,"/api/locale",headers={"Origin":origin},post='{"locale":"tr"}')
    cookie=r.getheader("set-cookie","").lower()
    assert "locale=tr;" in cookie and "domain=" not in cookie and "httponly" in cookie,cookie
    get(host,"/api/locale",403,headers={"Origin":"https://other.invalid"},post='{"locale":"tr"}')
    get(host,"/api/locale",400,post='{"locale":"fr"}')
    for path in ["/v1/features","/health","/v2/auth/refresh","/admin","/api/words/list","/i/sample","/v1/apple/notifications","/assets/email/wodue-logo-v1.png","/media/"+other+"/icon.png","/apps/kanvra","/games/solitaire-friends","/api/locale","/readyz","/terms" if host==wd else "/delete-account"]:
        get(host,path,418 if args.gateway else 404)
    get(host,"/privacy",418 if args.gateway else 404,post="{}")
    get(host, "/v1/ads/levelplay/callback",418 if args.gateway else 404,post="{}")
    get(host,"/support",method="HEAD")
    stage=host.replace(".kadirkasim","-staging.kadirkasim")
    assert origin.encode() in get(stage,"/")[1]
    assert b'Disallow: /' in get(stage,"/robots.txt")[1]

for path in ["privacy","terms"]:
    for lang in ["tr","en"]:
        b=get(hq,"/games/solitaire-friends/"+path+"?lang="+lang)[1]
        assert b"iOS 2.2" in b and b"support@kadirkasim.com" in b
assert b"2.2" in get(hq,"/games/solitaire-friends")[1]
assert b'noindex' in get(hq,"/")[1]
for url in ["media%2Fsolitaire-friends%2Fplay.jpg","brand%2Ffavicon-light.png","media%2Fkanvra%2Ficon.png"]:
    response,data=get(hq,"/_next/image?url=%2F"+url+"&w=640&q=75")
    assert response.getheader("content-type").startswith("image/") and len(data)>0
for host in ["wodue-api."+hq,"solitaire-api-staging."+hq,"unknown.invalid","wodue-admin."+hq]:
    get(host,"/",404,headers={"X-Forwarded-Host":wd})
assert b'data-game="wodue"' in get(wd,"/",headers={"X-Forwarded-Host":sf})[1]
print("Gateway" if args.gateway else "Next",len(cases),"passed")
