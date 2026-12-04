"""Menyusun review/LAMPIRAN-KODE-NPR.docx dari daftar-kode.json dan gambar
di review/gambar/kode/ (hasil tangkap-kode.mjs).

    python3 review/kode/susun-docx.py

Sebelum menyusun dokumen, PNG yang masih RGB diperkecil menjadi palet 256
warna (tanpa dithering). Tampilannya sama, ukurannya sekitar sepertiga.

Butuh python-docx dan Pillow. Format: A4, margin kiri 4 cm, atas, kanan, dan
bawah 3 cm, Times New Roman 12. Nomor gambar memakai field SEQ Word, jadi
"Daftar Gambar" otomatis di Word bisa membacanya (perbarui dengan F9).

Susunan: bagian pertama satu gambar per halaman beserta judul dan sumbernya
(untuk bab lampiran), bagian kedua penjelasan setiap gambar.
"""

import json
from datetime import datetime, timezone
from pathlib import Path

from docx import Document
from docx.enum.section import WD_ORIENT
from docx.enum.table import WD_TABLE_ALIGNMENT
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.shared import Cm, Pt, RGBColor
from PIL import Image

ROOT = Path(__file__).resolve().parents[2]
DAFTAR = json.loads((ROOT / "review/kode/daftar-kode.json").read_text("utf-8"))
GAMBAR = ROOT / "review/gambar/kode"
KELUAR = ROOT / "review/LAMPIRAN-KODE-NPR.docx"

LEBAR_MAKS = 14.0  # cm, lebar area teks A4 dengan margin 4 + 3 cm
TINGGI_MAKS = 20.5  # cm, sisa ruang untuk judul kelompok dan judul gambar
FONT = "Times New Roman"


def tampil_berkas(berkas):
    return berkas if berkas.startswith(".github/") else f"monitoring-vsat/{berkas}"


def rentang_teks(rentang):
    return ", ".join(f"{a}" if a == b else f"{a}–{b}" for a, b in rentang)


def sumber(gambar):
    return "; ".join(
        f"{tampil_berkas(b['berkas'])}, baris {rentang_teks(b['rentang'])}"
        for b in gambar["blok"]
    )


def nomor(gambar_id):
    return int(gambar_id[1:])


def atur_font(style, ukuran=12, tebal=None, miring=None):
    style.font.name = FONT
    style.font.size = Pt(ukuran)
    style.font.color.rgb = RGBColor(0, 0, 0)
    if tebal is not None:
        style.font.bold = tebal
    if miring is not None:
        style.font.italic = miring
    rpr = style.element.get_or_add_rPr()
    rfonts = rpr.find(qn("w:rFonts"))
    if rfonts is None:
        rfonts = OxmlElement("w:rFonts")
        rpr.append(rfonts)
    for atribut in ("w:ascii", "w:hAnsi", "w:cs", "w:eastAsia"):
        rfonts.set(qn(atribut), FONT)


def field_seq(paragraf, teks_awal):
    """Sisipkan nomor gambar sebagai field SEQ dengan nilai awal yang benar."""
    fld = OxmlElement("w:fldSimple")
    fld.set(qn("w:instr"), r" SEQ Gambar_L \* ARABIC ")
    run = OxmlElement("w:r")
    rpr = OxmlElement("w:rPr")
    b = OxmlElement("w:b")
    rpr.append(b)
    run.append(rpr)
    t = OxmlElement("w:t")
    t.text = teks_awal
    run.append(t)
    fld.append(run)
    paragraf._p.append(fld)


def kecilkan_png(berkas):
    with Image.open(berkas) as img:
        if img.mode == "P":
            return
        kecil = img.convert("RGB").quantize(
            colors=256, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE
        )
    kecil.save(berkas, optimize=True)


def jaga_bersama(paragraf):
    paragraf.paragraph_format.keep_with_next = True


doc = Document()
sec = doc.sections[0]
sec.orientation = WD_ORIENT.PORTRAIT
sec.page_width, sec.page_height = Cm(21), Cm(29.7)
sec.left_margin, sec.top_margin = Cm(4), Cm(3)
sec.right_margin, sec.bottom_margin = Cm(3), Cm(3)

atur_font(doc.styles["Normal"])
doc.styles["Normal"].paragraph_format.line_spacing = 1.5
doc.styles["Normal"].paragraph_format.space_after = Pt(6)
for nama, ukuran in (("Heading 1", 14), ("Heading 2", 12)):
    atur_font(doc.styles[nama], ukuran, tebal=True, miring=False)
    doc.styles[nama].paragraph_format.space_before = Pt(12)
    doc.styles[nama].paragraph_format.space_after = Pt(6)
atur_font(doc.styles["Caption"], 12, tebal=False, miring=False)

props = doc.core_properties
props.title = DAFTAR["judul"]
props.author = ""
props.last_modified_by = ""
props.comments = ""
props.created = props.modified = datetime.now(timezone.utc).replace(microsecond=0)

judul = doc.add_heading(DAFTAR["judul"].upper(), level=1)
judul.alignment = WD_ALIGN_PARAGRAPH.CENTER

pembuka = (
    "Lampiran ini berisi potongan kode program yang penting dalam pembangunan "
    "aplikasi NPR (Network Problem Report) di PT. Tangara Mitrakom. Kode diambil "
    "dari folder monitoring-vsat/ pada branch Rev-NPR-Tyio. Nomor baris pada "
    "gambar sama dengan nomor baris di berkas aslinya. Baris abu-abu bertuliskan "
    "“baris … tidak ditampilkan” menandai bagian kode yang dilewati, "
    "dan baris kode yang terlalu panjang dibungkus ke baris berikutnya."
)
p = doc.add_paragraph(pembuka)
p.alignment = WD_ALIGN_PARAGRAPH.JUSTIFY

# Daftar gambar lampiran.
doc.add_heading("Daftar Gambar Lampiran", level=2)
semua = [g for b in DAFTAR["bagian"] for g in b["gambar"]]
tabel = doc.add_table(rows=1, cols=3)
tabel.style = "Table Grid"
tabel.alignment = WD_TABLE_ALIGNMENT.CENTER
for sel, teks in zip(tabel.rows[0].cells, ("No.", "Judul", "Berkas")):
    sel.text = ""
    run = sel.paragraphs[0].add_run(teks)
    run.bold = True
for g in semua:
    baris = tabel.add_row().cells
    baris[0].text = f"L.{nomor(g['id'])}"
    baris[1].text = g["judul"]
    baris[2].text = "; ".join(tampil_berkas(b["berkas"]) for b in g["blok"])
for baris in tabel.rows:
    for sel, lebar in zip(baris.cells, (Cm(1.4), Cm(7.6), Cm(5.0))):
        sel.width = lebar
        for par in sel.paragraphs:
            par.paragraph_format.line_spacing = 1.0
            par.paragraph_format.space_after = Pt(0)
            for run in par.runs:
                run.font.size = Pt(10)

# Bagian 1: satu gambar per halaman, dengan judul dan sumbernya. Gambar
# pertama tiap kelompok berbagi halaman dengan judul kelompoknya.
for bagian in DAFTAR["bagian"]:
    h = doc.add_heading(f"{bagian['id']}. {bagian['judul']}", level=2)
    h.paragraph_format.page_break_before = True
    jaga_bersama(h)
    for i, g in enumerate(bagian["gambar"]):
        berkas = GAMBAR / f"{g['nama']}.png"
        kecilkan_png(berkas)
        with Image.open(berkas) as img:
            w, h_px = img.size
        lebar = LEBAR_MAKS
        tinggi = lebar * h_px / w
        if tinggi > TINGGI_MAKS:
            tinggi = TINGGI_MAKS
            lebar = tinggi * w / h_px

        par_gambar = doc.add_paragraph()
        par_gambar.alignment = WD_ALIGN_PARAGRAPH.CENTER
        par_gambar.paragraph_format.line_spacing = 1.0
        par_gambar.paragraph_format.space_before = Pt(6)
        par_gambar.paragraph_format.space_after = Pt(4)
        par_gambar.paragraph_format.page_break_before = i > 0
        jaga_bersama(par_gambar)
        par_gambar.add_run().add_picture(str(berkas), width=Cm(lebar))

        cap = doc.add_paragraph(style="Caption")
        cap.alignment = WD_ALIGN_PARAGRAPH.CENTER
        cap.paragraph_format.line_spacing = 1.0
        cap.paragraph_format.space_after = Pt(2)
        jaga_bersama(cap)
        awal = cap.add_run("Gambar L.")
        awal.bold = True
        field_seq(cap, str(nomor(g["id"])))
        cap.add_run(f" {g['judul']}")

        src = doc.add_paragraph()
        src.alignment = WD_ALIGN_PARAGRAPH.CENTER
        src.paragraph_format.line_spacing = 1.0
        src.paragraph_format.space_after = Pt(0)
        run = src.add_run(f"Sumber: {sumber(g)}")
        run.italic = True
        run.font.size = Pt(10)

# Bagian 2: penjelasan setiap gambar, untuk bahan bab implementasi atau
# untuk menjawab pertanyaan penguji.
h = doc.add_heading("Penjelasan Gambar Lampiran", level=1)
h.alignment = WD_ALIGN_PARAGRAPH.CENTER
h.paragraph_format.page_break_before = True
for bagian in DAFTAR["bagian"]:
    doc.add_heading(f"{bagian['id']}. {bagian['judul']}", level=2)
    for g in bagian["gambar"]:
        sub = doc.add_paragraph()
        sub.paragraph_format.space_before = Pt(6)
        sub.paragraph_format.space_after = Pt(0)
        jaga_bersama(sub)
        sub.add_run(f"Gambar L.{nomor(g['id'])} {g['judul']}").bold = True
        for teks in g["keterangan"]:
            par = doc.add_paragraph(teks)
            par.alignment = WD_ALIGN_PARAGRAPH.JUSTIFY

doc.save(KELUAR)
print(f"Dokumen: {KELUAR} ({len(semua)} gambar)")
