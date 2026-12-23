from html.parser import HTMLParser
from pathlib import Path
import sys

PREVIEW = Path(__file__).resolve().parents[1]
HTML_FILE = PREVIEW / "index.html"

EXPECTED_STYLES = [
    "assets/mylo-01-foundation.css",
    "assets/mylo-02-app-shell.css",
    "assets/mylo-03-features.css",
    "assets/mylo-04-refinements.css",
]
EXPECTED_MODULES = [
    "assets/mylo-core.js",
    "assets/mylo-storage.js",
    "assets/mylo-interface.js",
    "assets/mylo-chat.js",
    "assets/mylo-navigation.js",
    "assets/mylo-audit.js",
]

class MyloHTMLAudit(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.ids = set()
        self.duplicates = []
        self.panels = set()
        self.views = set()
        self.stylesheets = []
        self.scripts = []
        self.inline_styles = 0
        self.inline_scripts = 0
        self.in_main_nav = False

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if tag == "nav" and attrs.get("aria-label") == "Navegação principal":
            self.in_main_nav = True
        element_id = attrs.get("id")
        if element_id:
            if element_id in self.ids:
                self.duplicates.append(element_id)
            self.ids.add(element_id)
        if attrs.get("data-panel"):
            self.panels.add(attrs["data-panel"])
        if self.in_main_nav and attrs.get("data-view"):
            self.views.add(attrs["data-view"])
        if tag == "style":
            self.inline_styles += 1
        if tag == "script":
            src = attrs.get("src")
            if src:
                self.scripts.append(src)
            else:
                self.inline_scripts += 1
        if tag == "link" and "stylesheet" in attrs.get("rel", "").split():
            self.stylesheets.append(attrs.get("href", ""))

    def handle_endtag(self, tag):
        if tag == "nav" and self.in_main_nav:
            self.in_main_nav = False

def fail(message):
    print(f"FAIL: {message}")
    sys.exit(1)

if not HTML_FILE.is_file():
    fail("preview/index.html não encontrado")

source = HTML_FILE.read_text(encoding="utf-8")
audit = MyloHTMLAudit()
audit.feed(source)
audit.close()

if audit.duplicates:
    fail(f"IDs HTML duplicados: {sorted(set(audit.duplicates))}")
if audit.inline_styles:
    fail(f"Ainda existem {audit.inline_styles} blocos <style> inline")
if audit.inline_scripts:
    fail(f"Ainda existem {audit.inline_scripts} scripts inline")
if not {"intro", "auth", "home"}.issubset(audit.ids):
    fail("Intro, autenticação ou aplicação principal foram removidas")
if not {"chat", "criar", "projetos", "personalizar"}.issubset(audit.panels):
    fail("Uma das páginas principais está ausente")
if {"programar", "estudar"} & audit.panels:
    fail("Páginas antigas de Programar/Estudar ainda existem")
if audit.views - audit.panels:
    fail(f"Rotas sem painel correspondente: {sorted(audit.views - audit.panels)}")
local_stylesheets = [href for href in audit.stylesheets if not href.startswith(("https://", "http://"))]
if local_stylesheets != EXPECTED_STYLES:
    fail(f"Ordem ou lista de CSS inesperada: {local_stylesheets}")
local_scripts = [src for src in audit.scripts if not src.startswith(("https://", "http://"))]
if local_scripts != EXPECTED_MODULES:
    fail(f"Ordem ou lista de módulos JS inesperada: {local_scripts}")

for relative_path in EXPECTED_STYLES + EXPECTED_MODULES:
    if not (PREVIEW / relative_path).is_file():
        fail(f"Recurso referenciado não encontrado: {relative_path}")

print("OK: HTML sem IDs duplicados ou scripts/estilos inline.")
print(f"OK: {len(EXPECTED_STYLES)} folhas CSS e {len(EXPECTED_MODULES)} módulos JS na ordem esperada.")
print(f"OK: {len(audit.views)} rotas da navegação possuem painéis correspondentes.")
