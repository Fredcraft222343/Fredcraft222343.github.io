"""Automatischer Website-Test (vor jedem Hochladen ausführen):  python pruefen.py

Startet einen lokalen Server, öffnet die Seite in Chrome ohne Bildschirm und prüft:
  - der Startbildschirm (Qualitätswahl) lädt nach „Starten“ alle Skripte
  - index.html und app.js laden ohne Skriptfehler, app.js ist aktuell (bauen.py ausgeführt)
  - jede Quasar-Objektansicht öffnet und zeichnet (3D-Modell, Bausteine aus, Linsenbild)
  - beide Simulationsvarianten (live und vorgerechnet) öffnen im Rahmen ohne Skriptfehler
Bilder der Objektansichten landen in pruefung/ (nicht hochladen).
Voraussetzung einmalig:  pip install playwright  und  python -m playwright install chromium
"""
import functools, http.server, json, pathlib, re, sys, threading

BASE = pathlib.Path(__file__).resolve().parent
OUT = BASE / "pruefung"


def server():
    handler = functools.partial(http.server.SimpleHTTPRequestHandler, directory=str(BASE))
    handler.log_message = lambda *a: None
    srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), handler)
    srv.handle_error = lambda *a: None  # abgebrochene Videoübertragung beim Schließen ist kein Fehler
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    return srv


def app_ist_aktuell():
    """app.js muss genau aus den Quelldateien der bauliste.json bestehen."""
    plan = json.loads((BASE / "gemeinsam/programm/bauliste.json").read_text(encoding="utf-8"))
    app = (BASE / "gemeinsam/programm/app.js").read_text(encoding="utf-8").replace("\r\n", "\n")
    fehlt = [n for n in plan["programm"] if (BASE / n).read_text(encoding="utf-8").replace("\r\n", "\n").rstrip() not in app]
    return fehlt


def main():
    from playwright.sync_api import sync_playwright
    fehler = []
    fehlt = app_ist_aktuell()
    if fehlt:
        fehler.append("app.js ist veraltet, zuerst  python bauen.py  ausführen. Geändert: " + ", ".join(fehlt))
    OUT.mkdir(exist_ok=True)
    srv = server()
    url = f"http://127.0.0.1:{srv.server_address[1]}/"
    # Nur für den Test: interne Funktionen von außen erreichbar machen (app.js steht in einem Block).
    app = (BASE / "gemeinsam/programm/app.js").read_text(encoding="utf-8")
    i = app.rstrip().rfind("}")
    app_test = app[:i] + "window.__test={bh3Open,bh3Close,OBJ,openQsim,closeQsim};\n" + app[i:]
    with sync_playwright() as p:
        b = p.chromium.launch()
        # Einstieg: läuft beim ersten Besuch nach dem Startbildschirm und lässt sich mit Esc überspringen
        ctx0 = b.new_context(viewport={"width": 1280, "height": 760})
        p0 = ctx0.new_page()
        p0.on("pageerror", lambda e: fehler.append(f"Skriptfehler (Einstieg): {e}"))
        p0.goto(url)
        p0.check("input[name=gateQuality][value=mittel]")
        p0.click("#gateGo")
        p0.wait_for_function("() => !document.getElementById('startGate')", timeout=60000)
        if not p0.evaluate("() => document.body.classList.contains('intro')"):
            fehler.append("Einstieg: startet beim ersten Besuch nicht")
        p0.wait_for_timeout(1500)
        p0.keyboard.press("Escape")
        p0.wait_for_timeout(900)
        if p0.evaluate("() => !document.getElementById('journey').hidden || document.body.classList.contains('intro')"):
            fehler.append("Einstieg: lässt sich mit Esc nicht überspringen")
        ctx0.close()
        pg = b.new_page(viewport={"width": 1280, "height": 760})
        # Für die übrigen Prüfungen gilt der Einstieg als gesehen
        pg.add_init_script("try{localStorage.setItem('sky-intro','1')}catch(e){}")
        pg.on("pageerror", lambda e: fehler.append(f"Skriptfehler: {e}"))
        pg.on("console", lambda m: m.type == "error" and "favicon" not in m.text and fehler.append(f"Konsole: {m.text}"))
        pg.route(re.compile(r".*/app\.js(\?.*)?$"), lambda r: r.fulfill(body=app_test, content_type="application/javascript"))
        pg.goto(url)
        # Startbildschirm: Qualitätsstufe wählen, erst dann lädt die Seite Kataloge und Programm
        pg.check("input[name=gateQuality][value=hoch]")
        pg.click("#gateGo")
        pg.wait_for_function("() => !document.getElementById('startGate')", timeout=60000)
        pg.wait_for_timeout(2500)
        namen = pg.evaluate("__test.OBJ.filter(o=>o.t==='qso').map(o=>o.name)")
        for n in namen:
            pg.evaluate("n=>__test.bh3Open(__test.OBJ.find(o=>o.t==='qso'&&o.name===n))", n)
            pg.wait_for_timeout(600)
            datei = OUT / (re.sub(r"[^A-Za-z0-9]+", "_", n) + ".png")
            pg.screenshot(path=str(datei))
            for k in ["scheibe", "torus", "jet"]:
                pg.click(f'[data-q="{k}"]')
            pg.wait_for_timeout(150)
            if pg.is_visible("#qLens"):
                pg.click("#qLens")
                pg.wait_for_timeout(400)
                pg.screenshot(path=str(OUT / (datei.stem + "_linse.png")))
            pg.evaluate("__test.bh3Close()")
        for video in (False, True):
            pg.evaluate("v=>__test.openQsim(v)", video)
            pg.wait_for_timeout(4000)
            fr = pg.frame_locator("#qsimFrame")
            if not fr.locator("body").count():
                fehler.append("Simulation " + ("vorgerechnet" if video else "live") + ": Rahmen leer")
            pg.evaluate("__test.closeQsim()")
        b.close()
    srv.shutdown()
    print(f"{len(namen)} Quasar-Ansichten geprüft, Bilder in {OUT.name}/")
    if fehler:
        print("FEHLER:")
        for f in dict.fromkeys(fehler):
            print(" -", f)
        sys.exit(1)
    print("Alles in Ordnung.")


if __name__ == "__main__":
    main()
