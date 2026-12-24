#!/usr/bin/env python3
"""Build the DataWave website: render src/ into site/.

Usage:
    python3 build.py                   build, then check every internal link
    python3 build.py --serve           build, then preview on http://localhost:8000
    python3 build.py --home console    build with another home page than home-page.txt names

home-page.txt names the live home page. Each file in src/home/ is one, with a
matching stylesheet in static/assets/css/designs/ that restyles the other pages
too. All of them are also built under /preview/, hidden from search engines.

src/layout.html wraps every page. A page starts with front matter: title and
description, for a home page also font, color and script. {{email}}, {{mailto}}
and {{mailto_gtm}} come from the settings below, any other {{name}} from the file
with that name in src/parts/. static/ is copied as is. site/ is generated.
"""

import html
import http.server
import re
import shutil
import sys
from datetime import date
from functools import partial
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import quote, urlsplit

SITE_URL = "https://data-wave.tech"
BRAND = "DataWave"
EMAIL = "hello@data-wave.tech"
DEMO_SUBJECT = "DataWave demo"
DEMO_BODY = "Company:\nWhich customers do you want to understand better?\nWhere does their data live today?\n"
GTM_SUBJECT = "Agentic outbound"
GTM_BODY = "Company:\nWho do you want to sell to?\nHow do you reach them today?\n"

ROOT = Path(__file__).resolve().parent
SRC, STATIC, OUT = ROOT / "src", ROOT / "static", ROOT / "site"
HOME_FILE = ROOT / "home-page.txt"
UNLISTED = ("404", "preview")  # built, but kept out of the sitemap and search engines
FRONT_MATTER = re.compile(r"\A<!--\n(.*?)\n-->\n", re.S)
PLACEHOLDER = re.compile(r"{{(\w+)}}")


def parse_page(path):
    text = path.read_text(encoding="utf-8")
    match = FRONT_MATTER.match(text)
    if not match:
        sys.exit(f"{path}: missing front matter")
    meta = dict(line.split(": ", 1) for line in match.group(1).splitlines())
    for key in ("title", "description"):
        if key not in meta:
            sys.exit(f"{path}: front matter needs '{key}'")
    return meta, text[match.end():]


def fill(text, values, where):
    def value(match):
        if match.group(1) not in values:
            sys.exit(f"{where}: unknown placeholder {match.group(0)}")
        return values[match.group(1)]
    return PLACEHOLDER.sub(value, text)


def mailto(subject, body):
    return html.escape(f"mailto:{EMAIL}?subject={quote(subject)}&body={quote(body)}")


def choose_home(homes):
    """The design named in home-page.txt, or after --home on the command line."""
    if "--home" in sys.argv:
        name = (sys.argv + [""])[sys.argv.index("--home") + 1]
    else:
        lines = [line.strip() for line in HOME_FILE.read_text(encoding="utf-8").splitlines()]
        names = [line for line in lines if line and not line.startswith("#")]
        if len(names) != 1:
            sys.exit(f"{HOME_FILE.name}: keep exactly one line without '#', found {len(names)}")
        name = names[0]
    name = name.lower()
    if name not in homes:
        sys.exit(f"{HOME_FILE.name}: no design called '{name}'. Choose one of: {', '.join(sorted(homes))}")
    return name


def build():
    if OUT.exists():
        shutil.rmtree(OUT)
    shutil.copytree(STATIC, OUT)
    layout = (SRC / "layout.html").read_text(encoding="utf-8")
    shared = {
        "email": EMAIL,
        "mailto": mailto(DEMO_SUBJECT, DEMO_BODY),
        "mailto_gtm": mailto(GTM_SUBJECT, GTM_BODY),
        "year": str(date.today().year),
        "site_url": SITE_URL,
    }
    for part in (SRC / "parts").glob("*.html"):
        shared[part.stem.replace("-", "_")] = part.read_text(encoding="utf-8").strip()
    homes = {path.stem: path for path in (SRC / "home").glob("*.html")}
    live = choose_home(homes)
    public = ["/"]

    def render(source, path, target, design, listed=True):
        """Write one page. `design` names the home page whose look it takes."""
        meta, body = parse_page(source)
        look = parse_page(homes[design])[0]
        styles = [f"designs/{name}.css" for name in ("technical", design) if design != "chart"]
        script = f'<script src="/assets/js/home/{design}.js" defer></script>' if meta.get("script") else ""
        values = shared | {
            "title": html.escape(meta["title"] if source.parent.name == "home" else f"{meta['title']} | {BRAND}"),
            "description": html.escape(meta["description"]),
            "address": f'<link rel="canonical" href="{SITE_URL}{path}">\n  <meta property="og:url" content="{SITE_URL}{path}">'
                       if listed else '<meta name="robots" content="noindex">',
            "design": design,
            "font": look["font"],
            "theme_color": look["color"],
            "styles": "".join(f'\n  <link rel="stylesheet" href="/assets/css/{name}">' for name in styles),
            "scripts": script,
            "content": fill(body.strip(), shared, source.name),
        }
        page = fill(layout, values, "layout.html")
        page = page.replace(f'<a href="{path}">', f'<a href="{path}" aria-current="page">')
        target.parent.mkdir(parents=True, exist_ok=True)
        target.write_text(page, encoding="utf-8")

    render(homes[live], "/", OUT / "index.html", live)
    for name, source in homes.items():
        render(source, f"/preview/{name}/", OUT / "preview" / name / "index.html", name, listed=False)
    for source in sorted((SRC / "pages").glob("*.html")):
        name = source.stem
        listed = name not in UNLISTED
        target = OUT / "404.html" if name == "404" else OUT / name / "index.html"
        render(source, f"/{name}/", target, live, listed)
        if listed:
            public.append(f"/{name}/")
    urls = "\n".join(f"  <url><loc>{SITE_URL}{p}</loc></url>" for p in public)
    (OUT / "sitemap.xml").write_text(
        '<?xml version="1.0" encoding="UTF-8"?>\n'
        f'<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n{urls}\n</urlset>\n', encoding="utf-8")
    (OUT / "robots.txt").write_text(f"User-agent: *\nAllow: /\n\nSitemap: {SITE_URL}/sitemap.xml\n", encoding="utf-8")
    errors = check_links()
    if errors:
        sys.exit("\n".join(errors))
    print(f"Built {len(public)} pages with the '{live}' home page, plus {len(homes)} previews. Links OK")


class Links(HTMLParser):
    def __init__(self):
        super().__init__()
        self.links, self.ids = [], set()

    def handle_starttag(self, tag, attrs):
        for name, value in attrs:
            if name == "id":
                self.ids.add(value)
            elif name in ("href", "src") and value:
                self.links.append(value)


def check_links():
    """Every internal link must point to a file, and every #anchor to an id."""
    pages = {}
    for file in OUT.rglob("*.html"):
        pages[file] = Links()
        pages[file].feed(file.read_text(encoding="utf-8"))
    errors = []
    for file, found in pages.items():
        for link in found.links:
            parts = urlsplit(link)
            if parts.scheme:
                continue
            target = OUT / parts.path.lstrip("/") if parts.path else file
            if parts.path.endswith("/"):
                target /= "index.html"
            if not target.is_file():
                errors.append(f"{file.relative_to(OUT)}: broken link {link}")
            elif parts.fragment and parts.fragment not in pages[target].ids:
                errors.append(f"{file.relative_to(OUT)}: missing anchor {link}")
    return errors


def serve(port=8000):
    handler = partial(http.server.SimpleHTTPRequestHandler, directory=str(OUT))
    with http.server.ThreadingHTTPServer(("127.0.0.1", port), handler) as server:
        print(f"Serving on http://localhost:{port}/ (Ctrl+C to stop)")
        server.serve_forever()


if __name__ == "__main__":
    build()
    if "--serve" in sys.argv:
        serve()
