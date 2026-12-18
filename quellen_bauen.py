"""Erzeugt die zentrale, statische Quellenseite. Keine Laufzeit-Abfragen."""
import csv
import html
from html.parser import HTMLParser
import re
from pathlib import Path
from urllib.parse import urlsplit

BASE = Path(__file__).resolve().parent
def read(path):
    return (BASE / path).read_text(encoding="utf-8")

def esc(text):
    return html.escape(text, quote=True)

def link(url, label):
    if urlsplit(url).scheme != "https" or not urlsplit(url).netloc:
        raise ValueError(f"Unerwartete Quelle: {url}")
    return f'<a href="{esc(url)}">{esc(label)}</a>'

TOKEN = re.compile(r'\[([^\]\n]+)\]\((https://[^\s]+?)\)(?=$|[\s.,;):])|\*\*(.+?)\*\*|`([^`]+)`')
def inline(text):
    out, at = [], 0
    for hit in TOKEN.finditer(text):
        out.append(esc(text[at:hit.start()]))
        if hit[1]:
            out.append(link(hit[2],hit[1]))
        elif hit[3]:
            out.append(f"<strong>{esc(hit[3])}</strong>")
        else:
            out.append(f"<code>{esc(hit[4])}</code>")
        at = hit.end()
    out.append(esc(text[at:]))
    return "".join(out)

def markdown(text):
    result, items = [], []
    def flush():
        if items:
            result.append("<ul>"+"".join(f"<li>{i}</li>" for i in items)+"</ul>")
            items.clear()
    for line in text.splitlines():
        if line.startswith("- "):
            items.append(inline(line[2:]))
            continue
        flush()
        if line.startswith("# "):  # Abschnittstitel kommt aus dem Inhaltsverzeichnis.
            continue
        if line.startswith("### "):
            result.append(f"<h3>{inline(line[4:])}</h3>")
        elif line.strip():
            result.append(f"<p>{inline(line)}</p>")
    flush()
    return "\n".join(result)

def listed(rows):
    return "<ul>"+"".join(f"<li>{item}</li>" for item in rows)+"</ul>"

PAIR = re.compile(r'"([^"\n]+)"\s*,\s*"(https://[^"\s]+)"')
def js_links(path):
    return list(dict.fromkeys(PAIR.findall(read(path))))

class Links(HTMLParser):
    def __init__(self):
        super().__init__()
        self.url = None
        self.label = []
        self.rows = []
    def handle_starttag(self, tag, attrs):
        if tag == "a":
            value = dict(attrs).get("href") or ""
            self.url = value if value.startswith("https://") else None
            self.label = []
    def handle_data(self, data):
        if self.url:
            self.label.append(data)
    def handle_endtag(self, tag):
        if tag == "a" and self.url:
            self.rows.append((" ".join("".join(self.label).split()) or self.url,self.url))
            self.url = None

def knowledge_rows():
    parsed = Links()
    for path in sorted((BASE / "sternkarte/fakten").glob("*.html")):
        parsed.feed(path.read_text(encoding="utf-8"))
    return listed(link(u,n) for n,u in dict.fromkeys(parsed.rows))

def object_rows(section):
    rows = csv.reader(read(f"{section}/fakten/objekt-quellen.csv").splitlines())
    next(rows)
    return listed(f"<strong>{esc(name)}</strong>: "
                  + (link(direct,"Publikation oder Missionsquelle") if direct else "Direkter Beleg noch offen")
                  + " · " + link(query,"SIMBAD-Prüfpfad") for name,direct,query in rows)

def generate():
    data = [
        ("sonnensystem","Sternkarte und Sonnensystem",markdown(read("sternkarte/fakten/QUELLEN.md"))
         + "<h3>Direkte Links aus den Planeten-Steckbriefen</h3>"
         + listed(link(u,n) for n,u in js_links("sternkarte/fakten/planeten-steckbriefe.js"))),
        ("ereignisse","Historische Himmelsereignisse",
         "<p>Einzelne Einträge haben bisher nur eine Sekundärquelle. Solche Einträge sind als „Einzelprüfung offen“ markiert.</p>"
         + listed(link(u,n)+(" · Einzelprüfung offen (Wikipedia)" if "wikipedia.org" in u else "")
                  for n,u in re.findall(r'title:"([^"]+)",text:"[^"]*",src:"(https://[^"]+)"',read("sternkarte/fakten/ereignisse.js")))),
        ("quasare","Quasare und Astrokarte",markdown(read("quasare/fakten/QUELLEN.md"))
         + "<h3>Einzelobjekte und Prüfpfade</h3>" + object_rows("quasare")),
        ("schwarze-loecher","Schwarze Löcher",markdown(read("schwarze-loecher/fakten/QUELLEN.md"))
         + "<h3>Einzelobjekte und Prüfpfade</h3>" + object_rows("schwarze-loecher")),
        ("modelle","Lernmodule, Modelle und Simulationen",markdown(read("gemeinsam/fakten/modelle-quellen.md"))
         + "<h3>Erdgeschichte: Quellen der Zeitleiste</h3>"
         + listed(link(u,n) for n,u in js_links("sternkarte/programm/erdgeschichte.js"))
         + "<h3>Quellen aus den Lernkarten</h3>" + knowledge_rows()
         + "<h3>Satelliten: Missionsquellen</h3>"
         + listed(link(u,n) for n,u in re.findall(r'\[\d+,"([^"]+)","[^"]+","[^"]+","(https://[^"]+)"', read("sternkarte/programm/3d-modelle.js")))),
        ("medien","Bilder, Musik und Software",markdown(read("gemeinsam/fakten/medien-quellen.md"))
         + "<h3>Musik: Aufnahmen und Lizenzen</h3>" + markdown(read("gemeinsam/design/audio/HERKUNFT.md"))),
        ("offen","Noch nicht vollständig belegt",markdown(read("gemeinsam/fakten/offene-belege.md"))),
    ]
    nav = listed(f'<a href="#{key}">{esc(name)}</a>' for key,name,_ in data)
    sections = "\n".join(f'<section id="{key}"><h2>{esc(name)}</h2>{body}<p class="top"><a href="#inhalt">Zur Übersicht ↑</a></p></section>' for key,name,body in data)
    page = f"""<!doctype html>
<html lang="de">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Quellen &amp; Lizenzen | Sternkarte</title>
<style>
:root{{color-scheme:dark;--bg:#060a15;--card:#111b30;--text:#edf3ff;--muted:#b8c5dc;--link:#9ae5ff}}
*{{box-sizing:border-box}} body{{margin:0;background:var(--bg);color:var(--text);font:1rem/1.65 system-ui,sans-serif}}
main{{margin:auto;max-width:57rem;padding:clamp(1rem,4vw,2.4rem)}} h1,h2,h3{{line-height:1.2}}
h1{{font-size:clamp(2rem,7vw,3.8rem);margin:.55em 0 .25em}} h2{{margin:0 0 .8em}}
a{{color:var(--link);text-underline-offset:.2em;overflow-wrap:anywhere}} a:focus-visible{{outline:2px solid #ffc861;outline-offset:3px}}
section,nav{{background:var(--card);border:1px solid #30415f;border-radius:1rem;margin:1.3rem 0;padding:clamp(1rem,4vw,1.65rem)}}
nav ul{{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,14rem),1fr));gap:.3rem 1rem}}
li+li{{margin-top:.25em}} nav li+li{{margin-top:0}} .lead,.top{{color:var(--muted)}} code{{overflow-wrap:anywhere}}
</style></head>
<body><main id="oben"><header><a href="./index.html">‹ Zur Sternkarte</a>
<h1>Quellen &amp; Lizenzen</h1>
<p class="lead">Hier stehen die Quellen für Daten, Rechenmodelle und Medien der Sternkarte. Kataloge belegen ihren Datenbestand, nicht automatisch jede Zusatzangabe. Offene Einzelbelege stehen ausdrücklich dabei.</p></header>
<nav id="inhalt" aria-label="Inhaltsverzeichnis"><h2>Inhalt</h2>{nav}</nav>
{sections}</main></body></html>
"""
    (BASE / "quellen.html").write_text(page, encoding="utf-8")
if __name__ == "__main__":
    generate()
