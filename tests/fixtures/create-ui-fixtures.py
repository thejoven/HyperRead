from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED, ZIP_STORED
from reportlab.pdfgen import canvas
from reportlab.lib.pagesizes import letter

ROOT = Path(__file__).resolve().parent / "ui-regression"
ROOT.mkdir(parents=True, exist_ok=True)
(ROOT / "nested").mkdir(exist_ok=True)

(ROOT / "index.md").write_text("""# UI Regression Home

This document verifies the production Electron reader.

A unique search token: **needleProduction123**.

## Search Target

The highlighted token is needleProduction123 in this paragraph.

[Open the second document at Target Section](second.md#target-section)

## Mermaid Check

```mermaid
flowchart LR
  A[Start] --> B[Rendered]
```
""", encoding="utf-8")

filler = "\n\n".join(f"Filler paragraph {index} keeps the target below the initial viewport." for index in range(1, 36))
(ROOT / "second.md").write_text(f"""# Second Document

[Back to the first document](index.md#search-target)

{filler}

## Target Section

CROSS_FILE_ANCHOR_OK

The cross-file anchor reached this section successfully.
""", encoding="utf-8")

(ROOT / "nested" / "third.md").write_text("""# Nested Document

DIRECTORY_SCAN_NESTED_OK
""", encoding="utf-8")

pdf_path = ROOT / "sample.pdf"
pdf = canvas.Canvas(str(pdf_path), pagesize=letter)
pdf.setTitle("HyperRead UI Regression PDF")
pdf.setFont("Helvetica-Bold", 20)
pdf.drawString(72, 730, "PDF_PRODUCTION_RENDER_OK")
pdf.setFont("Helvetica", 12)
pdf.drawString(72, 700, "HyperRead production PDF viewer regression fixture.")
pdf.save()

opf = """<?xml version="1.0" encoding="utf-8"?>
<package xmlns="http://www.idpf.org/2007/opf" unique-identifier="book-id" version="3.0">
  <metadata xmlns:dc="http://purl.org/dc/elements/1.1/">
    <dc:identifier id="book-id">hyperread-ui-regression</dc:identifier>
    <dc:title>HyperRead UI Regression</dc:title>
    <dc:language>en</dc:language>
  </metadata>
  <manifest>
    <item id="nav" href="nav.xhtml" media-type="application/xhtml+xml" properties="nav"/>
    <item id="chapter1" href="chapter1.xhtml" media-type="application/xhtml+xml"/>
    <item id="chapter2" href="chapter2.xhtml" media-type="application/xhtml+xml"/>
  </manifest>
  <spine><itemref idref="chapter1"/><itemref idref="chapter2"/></spine>
</package>"""

container = """<?xml version="1.0" encoding="utf-8"?>
<container version="1.0" xmlns="urn:oasis:names:tc:opendocument:xmlns:container">
  <rootfiles><rootfile full-path="OEBPS/content.opf" media-type="application/oebps-package+xml"/></rootfiles>
</container>"""

chapter1 = """<?xml version="1.0" encoding="utf-8"?>
<html xmlns="http://www.w3.org/1999/xhtml"><head><title>Chapter 1</title></head>
<body><h1>EPUB_PRODUCTION_RENDER_OK</h1><p>HyperRead production EPUB viewer regression fixture.</p>
<p>This chapter contains enough text to verify that EPUB content is rendered inside the reader.</p></body></html>"""

chapter2 = """<?xml version="1.0" encoding="utf-8"?>
<html xmlns="http://www.w3.org/1999/xhtml"><head><title>Chapter 2</title></head>
<body><h1>EPUB_SECOND_CHAPTER_OK</h1><p>The second chapter is available for navigation testing.</p></body></html>"""

nav = """<?xml version="1.0" encoding="utf-8"?>
<html xmlns="http://www.w3.org/1999/xhtml" xmlns:epub="http://www.idpf.org/2007/ops">
<head><title>Navigation</title></head><body><nav epub:type="toc"><ol>
<li><a href="chapter1.xhtml">Chapter 1</a></li><li><a href="chapter2.xhtml">Chapter 2</a></li>
</ol></nav></body></html>"""

with ZipFile(ROOT / "sample.epub", "w") as epub:
    epub.writestr("mimetype", "application/epub+zip", compress_type=ZIP_STORED)
    epub.writestr("META-INF/container.xml", container, compress_type=ZIP_DEFLATED)
    epub.writestr("OEBPS/content.opf", opf, compress_type=ZIP_DEFLATED)
    epub.writestr("OEBPS/nav.xhtml", nav, compress_type=ZIP_DEFLATED)
    epub.writestr("OEBPS/chapter1.xhtml", chapter1, compress_type=ZIP_DEFLATED)
    epub.writestr("OEBPS/chapter2.xhtml", chapter2, compress_type=ZIP_DEFLATED)

print(ROOT)
