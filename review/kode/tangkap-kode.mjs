// Membuat gambar potongan kode untuk lampiran laporan KP, dari daftar di
// review/kode/daftar-kode.json. Hasil:
//   - review/gambar/kode/Lxx-*.png  (resolusi 2x, nomor baris sesuai berkas asli)
//   - review/LAMPIRAN-KODE-NPR.md    (daftar gambar, judul, dan keterangan)
//
// Jalankan dari folder mana saja:
//   SHIKI_DIR=<folder berisi node_modules/shiki> node review/kode/tangkap-kode.mjs
//
// Butuh shiki 3 (pewarna kode, mis. `npm install shiki@3.13.0` di folder
// sementara), Playwright dengan Chromium, dan font JetBrains Mono di sistem.
// Kode dibaca dari working tree, jadi jalankan ulang setelah kode berubah dan
// periksa apakah rentang baris di daftar-kode.json masih tepat.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { basename, dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const require = createRequire(import.meta.url);
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const APP = join(ROOT, "monitoring-vsat");
const KELUAR = resolve(process.env.KELUAR ?? join(ROOT, "review/gambar/kode"));
const DOKUMEN = join(ROOT, "review/LAMPIRAN-KODE-NPR.md");
const TEMA = "light-plus";

const shikiPath = require.resolve("shiki", {
  paths: [process.env.SHIKI_DIR ?? process.cwd()],
});
const { createHighlighter } = await import(pathToFileURL(shikiPath).href);
const { chromium } = require("playwright");

const daftar = JSON.parse(
  readFileSync(join(ROOT, "review/kode/daftar-kode.json"), "utf8"),
);

// Berkas di .github/ ada di akar repo; lainnya di monitoring-vsat/.
const lokasiBerkas = (berkas) =>
  berkas.startsWith(".github/") ? join(ROOT, berkas) : join(APP, berkas);
const tampilBerkas = (berkas) =>
  berkas.startsWith(".github/") ? berkas : `monitoring-vsat/${berkas}`;

function bahasa(berkas) {
  const nama = basename(berkas);
  if (nama === "Dockerfile") return "docker";
  const ext = nama.split(".").pop();
  return (
    { ts: "ts", tsx: "tsx", sql: "sql", mjs: "js", sh: "bash", yml: "yaml" }[
      ext
    ] ?? "text"
  );
}

const rentangTeks = (rentang) =>
  rentang.map(([a, b]) => (a === b ? `${a}` : `${a}–${b}`)).join(", ");

const escape = (s) =>
  s.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");

// Karakter tak terlihat (BOM) ditandai kotak, seperti di editor kode.
const isiToken = (s) =>
  escape(s).replaceAll(
    "﻿",
    '<span class="tak-terlihat" title="BOM">U+FEFF</span>',
  );

const highlighter = await createHighlighter({
  themes: [TEMA],
  langs: ["ts", "tsx", "sql", "js", "bash", "yaml", "docker"],
});

function htmlBlok({ berkas, rentang }, lebarNomor) {
  const teks = readFileSync(lokasiBerkas(berkas), "utf8").replace(/\n$/, "");
  const jumlahBaris = teks.split("\n").length;
  for (const [a, b] of rentang)
    if (a < 1 || b > jumlahBaris || a > b)
      throw new Error(`${berkas}: rentang ${a}-${b} di luar 1-${jumlahBaris}`);
  // Seluruh berkas diwarnai sekaligus supaya konteks (komentar atau string
  // beberapa baris) tetap benar, lalu baris yang dipilih diambil.
  const { tokens } = highlighter.codeToTokens(teks, {
    lang: bahasa(berkas),
    theme: TEMA,
  });
  const baris = [];
  rentang.forEach(([a, b], i) => {
    if (i > 0) {
      const [, sebelum] = rentang[i - 1];
      baris.push(
        `<tr class="lompat"><td class="no">⋮</td><td class="kode">baris ${sebelum + 1}–${a - 1} tidak ditampilkan</td></tr>`,
      );
    }
    for (let n = a; n <= b; n++) {
      const tok = tokens[n - 1] ?? [];
      const asli = tok.map((t) => t.content).join("");
      const indent = asli.length - asli.trimStart().length;
      const isi = tok
        .map((t) => {
          const gaya = [`color:${t.color}`];
          if (t.fontStyle & 1) gaya.push("font-style:italic");
          if (t.fontStyle & 2) gaya.push("font-weight:600");
          return `<span style="${gaya.join(";")}">${isiToken(t.content)}</span>`;
        })
        .join("");
      // Baris panjang dibungkus dengan indentasi gantung: lanjutan baris
      // menjorok 4 kolom dari awal kode baris itu.
      const gantung = indent + 4;
      baris.push(
        `<tr><td class="no">${n}</td><td class="kode" style="padding-left:${gantung}ch;text-indent:-${gantung}ch">${isi || " "}</td></tr>`,
      );
    }
  });
  return `<section class="blok" style="--nomor:${lebarNomor}ch">
  <header><span class="berkas">${escape(tampilBerkas(berkas))}</span><span class="baris">baris ${rentangTeks(rentang)}</span></header>
  <table>${baris.join("\n")}</table>
</section>`;
}

const CSS = `
* { box-sizing: border-box; margin: 0; }
body { background: #ffffff; padding: 12px; font-family: "JetBrains Mono", monospace; font-variant-ligatures: none; font-feature-settings: "liga" 0, "calt" 0; }
.gambar { display: inline-flex; flex-direction: column; gap: 14px; }
.blok { border: 1px solid #c9d1db; border-radius: 6px; overflow: hidden; background: #ffffff; width: calc(var(--nomor) + 84ch + 34px); font-size: 14px; }
header { display: flex; justify-content: space-between; gap: 24px; padding: 8px 12px; background: #f3f5f8; border-bottom: 1px solid #c9d1db; font-size: 12.5px; }
.berkas { color: #1f2a37; font-weight: 600; }
.baris { color: #5b6675; white-space: nowrap; }
table { border-collapse: collapse; width: 100%; margin: 6px 0; }
td { vertical-align: top; line-height: 1.4; }
td.no { width: calc(var(--nomor) + 22px); padding: 0 10px 0 12px; text-align: right; color: #8a94a3; user-select: none; white-space: nowrap; }
td.kode { padding-right: 12px; color: #1f2328; white-space: pre-wrap; overflow-wrap: anywhere; tab-size: 2; }
tr.lompat td { background: #f6f7f9; color: #6b7684; font-size: 12px; padding-top: 2px; padding-bottom: 2px; }
tr.lompat td.kode { font-style: italic; text-indent: 0; padding-left: 0; }
.tak-terlihat { border: 1px solid #c4a000; border-radius: 3px; color: #8a6d00; font-size: 10px; padding: 0 2px; margin: 0 1px; }
`;

function htmlGambar(gambar) {
  // Lebar kolom nomor sama untuk semua panel dalam satu gambar, supaya
  // panel-panelnya sama lebar.
  const lebarNomor = String(
    Math.max(
      ...gambar.blok.flatMap((b) => b.rentang.map(([, akhir]) => akhir)),
    ),
  ).length;
  return `<!doctype html><html lang="id"><head><meta charset="utf-8"><style>${CSS}</style></head>
<body><div class="gambar">${gambar.blok.map((b) => htmlBlok(b, lebarNomor)).join("\n")}</div></body></html>`;
}

mkdirSync(KELUAR, { recursive: true });
const browser = await chromium.launch();
const page = await browser.newPage({
  viewport: { width: 1200, height: 900 },
  deviceScaleFactor: 2,
});
const ukuran = {};
for (const bagian of daftar.bagian) {
  for (const gambar of bagian.gambar) {
    await page.setContent(htmlGambar(gambar));
    await page.evaluate(() => document.fonts.ready);
    const font = await page.evaluate(() =>
      document.fonts.check('14px "JetBrains Mono"'),
    );
    if (!font) throw new Error("Font JetBrains Mono tidak tersedia.");
    const el = page.locator(".gambar");
    const kotak = await el.boundingBox();
    await el.screenshot({ path: join(KELUAR, `${gambar.nama}.png`) });
    ukuran[gambar.id] = {
      lebar: Math.round(kotak.width),
      tinggi: Math.round(kotak.height),
    };
    console.log(
      `${gambar.nama}.png  ${ukuran[gambar.id].lebar}x${ukuran[gambar.id].tinggi} px (CSS)`,
    );
  }
}
await browser.close();

// Dokumen Markdown pendamping gambar.
const nomor = (id) => `L.${Number(id.slice(1))}`;
const sumber = (gambar) =>
  gambar.blok
    .map((b) => `${tampilBerkas(b.berkas)}, baris ${rentangTeks(b.rentang)}`)
    .join("; ");
const md = [];
md.push(`# ${daftar.judul}`, "");
md.push(
  "Dokumen ini berisi tangkapan kode yang penting dalam pembangunan aplikasi NPR (Network Problem",
  "Report), untuk lampiran laporan Kerja Praktek di PT. Tangara Mitrakom. Setiap gambar diambil",
  "langsung dari kode di folder `monitoring-vsat/` pada branch `Rev-NPR-Tyio` (kode aplikasi commit",
  "`a7db2b6`, versi yang berjalan di server). Nomor baris di gambar sama dengan nomor baris di",
  "berkas aslinya.",
  "",
  "Berkas pendukung:",
  "",
  "- `gambar/kode/*.png`: gambar untuk ditempel di laporan. Resolusinya dua kali lipat, jadi tetap",
  "  tajam saat dicetak.",
  "- `LAMPIRAN-KODE-NPR.docx`: versi Word (A4, Times New Roman 12). Bagian pertama berisi satu",
  "  gambar per halaman beserta judul dan sumbernya, siap disalin ke bab lampiran. Nomor gambar",
  "  memakai field Word, jadi bisa dibaca fitur Daftar Gambar otomatis. Bagian kedua berisi",
  "  penjelasan setiap gambar, untuk bahan bab implementasi atau persiapan menjawab penguji.",
  "- `kode/daftar-kode.json`: daftar potongan kode (berkas, rentang baris, judul, keterangan).",
  "  Skrip `kode/tangkap-kode.mjs` dan `kode/susun-docx.py` membuat ulang gambar dan dokumen ini",
  "  dari daftar itu.",
  "",
  "Nomor gambar memakai awalan L (lampiran). Bila format laporan memakai penomoran lain, cukup ganti",
  "teks judul gambar di Word; nomor tidak tertulis di dalam gambar.",
  "",
  'Baris yang dilewati di tengah potongan ditandai dengan baris abu-abu "baris … tidak ditampilkan".',
  "Baris kode yang terlalu panjang dibungkus ke baris berikutnya dan menjorok ke dalam; nomor",
  "barisnya tetap satu.",
  "",
  "## Daftar gambar",
  "",
  "| No. | Judul | Sumber |",
  "|---|---|---|",
);
for (const bagian of daftar.bagian)
  for (const g of bagian.gambar)
    md.push(`| ${nomor(g.id)} | ${g.judul} | \`${sumber(g)}\` |`);
md.push("");
for (const bagian of daftar.bagian) {
  md.push("---", "", `## ${bagian.id}. ${bagian.judul}`, "");
  for (const g of bagian.gambar) {
    md.push(`### Gambar ${nomor(g.id)} ${g.judul}`, "");
    md.push(
      `![Gambar ${nomor(g.id)} ${g.judul}](gambar/kode/${g.nama}.png)`,
      "",
    );
    md.push(
      `*Gambar ${nomor(g.id)} ${g.judul}. Sumber: \`${sumber(g)}\`.*`,
      "",
    );
    for (const p of g.keterangan) md.push(p, "");
  }
}
writeFileSync(DOKUMEN, md.join("\n"));
console.log(`Dokumen: ${DOKUMEN}`);
