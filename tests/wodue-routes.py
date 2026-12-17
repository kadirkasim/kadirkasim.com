"""Exercise the C5-D preview and its local Next process. Never follow redirects."""
from http.client import HTTPConnection
from sys import argv

IP = "127.0.0.1"
PORT = int(argv[1]) if len(argv) > 1 else 15366
WEB = "wodue.kadirkasim.com"
MAIN = "kadirkasim.com"


def check(host, path, status, method="GET", preview=False):
    connection = HTTPConnection(IP, PORT if preview else PORT + 1, timeout=8)
    try:
        connection.request(method, path, headers={"Host": host})
        response = connection.getresponse()
        body = response.read()
        assert response.status == status, (host, path, method, response.status)
        if status == 404:
            assert not response.getheader("Location"), (host, path, method)
            assert not body and "html" not in response.getheader("Content-Type", ""), (
                host, path, method, len(body)
            )
        return response, body
    finally:
        connection.close()


protected = [
    "/health", "/v1/features", "/v1/me", "/v1/matches", "/v1/auth/login",
    "/v1/apple/notifications", "/v1/google/notifications", "/v1/purchases",
    "/v1/ads/levelplay/callback", "/v1/ads/levelplay/callback/android",
    "/v2/auth/refresh", "/api/words/list", "/assets/email/wodue-logo-v1.png",
    "/api/word-suggestions", "/api/word-suggestions/test", "/admin", "/i/sample", "/unknown", "/terms", "/api/other",
]
methods = ["GET", "HEAD", "POST"]
for path in protected:
    for verb in methods:
        check(WEB, path, 404, verb)
        check(f"{IP}:{PORT}", path, 404, verb, preview=True)
print(len(protected) * len(methods) * 2, "empty 404 responses, no redirect or HTML")

for path in ["/", "/dictionary", "/support", "/privacy", "/delete-account", "/robots.txt",
             "/sitemap.xml", "/opengraph-image", "/app-ads.txt", "/media/wodue/icon.png"]:
    for verb in ["GET", "HEAD"]:
        response, body = check(WEB, path, 200, verb)
        assert "noindex" in response.getheader("X-Robots-Tag", "")
        if verb == "GET" and path in ("/", "/dictionary", "/support", "/privacy", "/delete-account"):
            assert b'<html lang="tr"' in body, path
    check(WEB, path, 404, "POST")
print("10 allowed paths, GET/HEAD only, noindex")

for lang in ["tr", "en"]:
    query = f"?lang={lang}&keep=1"
    for path in ["/", "/wodue", "/wodue/support", "/wodue/delete-account", "/wodue/privacy",
                 "/apps/kanvra", "/apps/kanvra/support", "/apps/kanvra/privacy",
                 "/games/solitaire-friends", "/games/solitaire-friends/support",
                 "/games/solitaire-friends/privacy", "/games/solitaire-friends/terms"]:
        _, body = check(MAIN, path + query, 200)
        assert f'<html lang="{lang}"'.encode() in body, (lang, path)
        assert b'data-game="wodue"' not in body
    for path in ["/wodue", "/wodue/privacy", "/wodue/support"]:
        response, _ = check(MAIN, "/games" + path + query, 308)
        assert response.getheader("Location") == path + query
print("Main site, Kanvra, legacy game pages and redirects OK in both languages")

# The app links directly to the legacy policy. Check the actual server HTML on both hosts.
for lang in ("tr", "en"):
    for page in ("support", "privacy", "delete-account"):
        for host, prefix in [(MAIN, "/wodue"), (WEB, "")]:
            _, data = check(host, f"{prefix}/{page}?lang={lang}", 200)
            html = data.decode().split("<script>self.__next_f")[0]
            for term in ("Profil › Hesabım › Hesabı sil", "Ayarlar", "Hesabımı sil",
                         "mailto:support@kadirkasim.com"):
                assert term in html, (host, page, lang, term)
            assert "beta" not in html.lower() and "sandbox" not in html.lower()
            if page == "privacy":
                for term in ("2026-12-16", "Unity IAP", "UMP", "IDFA", "QR"):
                    assert term in html, (host, page, lang, term)
                assert ("90 gün" if lang == "tr" else "90 days") not in html
            if page != "support":
                assert ("24 ay" if lang == "tr" else "24 months") in html
                assert ("30 gün" if lang == "tr" else "30 days") in html
            if page != "delete-account":
                assert ("Kelime Defteri" if lang == "tr" else "Word Notebook") in html
print("12 WoDue document checks passed on product and legacy hosts")
