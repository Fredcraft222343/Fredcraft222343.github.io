"""Erzeugt index.html und den Browser-Bundle aus den thematischen Quelldateien."""
from pathlib import Path
import json,re,hashlib
BASE=Path(__file__).resolve().parent
def read(name):return (BASE/name).read_text(encoding="utf-8")
def write(name,text):(BASE/name).write_text(text,encoding="utf-8")
plan=json.loads(read("gemeinsam/programm/bauliste.json"))
html=read("gemeinsam/programm/index.vorlage.html")
for i,name in enumerate(plan["wissen"]):
 marker=f"<!-- WISSEN_{i} -->"
 assert html.count(marker)==1, marker
 html=html.replace(marker,read(name).rstrip())
html=re.sub(r"<!-- MODUL ([a-z0-9/.-]+) -->",lambda m:read(m[1]).rstrip(),html)
chunks=[f"\n/* Quelle: {name} */\n"+read(name).rstrip()+"\n" for name in plan["programm"]]
js="/* Erzeugt mit bauen.py. Quelldateien stehen in bauliste.json. */\nconst INLINE={stars:SKY_STAR_DATA,cons:SKY_CONSTELLATION_DATA,tex:SKY_IMAGES.tex,tex2:SKY_IMAGES.tex2};\n{\n"+"".join(chunks)+"\n}\n"
write("gemeinsam/programm/app.js",js)
def versionen(text):
 # Jede lokale Datei bekommt ?v=<Prüfsumme ihres Inhalts>: Nach einer Änderung lädt der Browser sie neu,
 # sonst bleibt sie im Zwischenspeicher. Unveränderte Dateien behalten ihre Nummer.
 def ersetze(m):
  pfad=BASE/m[1].lstrip("./")
  if not pfad.is_file():return m[0]
  return f'"{m[1]}?v={hashlib.sha1(pfad.read_bytes()).hexdigest()[:8]}"'
 return re.sub(r'"(\./[^"?]+)\?v=[^"]*"',ersetze,text)
write("index.html",versionen(html))

# Quellen und Mediencredits zentral aus den thematischen Quelldateien bündeln.
from quellen_bauen import generate as generate_quellen
generate_quellen()
