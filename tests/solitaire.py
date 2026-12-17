"""Extra C5-C checks. Pass the local Next port with both products enabled."""
import http.client
from html.parser import HTMLParser
from pathlib import Path
import re
import sys

PORT = int(sys.argv[1])
DOMAIN = "solitaire.kadirkasim.com"
ROOT = "kadirkasim.com"
CONTENT = Path(__file__).resolve().parents[1] / "content"


def read(host, path, status=200):
    conn = http.client.HTTPConnection("127.0.0.1", PORT, timeout=15)
    conn.request("GET", path, headers={"Host": host})
    result = conn.getresponse()
    data = result.read()
    conn.close()
    assert result.status == status, (host, path, result.status)
    if status == 200:
        assert data and "noindex" in result.getheader("X-Robots-Tag", "")
    return data


class Document(HTMLParser):
    def __init__(self, data):
        super().__init__()
        self.text = []
        self.links = set()
        self.images = set()
        self.canonical = None
        self.skip = False
        self.feed(data.decode())

    def handle_starttag(self, tag, attrs):
        values = dict(attrs)
        if tag in ("script", "style"):
            self.skip = True
        if tag == "img":
            self.images.add(values["src"])
        if tag == "a":
            self.links.add(values["href"])
        if tag == "link" and values.get("rel") == "canonical":
            self.canonical = values["href"]

    def handle_endtag(self, tag):
        if tag in ("script", "style"):
            self.skip = False

    def handle_data(self, data):
        if not self.skip:
            self.text.append(data)


images = set()
store = "https://apps.apple.com/app/id6754052336"
for lang in ["tr", "en"]:
    for route in ["/", "/support"]:
        data = read(DOMAIN, route + "?lang=" + lang)
        doc = Document(data)
        assert b"Solitaire Friends 2026" not in data and b"iOS 2.2" not in data
        assert b"3.0" in data and b"solitaire-friends-2026" not in data
        assert store in doc.links and "mailto:support@kadirkasim.com" in doc.links
        assert {"/privacy", "/support", "/terms", "/#how-to-play"} <= doc.links
        assert not re.search("yakında|coming soon", "".join(doc.text), re.I)
        assert not any("play.google.com" in link for link in doc.links)
        assert "Google Play" in "".join(doc.text)
        if route == "/":
            home = "".join(doc.text)
            assert {"/#game-guide", "/#faq", "/#contact"} <= doc.links
            assert data.count(b'class="sf-podium"') == 2
            assert len([src for src in doc.images if "avatar-" in src]) == 6
            assert not re.search(r"2[.,]?000|[+]3|[+]1", home)
            daily, weekly = (("Tek deneme hakkın var", "Her pazartesi yeni bir başlangıç")
                             if lang == "tr" else ("You get one try", "A fresh start every Monday"))
            assert daily in home and weekly in home
            fourth, fifth = (("Ek yuvayla yer aç", "Puanları karşılaştır") if lang == "tr"
                             else ("Make room with the extra slot", "Compare your scores"))
            assert ("telefonunun kamerasıyla" if lang == "tr" else "your phone’s camera") in home
            assert home.index(fourth) < home.index(fifth)
            assert ("Rekabetçi yanını" if lang == "tr" else "Discover your") in home
            assert ("100 puan" if lang == "tr" else "100 points") in home
            for section in ["game-guide", "faq", "contact"]:
                assert data.count(f'id="{section}"'.encode()) == 1
        assert b"posthog" not in data.lower()
        images.update(doc.images)
    # The portfolio uses ProductPages.SupportPage and the shared product record.
    prefix = "/games/solitaire-friends"
    portfolio = Document(read(ROOT, prefix + "/support?lang=" + lang))
    assert {"mailto:support@kadirkasim.com", prefix + "/privacy", prefix + "/terms"} <= portfolio.links
    assert "Unity LevelPlay (ironSource)" in "".join(portfolio.text)
    support = Document(read(DOMAIN, "/support?lang=" + lang))
    support_text = "".join(support.text)
    assert support.canonical == "https://" + DOMAIN + "/support"
    assert "iOS 3.0" in support_text
    for name, page, count in [("v3/support", support_text, 8), ("help", home, 9)]:
        source = (CONTENT / f"solitaire-friends/{name}.{lang}.md").read_text()
        lead, *groups = source.strip().split("\n\n## ")
        assert len(groups) == count
        if name == "v3/support":
            assert lead.split("\n\n")[1] in page
        for group in groups:
            for line in group.split("\n\n"):
                assert line in page and line not in "".join(portfolio.text), (lang, line)
    for host, prefix in [(DOMAIN, ""), (ROOT, "/games/solitaire-friends")]:
        for route in ["terms", "privacy"]:
            path = prefix + "/" + route
            doc = Document(read(host, path + "?lang=" + lang))
            assert doc.canonical == "https://" + host + path
            text = "".join(doc.text)
            folder = "v3" if host == DOMAIN else "legal"
            assert ("iOS 3.0" in text) == (host == DOMAIN)
            assert ("iOS 2.2" in text) == (host == ROOT)
            source = (CONTENT / f"solitaire-friends/{folder}/{route}.{lang}.md").read_text()
            if host == DOMAIN:
                assert store in doc.links
                count = 12 if route == "privacy" else 8
                assert len([x for x in doc.links if x.startswith("#section-")]) == count
                assert "<publication date>" not in text and "<yayın tarihi>" not in text
            for paragraph in source.strip().splitlines():
                line = re.sub(r"^(?:#+|-) ", "", paragraph)
                line = re.sub(r"\[([^\]]+)\]\([^)]+\)", r"\1", line)
                assert line in text, (host, path, lang, line[:48])
            for url in re.findall(r"\]\(([^)]+)\)", source):
                assert url.replace("https://" + DOMAIN, prefix) in doc.links, url
for src in images:
    assert src.startswith("/_next/static/media/"), src
    assert len(read(DOMAIN, src)) > 500
for path in ["/i/demo", "/health", "/healthz", "/readyz", "/v1/admin", "/v2/unknown", "/unknown", "/media/solitaire-friends/play.jpg"]:
    read(DOMAIN, path, 404)
for host in [ROOT, "wodue.kadirkasim.com"]:
    assert b"sf-header" not in read(host, "/")
for suffix in ["", "/privacy", "/support", "/terms"]:
    read(ROOT, "/games/solitaire-friends" + suffix)
print("C5-C OK: product, portfolio, 8 legal variants, exclusions,", len(images), "static images")
