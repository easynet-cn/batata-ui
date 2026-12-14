#!/usr/bin/env python3
"""Generate the EN/ZH user manual PDFs from their Markdown sources.

Prerequisites (install manually, see scripts/requirements-docs.txt):
    brew install pango
    python3 -m pip install -r scripts/requirements-docs.txt

Usage from the repository root:
    python3 scripts/build_manual_pdf.py           # both languages
    python3 scripts/build_manual_pdf.py --lang en
"""

from __future__ import annotations

import argparse
import re
from pathlib import Path

import markdown
from weasyprint import HTML

ROOT = Path(__file__).resolve().parent.parent
DOCS = ROOT / "docs"
LANGS = ("en", "zh")

PAGE_CSS = """
@page {
  size: A4;
  margin: 18mm 15mm 20mm;
  @bottom-center {
    content: counter(page);
    font-family: "PingFang SC", sans-serif;
    font-size: 8pt;
    color: #666666;
  }
}
html { font-size: 10pt; }
body {
  /* Prefer TrueType CJK faces: PDFKit (macOS Preview) misrenders WeasyPrint's
     subsets of CFF/OTF faces such as PingFang SC. */
  font-family: "Hei", "Microsoft YaHei", "Noto Sans CJK SC", sans-serif;
  color: #1f2937;
  line-height: 1.5;
}
h1 { font-size: 19pt; margin: 0 0 0.6em; }
h2 { font-size: 14pt; margin: 1.4em 0 0.5em; break-after: avoid; }
h3 { font-size: 11.5pt; margin: 1.1em 0 0.35em; break-after: avoid; }
p, li { orphans: 3; widows: 3; }
ul, ol { margin: 0.3em 0 0.6em 1.4em; }
table {
  border-collapse: collapse;
  width: 100%;
  font-size: 8.5pt;
  margin: 0.5em 0;
  break-inside: avoid;
}
th, td {
  border: 1px solid #b8c0cc;
  padding: 3px 5px;
  vertical-align: top;
  word-break: break-word;
}
th { background: #f3f4f6; }
pre {
  white-space: pre;
  font-family: Menlo, Consolas, "Courier New", monospace;
  font-size: 6.8pt;
  line-height: 1.25;
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  padding: 6px;
  break-inside: avoid;
}
code { font-family: Menlo, Consolas, "Courier New", monospace; font-size: 8.8pt; }
pre code { font-size: inherit; }
img { max-width: 100%; height: auto; break-inside: avoid; margin: 0.5em 0; }
a { color: #1d4ed8; text-decoration: none; }
hr { border: 0; border-top: 1px solid #d1d5db; margin: 1.2em 0; }
blockquote {
  border-left: 3px solid #cbd5e1;
  margin-left: 0;
  padding-left: 10px;
  color: #4b5563;
}
"""


def github_slug(value: str, separator: str) -> str:
    """Match GitHub heading anchors so the manuals' TOC links resolve in PDF."""
    value = value.strip().lower()
    value = re.sub(r"[^\w\- ]", "", value, flags=re.UNICODE)
    return value.replace(" ", separator)


def render_html(source: Path, lang: str) -> str:
    converter = markdown.Markdown(
        extensions=["tables", "fenced_code", "toc"],
        extension_configs={"toc": {"slugify": github_slug, "permalink": False}},
    )
    body = converter.convert(source.read_text(encoding="utf-8"))
    return (
        '<?xml version="1.0" encoding="utf-8"?>'
        f'<html lang="{lang}"><head><meta charset="utf-8">'
        f"<style>{PAGE_CSS}</style></head><body>{body}</body></html>"
    )


def build(lang: str) -> Path:
    name = lang.upper()
    source = DOCS / f"USER_MANUAL_{name}.md"
    output = DOCS / f"USER_MANUAL_{name}.pdf"
    # base_url must be a filesystem path, not a file:// URI: WeasyPrint fails
    # to resolve relative image URLs such as assets/foo.png against a file://
    # base and silently drops every image from the PDF.
    HTML(string=render_html(source, lang), base_url=f"{DOCS}/").write_pdf(output)
    return output


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--lang", choices=(*LANGS, "all"), default="all")
    args = parser.parse_args()
    langs = LANGS if args.lang == "all" else (args.lang,)
    for lang in langs:
        output = build(lang)
        print(f"wrote {output.relative_to(ROOT)} ({output.stat().st_size:,} bytes)")


if __name__ == "__main__":
    main()
