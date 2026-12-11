// Uji browser NPR dengan data: urut No. NPR dan Status, filter kondisi
// (termasuk urutan dan panah saat dibuka dari Dashboard),
// link /npr/<id> di tab baru, PDF TT dan Gamas, /sla?bulan=… lalu F5,
// durasi di bawah 1 jam dalam menit, riwayat "jam oleh nama", kolom
// Gangguan Terakhir di Remote (1920 px), kategori pending hanya TM atau
// Customer beserta pengingat Pending Customer, NPR Aktif di atas grafik Dashboard, berkas halaman yang hilang setelah pembaruan server, serta kartu di
// HP. Jalankan pada
// database uji yang sudah diisi data demo (DB_PATH=<db-uji> node
// dist/server/demo.js).
//
//   TEST_BASE_URL=http://127.0.0.1:3100 TEST_USERNAME=<admin> \
//     TEST_PASSWORD=<sandi> UJI_OUT=<folder-hasil> node review/uji/uji-browser.cjs
//
// Butuh Playwright + Chromium (sudah terpasang di container Claude Code).
const { chromium, devices } = require("playwright");
const fs = require("fs");
const path = require("path");
const BASE = process.env.TEST_BASE_URL ?? "http://127.0.0.1:3100";
const USER = process.env.TEST_USERNAME;
const SANDI = process.env.TEST_PASSWORD;
if (!USER || !SANDI) {
  console.error("Isi TEST_USERNAME dan TEST_PASSWORD.");
  process.exit(1);
}
const OUT = path.resolve(process.env.UJI_OUT ?? "hasil-uji");
const NAMA_BULAN = [
  "Januari",
  "Februari",
  "Maret",
  "April",
  "Mei",
  "Juni",
  "Juli",
  "Agustus",
  "September",
  "Oktober",
  "November",
  "Desember",
];
const namaBulan = (b) =>
  `${NAMA_BULAN[Number(b.slice(5, 7)) - 1]} ${b.slice(0, 4)}`;
fs.mkdirSync(OUT, { recursive: true });
const hasil = [];
const cek = (ok, nama, info = "") => {
  hasil.push({ ok: !!ok, nama, info });
  console.log(
    `${ok ? "LULUS" : "GAGAL"}  ${nama}${info ? "  (" + info + ")" : ""}`,
  );
};
const galatKonsol = [];

async function masuk(page) {
  await page.goto(BASE + "/");
  await page.locator("input[name=username]").fill(USER);
  await page.locator("input[name=password]").fill(SANDI);
  await page.locator("button[type=submit]").click();
  await page
    .locator("input[name=username]")
    .waitFor({ state: "detached", timeout: 10000 });
  await page.waitForTimeout(500);
}
// Langkah 4.4: lama menunggu report di Trouble Ticket ("sejak 1 hari 4 jam").
async function cekSejakTt(page, label) {
  await page.goto(BASE + "/tt");
  await page.locator("main h1").waitFor();
  await page.waitForFunction(() => !document.body.innerText.includes("Memuat"));
  await page.waitForTimeout(500);
  const hasil = await page.evaluate(() => {
    const terlihat = (el) => el.getClientRects().length > 0;
    const sejak = [...document.querySelectorAll("[data-testid=sejak]")].filter(
      terlihat,
    );
    const menunggu = [...document.querySelectorAll("main td, main li")]
      .filter(terlihat)
      .filter(
        (e) => e.children.length < 6 && /Menunggu Report/.test(e.textContent),
      ).length;
    return {
      teks: sejak.map((e) => e.textContent.replace(/\s+/g, " ").trim()),
      menunggu,
    };
  });
  cek(
    hasil.teks.length > 0 &&
      hasil.teks.every((t) =>
        /^sejak \d+ (menit|jam|hari)( \d+ jam)?$/.test(t),
      ),
    `Trouble Ticket (${label}): TT tanpa report menampilkan "sejak ..."`,
    `${hasil.teks.length} baris; contoh="${hasil.teks[0]}"`,
  );
}

// Langkah 4.3: bulan berjalan di Laporan SLA berlabel Sementara dan tanpa merah/hijau.
async function cekSlaSementara(page, label) {
  const wib = new Date(Date.now() + 7 * 3600_000);
  const lalu = new Date(
    Date.UTC(wib.getUTCFullYear(), wib.getUTCMonth() - 1, 1),
  );
  const bulanLalu = `${lalu.getUTCFullYear()}-${String(lalu.getUTCMonth() + 1).padStart(2, "0")}`;
  const ukur = async (alamat) => {
    await page.goto(BASE + alamat);
    await page.locator("main h1").waitFor();
    await page.waitForFunction(
      () => !document.body.innerText.includes("Memuat"),
      null,
      { timeout: 8000 },
    );
    await page.waitForTimeout(400);
    return page.evaluate(() => {
      const main = document.querySelector("main");
      const terlihat = (el) => el.getClientRects().length > 0;
      const hitung = (kelas) =>
        [...main.querySelectorAll(kelas)].filter(terlihat).length;
      const capaian = [...main.querySelectorAll("tbody td, li span")]
        .filter(terlihat)
        .map((e) => e.textContent.trim())
        .filter((t) => /^(Sementara: )?(tercapai|di bawah target)$/i.test(t));
      // Penanda capaian (kotak + teks) beserta kelas warnanya (F14).
      const penanda = [...main.querySelectorAll("[data-testid=penanda]")]
        .filter(terlihat)
        .map((e) => ({ teks: e.textContent.trim(), kelas: e.className }));
      return {
        sementara: !!main.querySelector("[data-testid=label-sementara]"),
        merah: hitung(".text-rose-700"),
        hijau: hitung(".text-emerald-700"),
        kuning: hitung(".text-amber-700"),
        capaian,
        penanda,
      };
    });
  };
  const ini = await ukur("/sla");
  const sebelumnya = await ukur(`/sla?bulan=${bulanLalu}`);
  // F14 critique ulang: bulan berjalan di bawah target kuning (berisiko),
  // tercapai abu; merah dan hijau hanya untuk bulan yang sudah lewat.
  const warnaBenar = ini.penanda.every((p) =>
    /di bawah target/i.test(p.teks)
      ? p.kelas.includes("text-amber-700")
      : p.kelas.includes("text-muted-foreground"),
  );
  cek(
    ini.sementara &&
      ini.merah === 0 &&
      ini.hijau === 0 &&
      ini.capaian.length > 0 &&
      ini.capaian.every((t) => t.startsWith("Sementara: ")) &&
      ini.penanda.length > 0 &&
      warnaBenar,
    `Laporan SLA bulan ini (${label}): berlabel Sementara, di bawah target kuning, tercapai abu, tanpa merah/hijau`,
    `merah=${ini.merah}; hijau=${ini.hijau}; kuning=${ini.kuning}; penanda=${ini.penanda.length}; contoh="${ini.capaian[0]}"`,
  );
  cek(
    !sebelumnya.sementara &&
      sebelumnya.merah + sebelumnya.hijau > 0 &&
      sebelumnya.capaian.every((t) => !t.startsWith("Sementara")),
    `Laporan SLA bulan lalu (${label}): tanpa label Sementara, tetap merah/hijau`,
    `${bulanLalu}; merah=${sebelumnya.merah}; hijau=${sebelumnya.hijau}; capaian=${sebelumnya.capaian.length}`,
  );
}

// Jam bawaan form Gamas: Waktu Perkembangan dan Kembali Online harus sama walau
// menit berganti sebelum kotak Tutup dicentang (dulu server menolak dengan 400).
async function cekJamGamasSama(page, url) {
  const ctx = await page
    .context()
    .browser()
    .newContext({
      storageState: await page.context().storageState(),
      viewport: { width: 1366, height: 820 },
    });
  const p2 = await ctx.newPage();
  await p2.clock.install({ time: new Date() });
  await p2.goto(url);
  const form = p2.locator("main form").last();
  await form.waitFor();
  await p2.clock.runFor(61000);
  await form.getByRole("checkbox").click();
  const jam = form.locator("input[placeholder='hh:mm']");
  await jam.nth(1).waitFor();
  const a = await jam.nth(0).inputValue();
  const b = await jam.nth(1).inputValue();
  await ctx.close();
  cek(
    a !== "" && a === b,
    "Gamas: Waktu Perkembangan dan Kembali Online berjam sama walau menit berganti",
    `perkembangan=${a}; online=${b}`,
  );
}

// Langkah 4.2: status NPR aktif per site di panel Site Terdampak (detail Gamas).
async function cekNprPerSiteGamas(page, label) {
  await page.goto(BASE + "/gamas");
  await page
    .locator("a[href^='/gamas/']")
    .locator("visible=true")
    .first()
    .waitFor();
  // Pilih Gamas yang ada site dengan NPR aktif (data demo: Gamas campuran).
  const hrefs = await page
    .locator("a[href^='/gamas/']")
    .evaluateAll((a) => [...new Set(a.map((x) => x.getAttribute("href")))]);
  let ditemukan = null;
  let tanpa = 0;
  for (const h of hrefs) {
    await page.goto(BASE + h);
    const kotak = page.getByTestId("npr-site");
    await kotak.first().waitFor();
    const tautan = kotak.locator("a[href^='/npr/']");
    if (await tautan.count()) {
      tanpa = await kotak.filter({ hasText: "Tanpa NPR aktif" }).count();
      ditemukan = h;
      break;
    }
  }
  if (!ditemukan) {
    cek(
      false,
      `Detail Gamas (${label}): NPR aktif per site`,
      "tidak ada Gamas dengan NPR aktif di data",
    );
    return;
  }
  const tautan = page
    .getByTestId("npr-site")
    .locator("a[href^='/npr/']")
    .first();
  const href = await tautan.getAttribute("href");
  const teks = (await tautan.textContent()).replace(/\s+/g, " ");
  await tautan.click();
  await page.waitForURL(BASE + href, { timeout: 4000 }).catch(() => {});
  cek(
    /^NPR\/\d{4}\/\d{2}\/\d{4}\s*\([A-Za-z ]+\)$/.test(teks.trim()) &&
      page.url() === BASE + href,
    `Detail Gamas (${label}): NPR aktif per site berupa tautan ke NPR`,
    `${ditemukan}; "${teks.trim()}" -> ${href}; tanpa NPR aktif=${tanpa}`,
  );
}
// Langkah 4.1: cari dan saring remote di dialog TT Gamas Baru.
async function cekGamasBaruCari(page, label) {
  await page.goto(BASE + "/gamas");
  await page.getByRole("button", { name: /TT Gamas Baru/ }).click();
  const dialog = page.getByRole("dialog");
  const hasil = dialog.getByTestId("gamas-hasil");
  await hasil.waitFor();
  await page.waitForFunction(
    () =>
      !/^0 dari 0/.test(
        document.querySelector("[data-testid=gamas-hasil]")?.textContent ??
          "0 dari 0",
      ),
  );
  const jumlah = async () => {
    const t = await hasil.textContent();
    const m = t.match(/^(\d+) dari (\d+)/);
    return [Number(m[1]), Number(m[2])];
  };
  const [, total] = await jumlah();
  const baris = dialog
    .locator("label")
    .filter({ has: page.locator("[role=checkbox]") });
  const hint = () => dialog.getByText(/\d+ dipilih/).textContent();
  // Cari "SWM" (kode customer demo): hasil menyempit, semua baris cocok.
  await dialog.getByLabel("Cari remote").fill("SWM");
  const [cocok] = await jumlah();
  const terlihat = await baris.count();
  // Pilih semua hasil: jumlah terpilih = jumlah hasil.
  await dialog.getByRole("button", { name: "Pilih semua hasil" }).click();
  const terpilih1 = Number((await hint()).match(/(\d+) dipilih/)[1]);
  // Ganti cari: pilihan tetap ada walau tersaring; hasil kosong menampilkan pesan.
  await dialog.getByLabel("Cari remote").fill("zzzz-tidak-ada");
  const kosong = await dialog.getByText("Tidak ada remote yang cocok").count();
  const terpilih2 = Number((await hint()).match(/(\d+) dipilih/)[1]);
  await dialog.getByLabel("Cari remote").fill("");
  const tercentang = await dialog
    .locator("[role=checkbox][aria-checked=true]")
    .count();
  // Enter di kotak cari tidak mengirim form.
  await dialog.getByLabel("Cari remote").press("Enter");
  const masihTerbuka = await dialog.isVisible();
  // Kosongkan.
  await dialog.getByRole("button", { name: "Kosongkan" }).click();
  const terpilih3 = Number((await hint()).match(/(\d+) dipilih/)[1]);
  cek(
    cocok > 0 &&
      cocok < total &&
      terlihat === cocok &&
      terpilih1 === cocok &&
      kosong === 1 &&
      terpilih2 === cocok &&
      tercentang === cocok &&
      masihTerbuka &&
      terpilih3 === 0,
    `Gamas Baru (${label}): cari, pilih semua hasil, pilihan bertahan, kosongkan`,
    `total=${total}; cocok=${cocok}; tampil=${terlihat}; terpilih=${terpilih1}/${terpilih2}/${terpilih3}; tercentang=${tercentang}`,
  );
  if (label === "hp") {
    // Dialog bisa di-scroll di HP: tombol kirim terjangkau.
    const tombol = dialog.getByRole("button", { name: "Kirim TT Gamas" });
    await tombol.scrollIntoViewIfNeeded();
    const kotak = await tombol.boundingBox();
    const vp = page.viewportSize();
    cek(
      kotak && kotak.y + kotak.height <= vp.height + 1,
      "Gamas Baru (hp): tombol kirim terjangkau setelah scroll dialog",
      `y=${Math.round(kotak?.y ?? -1)}; tinggi layar=${vp.height}`,
    );
  }
  await page.keyboard.press("Escape");
}
// Langkah 3.5: galat simpan di form, draf form setelah sesi habis, tautan lewati.
async function cekGalatDanDraf(page, urlNpr, label) {
  const hapusCookie = () => page.context().clearCookies();
  // 1. Galat server tampil di atas tombol simpan; koneksi putus memakai teks cadangan.
  // Draf dari uji sebelumnya (mengetik di NPR yang sama) dibuang dulu.
  await page.goto(urlNpr);
  await page.evaluate(() => sessionStorage.clear());
  await page.goto(urlNpr);
  const catatan = page.locator("textarea[name=notes]").first();
  await catatan.waitFor();
  await catatan.fill("Uji galat form");
  const tombol = page.getByRole("button", { name: "Simpan Tindakan" });
  const awalKonsol = galatKonsol.length;
  await page.route("**/api/nprs/*/actions", (r) =>
    r.fulfill({
      status: 400,
      contentType: "application/json",
      body: JSON.stringify({
        message: "Waktu tindakan tidak boleh mendahului riwayat.",
      }),
    }),
  );
  await tombol.click();
  const galat = page.getByTestId("galat-form");
  await galat.waitFor({ timeout: 4000 });
  const teksServer = await galat.textContent();
  await page.unroute("**/api/nprs/*/actions");
  await page.route("**/api/nprs/*/actions", (r) => r.abort());
  await tombol.click();
  await page.waitForFunction(
    () =>
      document
        .querySelector("[data-testid=galat-form]")
        ?.textContent?.startsWith("Gagal menyimpan"),
    null,
    { timeout: 4000 },
  );
  const teksJaringan = await galat.textContent();
  await page.unroute("**/api/nprs/*/actions");
  galatKonsol.splice(awalKonsol);
  cek(
    teksServer === "Waktu tindakan tidak boleh mendahului riwayat." &&
      teksJaringan === "Gagal menyimpan. Periksa koneksi lalu coba lagi.",
    `Galat simpan tampil di form (${label})`,
    `"${teksServer}" / "${teksJaringan}"`,
  );
  // 2. Draf form tindakan: ketik, sesi habis, masuk lagi, catatan kembali.
  await page.waitForTimeout(300);
  await hapusCookie();
  await page.goto(urlNpr);
  await masuk(page);
  await page.goto(urlNpr);
  const kembali = page.locator("textarea[name=notes]").first();
  await kembali.waitFor();
  const nilaiTindakan = await kembali.inputValue();
  await page.evaluate(() => sessionStorage.clear());
  // 3. Draf NPR Baru.
  await page.goto(BASE + "/npr/baru");
  const awal = page.locator("textarea[name=notes]");
  await awal.waitFor();
  await awal.fill("Catatan awal uji draf");
  await page.waitForTimeout(1400);
  await hapusCookie();
  await page.goto(BASE + "/npr/baru");
  await masuk(page);
  await page.goto(BASE + "/npr/baru");
  const awalLagi = page.locator("textarea[name=notes]");
  await awalLagi.waitFor();
  const nilaiBaru = await awalLagi.inputValue();
  await page.evaluate(() => sessionStorage.clear());
  cek(
    nilaiTindakan === "Uji galat form" && nilaiBaru === "Catatan awal uji draf",
    `Draf form pulih setelah sesi habis (${label})`,
    `tindakan="${nilaiTindakan}"; NPR baru="${nilaiBaru}"`,
  );
  // 4. Tautan lewati ke konten: Tab pertama memunculkannya, Enter memindahkan fokus.
  await page.goto(BASE + "/");
  await page.locator("main").waitFor();
  await page.keyboard.press("Tab");
  const lewati = page.getByRole("link", { name: "Lewati ke konten" });
  const tampil = await lewati.evaluate(
    (el) =>
      el === document.activeElement && el.getBoundingClientRect().width > 20,
  );
  await page.keyboard.press("Enter");
  const fokusMain = await page.evaluate(
    () => document.activeElement?.id === "konten",
  );
  cek(
    tampil && fokusMain,
    `Tautan Lewati ke konten (${label})`,
    `tampil=${tampil}; fokus main=${fokusMain}`,
  );
}
// Langkah 3.4: muat ulang otomatis tiap 60 detik di Dashboard, daftar NPR, TT,
// dan Gamas (jam Playwright dimajukan). Detail NPR tidak boleh dimuat ulang.
async function cekMuatUlang(page, label) {
  const daftar = [
    ["Dashboard", "/", "/api/dashboard"],
    ["NPR", "/npr", "/api/nprs"],
    ["TT", "/tt", "/api/tickets"],
    ["Gamas", "/gamas", "/api/gamas"],
  ];
  await page.clock.install({ time: new Date() });
  let jumlah = 0;
  let pathDetail = 0;
  const hitung = (r) => {
    const u = new URL(r.url()).pathname;
    if (u === daftar.find((d) => d[0] === aktif)?.[2]) jumlah++;
    if (/^\/api\/nprs\/\d+$/.test(u)) pathDetail++;
  };
  let aktif = "";
  page.on("request", hitung);
  for (const [nama, alamat] of daftar) {
    aktif = nama;
    await page.goto(BASE + alamat);
    const tanda = page.getByTestId("diperbarui");
    await tanda.waitFor({ timeout: 8000 });
    const awal = await tanda.textContent();
    const sebelum = jumlah;
    await page.clock.runFor(61000);
    await page.waitForTimeout(800);
    const akhir = await tanda.textContent();
    const tanpaMemuat = !(await page.getByText("Memuat data").count());
    cek(
      jumlah === sebelum + 1 && awal !== akhir && tanpaMemuat,
      `Muat ulang otomatis ${nama} (${label})`,
      `permintaan +${jumlah - sebelum}; "${awal}" -> "${akhir}"`,
    );
  }
  // Detail NPR: tidak ada muat ulang otomatis (isian form bisa terhapus).
  // Sejak F4 critique ulang riwayat diperiksa di latar, tetapi tampilan dan
  // isian form tidak boleh berubah selama tidak ada tindakan baru.
  await page.goto(BASE + "/npr");
  const baris = page
    .locator("a[href^='/npr/']")
    .locator("visible=true")
    .first();
  await baris.waitFor();
  await baris.click();
  await page.waitForURL(/\/npr\/\d+$/);
  await page.waitForTimeout(500);
  const catatan = page.locator("main form textarea[name=notes]").first();
  await catatan.fill("isian tetap");
  const awalDetail = pathDetail;
  await page.clock.runFor(130000);
  await page.waitForTimeout(500);
  const tetap = {
    isian: await catatan.inputValue(),
    memuat: await page.getByText("Memuat NPR").count(),
    banner: await page.getByTestId("tindakan-baru").count(),
  };
  await catatan.fill("");
  await page.evaluate(() => sessionStorage.clear());
  cek(
    tetap.isian === "isian tetap" && tetap.memuat === 0 && tetap.banner === 0,
    `Detail NPR tidak dimuat ulang otomatis, isian form tetap (${label})`,
    `pemeriksaan latar +${pathDetail - awalDetail}; ${JSON.stringify(tetap)}`,
  );
  page.off("request", hitung);
}
// Langkah 1.1: isian tab Close dan Eskalasi di detail NPR yang belum Closed.
async function cekIsianClose(page, url, label, tutupSungguhan = false) {
  await page.goto(url);
  await page.locator("form").first().waitFor();
  const form1 = page.locator("main form").last();
  const pilihTab = (nama) =>
    page.getByRole("radio", { name: nama, exact: true }).click();
  const punya = async (teks) =>
    (await form1.locator("span", { hasText: new RegExp(`^${teks}`) }).count()) >
    0;
  await pilihTab("Eskalasi Service");
  await page.waitForTimeout(200);
  const eskalasi = {
    pending: await punya("Pending oleh"),
    status: await punya("Kondisi Remote"),
  };
  await pilihTab("Close");
  await page.waitForTimeout(200);
  const close = {
    pending: await punya("Pending oleh"),
    status: await punya("Kondisi Remote"),
    online: await form1.locator("input[name=online_at]").count(),
  };
  const nilaiOnline = await form1
    .locator("[aria-label='Kembali Online'] input, input[name=online_at]")
    .evaluateAll((els) => els.map((e) => e.value).join("|"));
  const tombol = form1.getByRole("button", { name: "Tutup NPR" });
  let kirim = 0;
  const hitung = (r) => {
    if (r.method() === "POST" && /\/actions$/.test(r.url())) kirim++;
  };
  page.on("request", hitung);
  await form1.locator("textarea[name=notes]").fill("Uji isian Close");
  await tombol.click();
  await page.waitForTimeout(800);
  page.off("request", hitung);
  await page.screenshot({
    path: path.join(OUT, `${label}-npr-close.png`),
    fullPage: true,
  });
  const adaTombolTutup = (await tombol.count()) === 1;
  // Langkah 1.2: dialog konfirmasi Tutup NPR.
  const kolom = form1.locator("input[placeholder]");
  await kolom.nth(2).fill(await kolom.nth(0).inputValue());
  await kolom.nth(3).fill(await kolom.nth(1).inputValue());
  let kirim2 = 0;
  const hitung2 = (r) => {
    if (r.method() === "POST" && /\/actions$/.test(r.url())) kirim2++;
  };
  page.on("request", hitung2);
  await tombol.click();
  const dialog = page.getByRole("dialog");
  await dialog.waitFor({ timeout: 3000 }).catch(() => {});
  const teksDialog = (await dialog.count()) ? await dialog.innerText() : "";
  await page.screenshot({
    path: path.join(OUT, `${label}-npr-konfirmasi.png`),
  });
  const nomor = (await page.locator("h1").first().innerText()).match(
    /NPR\/\d+\/\d+\/\d+/,
  )?.[0];
  const dialogBenar =
    !!nomor &&
    teksDialog.includes(nomor) &&
    /→/.test(teksDialog) &&
    /Durasi/.test(teksDialog) &&
    /Dihitung SLA\s*(Ya|Tidak)/.test(teksDialog);
  await dialog.getByRole("button", { name: "Kembali" }).click();
  await page.waitForTimeout(400);
  const catatanUtuh =
    (await form1.locator("textarea[name=notes]").inputValue()) ===
    "Uji isian Close";
  const tanpaPostKembali = kirim2 === 0;
  cek(
    dialogBenar,
    `Tutup NPR (${label}): dialog konfirmasi berisi No. NPR, Mulai → Kembali Online, durasi, Dihitung SLA`,
    teksDialog.replace(/\s+/g, " ").slice(0, 160),
  );
  cek(
    tanpaPostKembali && catatanUtuh && (await dialog.count()) === 0,
    `Tutup NPR (${label}): "Kembali" menutup dialog, isian utuh, tanpa POST`,
  );
  if (tutupSungguhan) {
    await tombol.click();
    await dialog.getByRole("button", { name: "Tutup NPR" }).click();
    await page.waitForTimeout(1500);
    cek(
      kirim2 === 1 &&
        (await page.getByText("NPR ini sudah ditutup").isVisible()),
      `Tutup NPR (${label}): konfirmasi mengirim dan NPR menjadi Closed`,
      `POST=${kirim2}`,
    );
  }
  page.off("request", hitung2);
  cek(
    !close.pending && !close.status && close.online > 0,
    `Tab Close (${label}): Kondisi Remote dan Pending oleh tersembunyi`,
    JSON.stringify(close),
  );
  cek(
    !eskalasi.pending && eskalasi.status,
    `Tab Eskalasi (${label}): Pending oleh tersembunyi, Kondisi Remote tetap`,
    JSON.stringify(eskalasi),
  );
  cek(
    adaTombolTutup && !nilaiOnline.replace(/\|/g, "").trim() && kirim === 0,
    `Tab Close (${label}): tombol "Tutup NPR", Kembali Online kosong, kirim tanpa Kembali Online ditolak browser`,
    `isi="${nilaiOnline}", POST=${kirim}`,
  );
}
// Langkah 1.3: menutup TT Gamas memakai pola yang sama dengan NPR.
async function cekTutupGamas(page, url, label, tutupSungguhan = false) {
  await page.goto(url);
  await page.locator("main form").last().waitFor();
  const form = page.locator("main form").last();
  const labelReport = () =>
    form
      .locator("span", { hasText: /^Report Teknisi/ })
      .first()
      .innerText();
  const sebelum = await labelReport();
  await form.getByRole("checkbox").click();
  await page.waitForTimeout(200);
  const sesudah = await labelReport();
  const tombol = form.getByRole("button", { name: "Tutup TT Gamas" });
  const adaTombol = (await tombol.count()) === 1;
  await form.locator("textarea[name=notes]").fill("Uji tutup Gamas");
  await form.locator("textarea[name=report]").fill("Report uji");
  const kirimGamas = { n: 0 };
  const hitung = (r) => {
    if (r.method() === "POST" && /\/gamas\/\d+\/actions$/.test(r.url()))
      kirimGamas.n++;
  };
  page.on("request", hitung);
  await tombol.click();
  const dialog = page.getByRole("dialog");
  await dialog.waitFor({ timeout: 3000 }).catch(() => {});
  const teks = (await dialog.count()) ? await dialog.innerText() : "";
  await page.screenshot({
    path: path.join(OUT, `${label}-gamas-konfirmasi.png`),
  });
  const nomor = (await page.locator("h1").first().innerText()).match(
    /GAMAS\/\d+\/\d+\/\d+/,
  )?.[0];
  await dialog.getByRole("button", { name: "Kembali" }).click();
  await page.waitForTimeout(400);
  const utuh =
    (await form.locator("textarea[name=report]").inputValue()) ===
      "Report uji" && (await dialog.count()) === 0;
  const tanpaPost = kirimGamas.n === 0;
  cek(
    /^Report Teknisi\s+Diisi saat menutup/.test(sebelum) &&
      /wajib untuk menutup/.test(sesudah) &&
      !/opsional/.test(sesudah) &&
      adaTombol,
    `Gamas (${label}): label Report Teknisi berubah saat Tutup dicentang, tombol "Tutup TT Gamas"`,
    `${sebelum} -> ${sesudah}`,
  );
  cek(
    !!nomor &&
      teks.includes(nomor) &&
      /→/.test(teks) &&
      /Site terdampak\s*\d+ site/.test(teks),
    `Gamas (${label}): dialog konfirmasi berisi No. Gamas, Mulai → Kembali Online, jumlah site`,
    teks.replace(/\s+/g, " ").slice(0, 160),
  );
  cek(
    utuh && tanpaPost,
    `Gamas (${label}): "Kembali" menutup dialog tanpa POST, isian utuh`,
  );
  if (tutupSungguhan) {
    await tombol.click();
    await dialog.getByRole("button", { name: "Tutup TT Gamas" }).click();
    await page.waitForTimeout(1500);
    cek(
      kirimGamas.n === 1 &&
        (await page.getByText("TT Gamas ini sudah ditutup").isVisible()),
      `Gamas (${label}): konfirmasi mengirim dan Gamas menjadi Closed`,
      `POST=${kirimGamas.n}`,
    );
  }
  page.off("request", hitung);
}
// Langkah 1.4: Nonaktifkan pengguna meminta konfirmasi. Uji ini tidak benar-benar
// menonaktifkan akun: hanya "Kembali" yang diklik.
async function cekNonaktifkanPengguna(page, label) {
  const username = `uji-nonaktif-${label}-${Date.now().toString(36)}`;
  const buat = await page.request.post(BASE + "/api/users", {
    headers: { Origin: BASE },
    data: {
      username,
      full_name: `Uji Nonaktif ${label}`,
      peran: "helpdesk",
      password: "UjiNonaktif-12345",
    },
  });
  await page.goto(BASE + "/pengguna");
  await page
    .getByRole("button", { name: `Aksi untuk ${username}` })
    .first()
    .waitFor();
  let kirim = 0;
  const hitung = (r) => {
    if (r.method() === "POST" && /\/api\/users\/\d+$/.test(r.url())) kirim++;
  };
  page.on("request", hitung);
  await page
    .getByRole("button", { name: `Aksi untuk ${username}` })
    .locator("visible=true")
    .first()
    .click();
  await page.getByRole("menuitem", { name: "Nonaktifkan" }).click();
  const dialog = page.getByRole("dialog");
  await dialog.waitFor({ timeout: 3000 }).catch(() => {});
  const teks = (await dialog.count()) ? await dialog.innerText() : "";
  const sebelumKembali = kirim;
  await dialog.getByRole("button", { name: "Kembali" }).click();
  await page.waitForTimeout(500);
  page.off("request", hitung);
  const tampilAktif = await page.getByText("Nonaktif", { exact: true }).count();
  cek(
    buat.ok() &&
      teks.includes(`Nonaktifkan akun @${username}?`) &&
      /tidak bisa masuk sampai diaktifkan kembali/.test(teks) &&
      sebelumKembali === 0 &&
      kirim === 0 &&
      (await dialog.count()) === 0,
    `Pengguna (${label}): Nonaktifkan membuka dialog, "Kembali" tanpa POST`,
    `POST=${kirim}, nonaktif di layar=${tampilAktif}`,
  );
}
// Langkah 2.1: kotak cari "Site ID atau Lokasi" sebagai isian pertama NPR Baru.
async function cekCariSite(page, label, pakaiKeyboard) {
  // Draf NPR Baru dari uji sebelumnya (tersimpan tiap detik) dibuang dulu.
  await page.goto(BASE + "/npr/baru");
  await page.evaluate(() => sessionStorage.clear());
  await page.goto(BASE + "/npr/baru");
  const cari = page.getByRole("combobox", { name: "Site ID atau Lokasi" });
  await cari.waitFor();
  await page.waitForFunction(
    () =>
      !document.querySelector("input[role=combobox]")?.hasAttribute("disabled"),
  );
  const pertama = await page.evaluate(
    () =>
      document
        .querySelector("form input, form button[role=combobox]")
        ?.getAttribute("aria-label") ?? "",
  );
  const lamaAda =
    (await page.getByRole("combobox", { name: "Customer" }).count()) +
    (await page.getByRole("combobox", { name: "Remote / Site ID" }).count());
  // Tombol submit apa pun labelnya (sejak F16: "Tetap buat NPR baru" bila
  // site masih punya NPR aktif).
  const simpan = page.locator("main form button[type=submit]");
  const awalNonaktif = await simpan.isDisabled();
  await cari.click();
  await cari.pressSequentially("SWM-010", { delay: 20 });
  const opsi = page.getByRole("option");
  await opsi.first().waitFor();
  const jumlah = await opsi.count();
  let namaSite;
  if (pakaiKeyboard) {
    await page.keyboard.press("ArrowDown");
    namaSite = (await opsi.nth(1).innerText()).split("\n")[0];
    await page.keyboard.press("Enter");
  } else {
    namaSite = (await opsi.nth(1).innerText()).split("\n")[0];
    await opsi.nth(1).click();
  }
  await page.waitForTimeout(300);
  const nilai = await cari.inputValue();
  const customer = await page.locator("dd[aria-label=Customer]").innerText();
  const jarkom = await page.locator("dd[aria-label=Jarkom]").innerText();
  const isiMain = await page.locator("main").innerText();
  const lokasi = namaSite.split("·")[1]?.trim() ?? "";
  await page.screenshot({
    path: path.join(OUT, `${label}-npr-baru-cari.png`),
    fullPage: true,
  });
  cek(
    pertama === "Site ID atau Lokasi" && lamaAda === 0,
    `NPR Baru (${label}): isian pertama "Site ID atau Lokasi", pilihan Customer dan Jarkom dihapus`,
    `pertama="${pertama}", pilihan lama=${lamaAda}`,
  );
  cek(
    awalNonaktif &&
      jumlah >= 2 &&
      nilai.includes("SWM-0102") &&
      customer.length > 2 &&
      /^(VSAT|M2M)$/.test(jarkom) &&
      lokasi &&
      isiMain.includes(lokasi) &&
      !(await simpan.isDisabled()),
    `NPR Baru (${label}): ketik sebagian Site ID, ${pakaiKeyboard ? "panah + Enter" : "ketuk hasil"} → Data Site, Customer, dan Jarkom terisi`,
    `${jumlah} hasil; ${nilai}; ${customer}; ${jarkom}`,
  );
  // Cari lewat lokasi dan nama customer; Esc menutup daftar.
  await page.getByRole("button", { name: "Hapus pilihan site" }).click();
  await cari.fill("ketapang");
  await opsi.first().waitFor();
  const lewatLokasi = await opsi.count();
  await cari.fill("tidak-ada-site-ini");
  const kosong = await page.getByText("Tidak ada site yang cocok.").isVisible();
  await cari.fill("ketapang");
  await page.keyboard.press("Escape");
  await page.waitForTimeout(300);
  const tertutup = (await opsi.count()) === 0;
  cek(
    lewatLokasi > 0 && kosong && tertutup && (await tanpaGeserHorizontal(page)),
    `NPR Baru (${label}): cari lewat lokasi, pesan bila tidak ada hasil, Esc menutup daftar, tanpa geser horizontal`,
    `${lewatLokasi} hasil "ketapang"`,
  );
}
// Langkah 2.2: peringatan di NPR Baru bila site masih punya NPR aktif.
async function cekPeringatanSiteAktif(page, label) {
  const master = await (await page.request.get(BASE + "/api/master")).json();
  const aktif = master.remotes.find((r) => r.npr_aktif > 0 && r.npr_aktif_id);
  const bersih = master.remotes.find((r) => !r.npr_aktif);
  // Draf NPR Baru dari uji sebelumnya (tersimpan tiap detik) dibuang dulu.
  await page.goto(BASE + "/npr/baru");
  await page.evaluate(() => sessionStorage.clear());
  await page.goto(BASE + "/npr/baru");
  const cari = page.getByRole("combobox", { name: "Site ID atau Lokasi" });
  await page.waitForFunction(
    () =>
      !document.querySelector("input[role=combobox]")?.hasAttribute("disabled"),
  );
  const pilihSite = async (site) => {
    await cari.fill(site.site_id);
    await page.getByRole("option").first().click();
    await page.waitForTimeout(300);
  };
  const peringatan = page.getByRole("status").filter({
    hasText: "Site ini masih punya NPR aktif",
  });
  await pilihSite(aktif);
  const teks = (await peringatan.count()) ? await peringatan.innerText() : "";
  const tautan = peringatan.getByRole("link", { name: aktif.npr_aktif_number });
  const href = (await tautan.count()) ? await tautan.getAttribute("href") : "";
  // F16: membuka NPR aktif jadi tombol utama; membuat NPR baru tetap bisa.
  const simpanAktif = await page
    .getByRole("button", { name: "Tetap buat NPR baru" })
    .isEnabled();
  const tombolBuka = await page
    .getByRole("button", { name: `Buka ${aktif.npr_aktif_number}` })
    .count();
  // Di laptop ketiga tombol sebaris, Buka NPR paling kanan.
  const kotakTombol = await Promise.all(
    ["Batal", "Tetap buat NPR baru", `Buka ${aktif.npr_aktif_number}`].map(
      (nama) =>
        page
          .locator("main form")
          .getByRole("button", { name: nama, exact: true })
          .boundingBox(),
    ),
  );
  const sebaris =
    label !== "laptop" ||
    (kotakTombol.every((k) => k && Math.abs(k.y - kotakTombol[0].y) < 2) &&
      kotakTombol[2].x > kotakTombol[1].x &&
      kotakTombol[1].x > kotakTombol[0].x);
  await page.screenshot({
    path: path.join(OUT, `${label}-npr-baru-peringatan.png`),
    fullPage: true,
  });
  await page.getByRole("button", { name: "Hapus pilihan site" }).click();
  await pilihSite(bersih);
  const adaPadaBersih = await peringatan.count();
  await pilihSite(aktif).catch(() => {});
  cek(
    teks.includes(aktif.npr_aktif_number) &&
      teks.includes("(") &&
      href === `/npr/${aktif.npr_aktif_id}` &&
      simpanAktif &&
      tombolBuka === 1 &&
      sebaris &&
      adaPadaBersih === 0,
    `NPR Baru (${label}): peringatan NPR aktif dengan tautan, tombol utama Buka NPR${label === "laptop" ? " (sebaris, paling kanan)" : ""}, Tetap buat NPR baru bisa; site tanpa NPR aktif tanpa peringatan`,
    teks.replace(/\s+/g, " ").slice(0, 120),
  );
  await tautan.click().catch(() => {});
  await page
    .waitForURL(new RegExp(`/npr/${aktif.npr_aktif_id}$`), { timeout: 3000 })
    .catch(() => {});
  cek(
    new RegExp(`/npr/${aktif.npr_aktif_id}$`).test(page.url()),
    `NPR Baru (${label}): tautan peringatan membuka NPR itu`,
    page.url().replace(BASE, ""),
  );
}
// Langkah 3.1: cari, filter, urutan, dan halaman daftar NPR tersimpan di alamat.
async function cekFilterAlamat(page, label) {
  // Sejak 7.3 /npr menyaring Aktif; uji ini butuh semua status dan halaman 2.
  await page.goto(BASE + "/npr?status=semua");
  await page.waitForSelector("table tbody tr, [data-kartu]");
  const cari = page.getByPlaceholder("Cari NPR, TT, Site, atau Lokasi");
  await cari.fill("ATM");
  await page.waitForTimeout(700);
  await page.getByRole("button", { name: /^Filter/ }).click();
  await page
    .getByRole("combobox")
    .filter({ hasText: "Semua Status" })
    .first()
    .click();
  await page.getByRole("option", { name: "Closed", exact: true }).click();
  await page.waitForTimeout(500);
  const kepalaMulai = page
    .locator("th", { hasText: "Mulai" })
    .locator("button");
  if (await kepalaMulai.count()) {
    await kepalaMulai.click();
    await page.waitForTimeout(500);
  }
  await page.getByRole("button", { name: "Halaman berikutnya" }).click();
  await page.waitForTimeout(600);
  const nomorAwal = (await nomorTabelNpr(page))[0];
  const alamatDaftar = new URL(page.url());
  const sortAwal = await page
    .locator("th[aria-sort]:not([aria-sort=none])")
    .first()
    .innerText()
    .catch(() => "");
  const sama = async (nama) => {
    const ok = {
      cari: (await cari.inputValue()) === "ATM",
      status: (await page.getByText("Status: Closed").count()) > 0,
      halaman: (await page.getByText(/^2 \/ \d+$/).count()) > 0,
      nomor: (await nomorTabelNpr(page))[0] === nomorAwal,
      sort:
        (await page
          .locator("th[aria-sort]:not([aria-sort=none])")
          .first()
          .innerText()
          .catch(() => "")) === sortAwal,
    };
    return { nama, ok, semua: Object.values(ok).every(Boolean) };
  };
  // Buka detail, lalu Back.
  await page.locator("table tbody tr").first().click();
  await page.waitForURL(/\/npr\/\d+$/);
  await page.goBack();
  await page.waitForSelector("table tbody tr");
  await page.waitForTimeout(600);
  const setelahBack = await sama("Back");
  await page.reload();
  await page.waitForSelector("table tbody tr");
  await page.waitForTimeout(600);
  const setelahF5 = await sama("F5");
  cek(
    alamatDaftar.searchParams.get("q") === "ATM" &&
      alamatDaftar.searchParams.get("status") === "CLOSED" &&
      alamatDaftar.searchParams.get("hal") === "2" &&
      alamatDaftar.searchParams.has("urut"),
    `Daftar NPR (${label}): cari, status, urutan, dan halaman tersimpan di alamat`,
    alamatDaftar.search,
  );
  cek(
    setelahBack.semua,
    `Daftar NPR (${label}): Back dari detail mengembalikan cari, status, urutan, dan halaman 2`,
    JSON.stringify(setelahBack.ok),
  );
  cek(
    setelahF5.semua,
    `Daftar NPR (${label}): F5 tetap di filter yang sama`,
    JSON.stringify(setelahF5.ok),
  );
  // Link lama dari Dashboard tetap bekerja.
  await page.goto(BASE + "/npr?kondisi=aktif");
  await page.waitForSelector("table tbody tr");
  const adaKondisi = (await page.locator("main").innerText()).includes("Aktif");
  const statusBarisAktif = await page.$$eval(
    "table tbody tr td:nth-child(5)",
    (e) => e.map((x) => x.textContent.trim()),
  );
  cek(
    adaKondisi &&
      statusBarisAktif.length > 0 &&
      !statusBarisAktif.includes("Closed"),
    `Daftar NPR (${label}): link lama /npr?kondisi=aktif tetap jalan`,
    `${statusBarisAktif.length} baris`,
  );
}
// Langkah 3.2: cari dan filter di TT, Gamas, Customer, Remote, Laporan SLA, dan
// Pengguna tersimpan di alamat, jadi bertahan setelah pindah halaman lalu Back
// dan setelah F5.
async function cekFilterHalamanLain(page, label) {
  const bulanLaluUji = (() => {
    const d = new Date(Date.now() + 7 * 3600e3);
    d.setUTCDate(1);
    d.setUTCMonth(d.getUTCMonth() - 1);
    return d.toISOString().slice(0, 7);
  })();
  const halaman = [
    ["TT", "/tt", "TT-", "q"],
    ["Gamas", "/gamas", "GAMAS", "q"],
    ["Customer", "/customer", "Swasta", "q"],
    ["Remote", "/remote?customer=1", "SWM", "q"],
    ["Laporan SLA", "/sla?bulan=" + bulanLaluUji, "SWM", "q"],
    ["Pengguna", "/pengguna", "admin", "q"],
  ];
  for (const [nama, alamat, kata] of halaman) {
    await page.goto(BASE + alamat);
    const cari = page
      .locator("input[placeholder^='Cari']")
      .locator("visible=true")
      .first();
    await cari.waitFor();
    await page.waitForTimeout(500);
    await cari.fill(kata);
    await page.waitForTimeout(500);
    const urlFilter = new URL(page.url());
    // Pindah ke Dashboard (pushState), lalu Back.
    await page.evaluate(() => {
      history.pushState(null, "", "/");
      dispatchEvent(new PopStateEvent("popstate"));
    });
    await page.locator("h2", { hasText: "NPR Aktif" }).waitFor();
    await page.goBack();
    await cari.waitFor();
    await page.waitForTimeout(500);
    const setelahBack = await cari.inputValue();
    await page.reload();
    const cari2 = page
      .locator("input[placeholder^='Cari']")
      .locator("visible=true")
      .first();
    await cari2.waitFor();
    await page.waitForTimeout(500);
    const setelahF5 = await cari2.inputValue();
    const parameterLama =
      nama === "Remote"
        ? urlFilter.searchParams.get("customer") === "1"
        : nama === "Laporan SLA"
          ? urlFilter.searchParams.get("bulan") === bulanLaluUji
          : true;
    cek(
      urlFilter.searchParams.get("q") === kata &&
        parameterLama &&
        setelahBack === kata &&
        setelahF5 === kata,
      `${nama} (${label}): cari tersimpan di alamat, bertahan setelah Back dan F5`,
      `${urlFilter.search}; Back="${setelahBack}"; F5="${setelahF5}"`,
    );
  }
}
// Langkah 3.3: nomor dokumen di tabel (laptop) dan kartu (HP) adalah tautan <a href>.
// Langkah 5.1: label tampilan untuk nilai yang tersimpan; nilai kirim tetap.
async function cekLabelJenis(page, urlNpr) {
  await page.goto(urlNpr);
  await page.evaluate(() => sessionStorage.clear());
  await page.goto(urlNpr);
  const catatan = page.locator("textarea[name=notes]").first();
  await catatan.waitFor();
  const teks = await page.locator("main").innerText();
  cek(
    teks.includes("NPR Dibuat") && !teks.includes("Create NPR"),
    'Riwayat NPR: "NPR Dibuat", bukan "Create NPR"',
  );
  await page.getByRole("combobox", { name: "Kondisi Remote" }).click();
  const pilihan = await page.getByRole("option").allInnerTexts();
  cek(
    pilihan.includes("Lainnya") && !pilihan.includes("Other"),
    'Pilihan Kondisi Remote memakai "Lainnya"',
    pilihan.join(", "),
  );
  const grup = await page.getByRole("group").allInnerTexts();
  cek(
    grup.length === 2 &&
      grup[0].startsWith("Gangguan") &&
      grup[0].includes("Remote Idle") &&
      grup[1].startsWith("Pekerjaan") &&
      grup[1].includes("Lainnya"),
    "Kondisi Remote: grup Gangguan dan Pekerjaan",
    grup.map((g) => g.replaceAll("\n", ", ")).join(" | "),
  );
  await page.getByRole("option", { name: "Lainnya" }).click();
  await catatan.fill("Uji label Lainnya");
  // Permintaan ditahan dan dijawab tiruan supaya NPR uji tidak berubah.
  let badan = null;
  const awalKonsol = galatKonsol.length;
  await page.route("**/api/nprs/*/actions", (r) => {
    badan = r.request().postDataJSON();
    return r.fulfill({
      status: 400,
      contentType: "application/json",
      body: JSON.stringify({ message: "tiruan" }),
    });
  });
  await page.getByRole("button", { name: "Simpan Tindakan" }).click();
  await page.waitForTimeout(600);
  await page.unroute("**/api/nprs/*/actions");
  galatKonsol.splice(awalKonsol);
  cek(
    badan?.remote_status === "Other",
    'Pilih "Lainnya": yang dikirim ke server tetap "Other"',
    JSON.stringify(badan?.remote_status),
  );
  await page.evaluate(() => sessionStorage.clear());
}

// Langkah 5.2: satu label Kondisi Remote di NPR Baru, dengan grup dan hint Jarkom.
async function cekKondisiNprBaru(page) {
  await page.goto(BASE + "/npr/baru");
  await page.evaluate(() => sessionStorage.clear());
  await page.goto(BASE + "/npr/baru");
  const pilih = page.getByRole("combobox", { name: "Kondisi Remote" });
  await pilih.waitFor();
  const lama = await page.getByText("Jenis Gangguan", { exact: true }).count();
  await pilih.click();
  const grup = await page.getByRole("group").allInnerTexts();
  await page.keyboard.press("Escape");
  const hint = await page.getByText("Jenis jaringan: VSAT atau M2M").count();
  cek(
    lama === 0 &&
      grup.length === 2 &&
      grup[0].startsWith("Gangguan") &&
      grup[1].startsWith("Pekerjaan") &&
      hint === 1,
    "NPR Baru: Kondisi Remote dengan grup Gangguan dan Pekerjaan, hint Jarkom",
    `${grup.length} grup, hint ${hint}`,
  );
  await page.evaluate(() => sessionStorage.clear());
}

// Langkah 5.3: satu nama "Site Terdampak" dan contoh isian di form Remote dan Customer.
async function cekNamaSiteDanContoh(page) {
  await page.goto(BASE + "/gamas");
  await page.evaluate(() => sessionStorage.clear());
  await page.goto(BASE + "/gamas");
  await page
    .getByRole("button", { name: /TT Gamas Baru/ })
    .first()
    .click();
  const dialogGamas = page.getByRole("dialog");
  await dialogGamas.locator("textarea").first().waitFor();
  const isi = await dialogGamas.innerText();
  cek(
    isi.includes("Site Terdampak") && !isi.includes("Remote Terdampak"),
    'Gamas Baru: "Site Terdampak", tanpa "Remote Terdampak"',
  );
  await page.keyboard.press("Escape");
  await page.goto(BASE + "/remote");
  await page.getByRole("button", { name: "Tambah Remote" }).first().click();
  const dialog = page.getByRole("dialog");
  const siteId = dialog.locator("input[name=site_id]");
  const awal = await siteId.getAttribute("placeholder");
  await dialog.getByRole("combobox", { name: "Customer" }).click();
  const opsi = page.getByRole("option").last();
  const namaCustomer = (await opsi.innerText()).trim();
  await opsi.click();
  const kode = await page.evaluate(async (nama) => {
    const r = await fetch("/api/master");
    const d = await r.json();
    return d.customers.find((c) => c.name === nama)?.code ?? "";
  }, namaCustomer);
  const sesudah = await siteId.getAttribute("placeholder");
  const warna = await dialog
    .locator("input[name=site_id], input[name=ip_lan]")
    .evaluateAll((els) =>
      els.map((e) => getComputedStyle(e, "::placeholder").color),
    );
  cek(
    awal === "Mis. BSK-0404" &&
      !!kode &&
      kode !== "BSK" &&
      sesudah === `Mis. ${kode}-0404` &&
      warna.length === 2 &&
      warna[0] === warna[1],
    "Tambah Remote: contoh Site ID mengikuti customer; warna placeholder IP sama",
    `${awal} -> ${sesudah}; ${warna.join(" / ")}`,
  );
  await page.keyboard.press("Escape");
  await page.goto(BASE + "/customer");
  await page.getByRole("button", { name: "Tambah Customer" }).first().click();
  const d2 = page.getByRole("dialog");
  const contoh = [
    await d2.locator("input[name=code]").getAttribute("placeholder"),
    await d2.locator("input[name=name]").getAttribute("placeholder"),
  ];
  cek(
    contoh[0] === "Mis. BSK" && contoh[1] === "Mis. Bank Baskara",
    "Tambah Customer: contoh tidak memakai nama bank sungguhan",
    contoh.join(" / "),
  );
  await page.keyboard.press("Escape");
}

// Langkah 6.2: penanda status (kotak + teks) dan angka utama ringkasan seragam.
async function cekPenandaSeragam(page) {
  await page.setViewportSize({ width: 1366, height: 820 });
  const ukuran = async (url, tunggu) => {
    await page.goto(BASE + url);
    await page.locator(tunggu).first().waitFor();
    await page.waitForTimeout(500);
    return page.evaluate(() => {
      const angka = [
        ...document.querySelectorAll("[data-testid=angka-utama]"),
      ].map((e) => getComputedStyle(e).fontSize);
      const barisAngka = [
        ...new Set(
          [...document.querySelectorAll("[data-testid=angka-utama]")].map((e) =>
            Math.round(e.getBoundingClientRect().top),
          ),
        ),
      ].length;
      const penanda = [...document.querySelectorAll("[data-testid=penanda]")]
        .filter((e) => e.getBoundingClientRect().width > 0)
        .map((e) => ({
          teks: e.textContent.trim(),
          kotak: Math.round(e.firstElementChild.getBoundingClientRect().width),
          tinggi: Math.round(e.getBoundingClientRect().height),
        }));
      return { angka, penanda, barisAngka };
    });
  };
  const dash = await ukuran("/", "[data-testid=angka-utama]");
  const sla = await ukuran("/sla", "[data-testid=angka-utama]");
  const tt = await ukuran("/tt", "table tbody tr");
  const gamas = await ukuran("/gamas", "table tbody tr");
  const sama = (a) => a.length > 0 && a.every((x) => x === a[0]);
  cek(
    sama([...dash.angka, ...sla.angka]) &&
      dash.barisAngka === 1 &&
      sla.barisAngka === 1 &&
      dash.angka.length === 4 &&
      sla.angka.length === 5,
    "Ringkasan Dashboard dan Laporan SLA (1366 px): angka utama sama besar dan sebaris",
    `Dashboard ${dash.angka[0]} x${dash.angka.length}; SLA ${sla.angka[0]} x${sla.angka.length}`,
  );
  const menunggu = (x) => x.penanda.filter((p) => p.teks === "Menunggu Report");
  const semuaPenanda = [...menunggu(tt), ...menunggu(gamas), ...sla.penanda];
  cek(
    menunggu(tt).length > 0 &&
      menunggu(gamas).length > 0 &&
      sla.penanda.length > 0 &&
      semuaPenanda.every((p) => p.kotak === 8) &&
      [...menunggu(tt), ...menunggu(gamas)].every((p) => p.tinggi <= 24),
    "Penanda status: Menunggu Report (TT, Gamas) dan capaian SLA memakai kotak + teks yang sama; Menunggu Report satu baris",
    `TT ${menunggu(tt).length}, Gamas ${menunggu(gamas).length}, SLA ${sla.penanda.length}; kotak ${[...new Set(semuaPenanda.map((p) => p.kotak))].join(",")} px; tinggi Menunggu Report ${[...new Set([...menunggu(tt), ...menunggu(gamas)].map((p) => p.tinggi))].join(",")} px`,
  );
}

// Langkah 6.3: Open berongga, Eskalasi dan Ditangani berisi (bentuk, bukan hanya warna).
async function cekBentukStatus(page) {
  await page.setViewportSize({ width: 1366, height: 820 });
  await page.goto(BASE + "/");
  await page.locator("[data-testid=tanda-status]").first().waitFor();
  const hasil = await page.evaluate(() => {
    const ambil = (teks) => {
      const e = [...document.querySelectorAll("[data-testid=tanda-status]")]
        .filter((t) => t.parentElement.textContent.trim() === teks)
        .find((t) => t.getBoundingClientRect().width > 0);
      if (!e) return null;
      const c = getComputedStyle(e);
      return {
        garis: parseFloat(c.borderTopWidth),
        isi: c.backgroundColor,
        lebar: Math.round(e.getBoundingClientRect().width),
      };
    };
    return { open: ambil("Open"), eskalasi: ambil("Eskalasi") };
  });
  const { open, eskalasi } = hasil;
  cek(
    !!open &&
      !!eskalasi &&
      open.garis > 0 &&
      open.isi === "rgb(255, 255, 255)" &&
      eskalasi.garis === 0 &&
      eskalasi.isi !== "rgb(255, 255, 255)" &&
      open.lebar === eskalasi.lebar,
    "Status: Open berupa kotak berongga, Eskalasi kotak berisi, ukuran sama",
    JSON.stringify(hasil),
  );
}

// Langkah 6.4: dengan huruf 14/13 px, isi sel tabel tidak meluber dan tabel
// tidak perlu digeser ke samping di layar laptop 1366x820.
async function cekTidakTerpotong(page) {
  await page.setViewportSize({ width: 1366, height: 820 });
  const halaman = [
    "/",
    "/npr?status=semua",
    "/tt",
    "/gamas",
    "/customer",
    "/remote",
    "/sla",
    "/pengguna",
  ];
  const masalah = [];
  for (const url of halaman) {
    await page.goto(BASE + url);
    await page.locator("table tbody tr").first().waitFor();
    await page.waitForTimeout(400);
    const temuan = await page.evaluate(() => {
      const hasil = [];
      for (const t of document.querySelectorAll("table")) {
        if (!t.getBoundingClientRect().width) continue;
        const bungkus = t.parentElement;
        if (bungkus.scrollWidth > bungkus.clientWidth + 1)
          hasil.push(`tabel ${bungkus.scrollWidth}>${bungkus.clientWidth}`);
        for (const c of t.querySelectorAll("th, td")) {
          if (!c.getBoundingClientRect().width) continue;
          if (c.scrollWidth > c.clientWidth + 1)
            hasil.push(
              `"${c.innerText.trim().split("\n")[0].slice(0, 30)}" ${c.scrollWidth}>${c.clientWidth}`,
            );
        }
      }
      return hasil;
    });
    for (const t of temuan) masalah.push(`${url}: ${t}`);
  }
  cek(
    masalah.length === 0,
    "Huruf 14/13 px (1366 px): isi sel tidak meluber, tabel tanpa geser samping",
    masalah.length
      ? masalah.slice(0, 6).join("; ")
      : `${halaman.length} halaman`,
  );
  const ukuran = await page.evaluate(() => {
    const ambil = (sel) => {
      const e = [...document.querySelectorAll(sel)].find(
        (x) => x.getBoundingClientRect().width,
      );
      return e ? getComputedStyle(e).fontSize : "";
    };
    return {
      isi: ambil("table tbody td"),
      kedua: ambil("table tbody td .text-xs"),
      sidebar: ambil("aside .uppercase, nav .uppercase"),
    };
  });
  cek(
    ukuran.isi === "14px" &&
      ukuran.kedua === "13px" &&
      ukuran.sidebar === "12px",
    "Ukuran huruf: isi tabel 14 px, baris kedua 13 px, label grup sidebar 12 px",
    JSON.stringify(ukuran),
  );
}

// Langkah 7.2: ubah telepon PIC lewat dialog Ubah Remote, lalu nilai baru
// tampil di daftar Remote dan di Data Site detail NPR aktif site itu.
async function cekUbahRemote(page, label, urutan, nomorBaru) {
  await page.goto(BASE + "/remote");
  await page
    .locator("table tbody tr, ul li")
    .filter({ visible: true })
    .first()
    .waitFor();
  const r = await page.evaluate(async (i) => {
    const d = await (await fetch("/api/master")).json();
    return d.remotes.filter((x) => x.npr_aktif_id)[i];
  }, urutan);
  await page.goto(BASE + "/remote?q=" + encodeURIComponent(r.site_id));
  await page.getByRole("button", { name: `Ubah ${r.site_id}` }).click();
  const dialog = page.getByRole("dialog");
  await dialog.locator("input[name=pic_phone]").waitFor();
  const isiDialog = await dialog.innerText();
  const terkunci = await dialog.getByTestId("nilai-terkunci").allInnerTexts();
  const awal = await dialog.locator("input[name=pic_phone]").inputValue();
  const siteBisaDiketik = await dialog.locator("input[name=site_id]").count();
  await page.waitForTimeout(400); // animasi buka dialog selesai
  await page.screenshot({ path: path.join(OUT, `${label}-ubah-remote.png`) });
  await dialog.locator("input[name=pic_phone]").fill(nomorBaru);
  await dialog.getByRole("button", { name: "Simpan" }).click();
  await dialog.waitFor({ state: "hidden", timeout: 5000 });
  const diDaftar = page.locator(`a[href="tel:${nomorBaru}"]`).filter({
    visible: true,
  });
  await diDaftar.first().waitFor({ timeout: 5000 });
  await page.goto(BASE + "/npr/" + r.npr_aktif_id);
  const diNpr = page
    .locator(`a[href="tel:${nomorBaru}"]`)
    .filter({ visible: true });
  await diNpr.first().waitFor({ timeout: 5000 });
  cek(
    isiDialog.includes(`Ubah Remote ${r.site_id}`) &&
      isiDialog.includes("PDF yang sudah diunduh tidak berubah") &&
      terkunci.length === 2 &&
      terkunci.every((t) =>
        t.includes("Tidak bisa diubah karena riwayat NPR memakai nilai ini"),
      ) &&
      terkunci[1].includes(r.site_id) &&
      siteBisaDiketik === 0 &&
      awal === r.pic_phone,
    `Ubah Remote (${label}): Customer dan Site ID terkunci, isian berisi nilai sekarang`,
    `${r.site_id}; telepon awal ${awal}`,
  );
  cek(
    (await diDaftar.count()) > 0 && (await diNpr.count()) > 0,
    `Ubah Remote (${label}): telepon PIC baru tampil di daftar Remote dan Data Site NPR`,
    `${r.pic_phone} -> ${nomorBaru}, /npr/${r.npr_aktif_id}`,
  );
}

// Langkah 7.2: ubah nama customer lewat tombol di baris (tanpa pindah ke
// Remote), kode terkunci; nama dikembalikan supaya uji lain tidak terganggu.
async function cekUbahCustomer(page) {
  await page.goto(BASE + "/customer");
  await page.locator("table tbody tr").first().waitFor();
  const c = await page.evaluate(async () => {
    const d = await (await fetch("/api/master")).json();
    return d.customers[0];
  });
  const ubahNama = async (dari, ke) => {
    await page.getByRole("button", { name: `Ubah ${dari}` }).click();
    const dialog = page.getByRole("dialog");
    const input = dialog.locator("input[name=name]");
    await input.waitFor();
    const info = {
      awal: await input.inputValue(),
      kode: await dialog.getByTestId("nilai-terkunci").innerText(),
      kodeBisaDiketik: await dialog.locator("input[name=code]").count(),
      alamat: new URL(page.url()).pathname,
    };
    await input.fill(ke);
    await dialog.getByRole("button", { name: "Simpan" }).click();
    await dialog.waitFor({ state: "hidden", timeout: 5000 });
    await page
      .locator("table tbody td", { hasText: new RegExp(`^${ke}$`) })
      .waitFor({ timeout: 5000 });
    return info;
  };
  const baru = `${c.name} Ubah`;
  const info = await ubahNama(c.name, baru);
  await ubahNama(baru, c.name);
  cek(
    info.awal === c.name &&
      info.kode.includes(c.code) &&
      info.kode.includes("Tidak bisa diubah") &&
      info.kodeBisaDiketik === 0 &&
      info.alamat === "/customer",
    "Ubah Customer (laptop): kode terkunci, nama baru tampil di daftar, tetap di halaman Customer",
    `${c.code}: ${c.name} -> ${baru} -> ${c.name}`,
  );
}

// Langkah 7.3: /npr terbuka dengan saringan Aktif; "semua status" tersimpan
// di alamat sehingga detail lalu Back, dan F5, tidak mengembalikannya ke Aktif.
async function cekNprAktifBawaan(page) {
  const jumlahDiLayar = async () => {
    const t = await page
      .getByText(/^\d+ NPR( sesuai filter)?$/)
      .first()
      .innerText();
    return Number(t.match(/^\d+/)[0]);
  };
  const total = await page.evaluate(async () => {
    const ambil = async (q) =>
      (await (await fetch("/api/nprs?halaman=1&per=10" + q)).json()).total;
    return { semua: await ambil(""), aktif: await ambil("&status=AKTIF") };
  });
  await page.goto(BASE + "/npr");
  await page.locator("table tbody tr").first().waitFor();
  await page.waitForTimeout(400);
  const chipAktif = page.getByRole("button", {
    name: "Hapus filter Status: Aktif",
    exact: true,
  });
  const awal = {
    chip: await chipAktif.count(),
    jumlah: await jumlahDiLayar(),
    closed: await page
      .locator("table tbody td", { hasText: /^Closed$/ })
      .count(),
    alamat: new URL(page.url()).search,
  };
  await chipAktif.click();
  await page.waitForFunction(() => location.search.includes("status=semua"));
  await page.waitForTimeout(500);
  const sesudahHapus = {
    jumlah: await jumlahDiLayar(),
    alamat: new URL(page.url()).search,
  };
  await page.locator("table tbody a[href^='/npr/']").first().click();
  await page.waitForURL(/\/npr\/\d+$/);
  await page.goBack();
  await page.locator("table tbody tr").first().waitFor();
  await page.waitForTimeout(500);
  const sesudahBack = {
    jumlah: await jumlahDiLayar(),
    alamat: new URL(page.url()).search,
  };
  await page.reload();
  await page.locator("table tbody tr").first().waitFor();
  await page.waitForTimeout(500);
  const sesudahF5 = await jumlahDiLayar();
  cek(
    awal.chip === 1 &&
      awal.alamat === "" &&
      awal.jumlah === total.aktif &&
      awal.closed === 0 &&
      total.aktif < total.semua,
    "Daftar NPR: /npr terbuka dengan saringan Aktif (chip, tanpa NPR Closed)",
    `${awal.jumlah} dari ${total.semua} NPR, Closed di layar ${awal.closed}`,
  );
  cek(
    sesudahHapus.jumlah === total.semua &&
      sesudahHapus.alamat.includes("status=semua") &&
      sesudahBack.jumlah === total.semua &&
      sesudahBack.alamat.includes("status=semua") &&
      sesudahF5 === total.semua,
    "Daftar NPR: hapus chip Aktif = semua status, bertahan setelah detail lalu Back dan F5",
    `hapus ${sesudahHapus.jumlah} (${sesudahHapus.alamat}); Back ${sesudahBack.jumlah}; F5 ${sesudahF5}`,
  );
  // Kartu Dashboard tidak berubah: tanpa chip status tambahan.
  await page.goto(BASE + "/npr?kondisi=kritis");
  await page.locator("table tbody tr").first().waitFor();
  const chipKondisi = await page
    .getByRole("button", { name: /^Hapus filter / })
    .allInnerTexts();
  const labelChip = await page.evaluate(() =>
    [...document.querySelectorAll("button[aria-label^='Hapus filter ']")].map(
      (b) => b.getAttribute("aria-label"),
    ),
  );
  cek(
    chipKondisi.length === 1 &&
      labelChip[0] === "Hapus filter Aktif Lebih dari 48 Jam",
    "Daftar NPR dari kartu Dashboard (?kondisi=): tanpa chip status tambahan",
    labelChip.join(", "),
  );
}

// Langkah 7.4: pintasan "/" (fokus ke cari) dan "N" (NPR Baru); tidak
// bereaksi di isian, textarea, dialog, atau bersama Alt/Ctrl/Meta.
async function cekPintasan(page, urlNpr) {
  const lokasi = () => new URL(page.url()).pathname;
  // 1. "/" di daftar NPR memfokuskan kotak cari; "n" di kotak cari tetap teks.
  await page.goto(BASE + "/npr");
  await page.locator("table tbody tr").first().waitFor();
  await page.locator("h1").first().click();
  await page.keyboard.press("/");
  const fokusCari = await page.evaluate(
    () => document.activeElement?.hasAttribute("data-pintasan-cari") ?? false,
  );
  await page.keyboard.type("n");
  await page.waitForTimeout(300);
  const nilaiCari = await page
    .getByPlaceholder("Cari NPR, TT, Site, atau Lokasi")
    .inputValue();
  const tetapDiDaftar = lokasi() === "/npr";
  cek(
    fokusCari && nilaiCari === "n" && tetapDiDaftar,
    'Pintasan "/" di daftar NPR memfokuskan cari; mengetik "n" di sana tidak pindah halaman',
    `fokus=${fokusCari}, isi="${nilaiCari}", ${lokasi()}`,
  );
  // 2. "N" di Dashboard membuka NPR Baru; Alt+N tidak.
  await page.goto(BASE + "/");
  await page.locator("h1").first().waitFor();
  await page.locator("h1").first().click();
  await page.keyboard.press("Alt+n");
  await page.waitForTimeout(300);
  const denganAlt = lokasi();
  await page.keyboard.press("n");
  await page.waitForURL(/\/npr\/baru$/, { timeout: 4000 }).catch(() => {});
  cek(
    denganAlt === "/" && lokasi() === "/npr/baru",
    'Pintasan "N" di Dashboard membuka NPR Baru; Alt+N tidak',
    `Alt+N -> ${denganAlt}; N -> ${lokasi()}`,
  );
  // 3. "n" di kotak catatan form tindakan tidak pindah halaman.
  await page.goto(urlNpr);
  await page.evaluate(() => sessionStorage.clear());
  await page.goto(urlNpr);
  const catatan = page.locator("textarea[name=notes]").first();
  await catatan.waitFor();
  await catatan.click();
  await page.keyboard.type("n");
  await page.waitForTimeout(300);
  const isiCatatan = await catatan.inputValue();
  const tetapDiDetail = page.url() === urlNpr;
  await catatan.fill("");
  await page.evaluate(() => sessionStorage.clear());
  // 4. Dialog terbuka (Tambah Remote): "n" dan "/" tidak bereaksi.
  await page.goto(BASE + "/remote");
  await page.getByRole("button", { name: "Tambah Remote" }).first().click();
  const dialog = page.getByRole("dialog");
  await dialog.getByRole("heading", { name: "Tambah Remote" }).click();
  await page.keyboard.press("n");
  await page.keyboard.press("/");
  await page.waitForTimeout(300);
  const dialogTetap =
    lokasi() === "/remote" &&
    (await dialog.isVisible()) &&
    !(await page.evaluate(
      () => document.activeElement?.hasAttribute("data-pintasan-cari") ?? false,
    ));
  await page.keyboard.press("Escape");
  cek(
    isiCatatan === "n" && tetapDiDetail && dialogTetap,
    'Pintasan tidak bereaksi saat mengetik "n" di catatan atau saat dialog terbuka',
    `catatan="${isiCatatan}", detail=${tetapDiDetail}, dialog=${dialogTetap}`,
  );
  // 5. Daftar pintasan di menu akun.
  await page.getByRole("button", { name: "Menu akun" }).click();
  const daftar = await page.getByTestId("daftar-pintasan").innerText();
  await page.keyboard.press("Escape");
  cek(
    /Pintasan keyboard/.test(daftar) &&
      /Cari di daftar\s*\//.test(daftar) &&
      /NPR Baru\s*N/.test(daftar),
    "Menu akun menampilkan daftar pintasan keyboard",
    daftar.replaceAll("\n", " | "),
  );
}

// Critique ulang F1: mencari NPR Closed di /npr (saringan Aktif bawaan) memberi
// petunjuk dan tombol "Cari di semua status"; tombol empty state tidak lagi
// menghapus kata kunci.
async function cekCariLuarSaringan(page) {
  const kotak = () => page.getByPlaceholder("Cari NPR, TT, Site, atau Lokasi");
  const closed = await page.evaluate(async () => {
    const d = await (
      await fetch("/api/nprs?halaman=1&per=10&status=CLOSED")
    ).json();
    return d.rows[0].number;
  });
  await page.goto(BASE + "/npr");
  await page.locator("table tbody tr").first().waitFor();
  await kotak().fill(closed);
  const tombolSemua = page.getByRole("button", {
    name: "Cari di semua status",
  });
  await tombolSemua.waitFor({ timeout: 5000 });
  const petunjuk = await page
    .getByText(/NPR berstatus lain yang cocok/)
    .innerText();
  await tombolSemua.click();
  await page
    .locator("table tbody td", { hasText: closed })
    .first()
    .waitFor({ timeout: 5000 });
  const sesudah = {
    alamat: new URL(page.url()).search,
    kataKunci: await kotak().inputValue(),
    baris: await page.locator("table tbody tr").count(),
  };
  cek(
    petunjuk.includes("Tidak ada NPR aktif yang cocok") &&
      petunjuk.includes("Ada 1 NPR berstatus lain yang cocok") &&
      sesudah.alamat.includes("status=semua") &&
      sesudah.kataKunci === closed &&
      sesudah.baris === 1,
    "Cari NPR Closed dengan saringan Aktif: petunjuk dan tombol Cari di semua status, kata kunci tetap",
    `${closed}; ${sesudah.alamat}; ${sesudah.baris} baris`,
  );
  // Tanpa hasil di status mana pun: "Hapus Semua Filter" menghapus chip saja,
  // lalu "Hapus pencarian" mengosongkan kata kunci.
  await page.goto(BASE + "/npr?customer=1&q=zzz-tidak-ada");
  await page.getByRole("button", { name: "Hapus Semua Filter" }).click();
  await page.waitForTimeout(600);
  const setelahHapus = {
    kataKunci: await kotak().inputValue(),
    chip: await page.getByRole("button", { name: /^Hapus filter / }).count(),
  };
  await page.getByRole("button", { name: "Hapus pencarian" }).last().click();
  await page.locator("table tbody tr").first().waitFor({ timeout: 5000 });
  const akhir = await kotak().inputValue();
  cek(
    setelahHapus.kataKunci === "zzz-tidak-ada" &&
      setelahHapus.chip === 0 &&
      akhir === "",
    "Empty state daftar NPR: Hapus Semua Filter mempertahankan kata kunci, Hapus pencarian mengosongkannya",
    `${JSON.stringify(setelahHapus)}; akhir="${akhir}"`,
  );
}

// Critique ulang F41: daftar TT dibuka dengan saringan Aktif (NPR belum Closed);
// mencari TT dengan NPR Closed memberi petunjuk dan tombol "Cari di semua status".
async function cekTtAktifBawaan(page) {
  const kotak = () => page.getByPlaceholder("Cari TT, NPR, Site, atau Teknisi");
  const tt = await page.evaluate(async () => {
    const d = await (await fetch("/api/tickets")).json();
    const tutup = d.rows.filter((t) => t.npr_status === "CLOSED");
    return {
      semua: d.rows.length,
      aktif: d.rows.length - tutup.length,
      tutup: tutup.map((t) => t.number),
    };
  });
  const jumlahDiLayar = async () => {
    const t = await page
      .getByText(/^\d+ TT( sesuai filter)?$/)
      .first()
      .innerText();
    return Number(t.match(/^\d+/)[0]);
  };
  await page.goto(BASE + "/tt");
  await page.locator("main h1").waitFor();
  await page.waitForFunction(() => !document.body.innerText.includes("Memuat"));
  await page.waitForTimeout(400);
  const chipAktif = page.getByRole("button", {
    name: "Hapus filter Status NPR: Aktif",
    exact: true,
  });
  const awal = {
    chip: await chipAktif.count(),
    jumlah: await jumlahDiLayar(),
  };
  await chipAktif.click();
  await page.waitForFunction(() => location.search.includes("status=semua"));
  await page.waitForTimeout(400);
  const semua = await jumlahDiLayar();
  cek(
    tt.tutup.length > 0 &&
      awal.chip === 1 &&
      awal.jumlah === tt.aktif &&
      semua === tt.semua,
    "Daftar TT dibuka dengan saringan Status NPR: Aktif; chip dihapus menjadi semua status di alamat",
    `awal ${awal.jumlah} (aktif ${tt.aktif}), semua ${semua} (${tt.semua}); TT dengan NPR Closed ${tt.tutup.length}`,
  );
  // Mencari TT dengan NPR Closed saat saringan Aktif.
  const nomor = tt.tutup[0];
  await page.goto(BASE + "/tt");
  await page.locator("main h1").waitFor();
  await kotak().fill(nomor);
  const tombolSemua = page.getByRole("button", {
    name: "Cari di semua status",
  });
  await tombolSemua.waitFor({ timeout: 5000 }).catch(() => {});
  const petunjuk = (await tombolSemua.count())
    ? await page.getByText(/TT lain yang cocok/).innerText()
    : "";
  await tombolSemua.click().catch(() => {});
  await page
    .locator("table tbody td", { hasText: nomor })
    .first()
    .waitFor({ timeout: 5000 })
    .catch(() => {});
  const sesudah = {
    alamat: new URL(page.url()).search,
    kataKunci: await kotak().inputValue(),
    baris: await page.locator("table tbody tr").count(),
  };
  cek(
    petunjuk.includes("Tidak ada TT dengan NPR aktif yang cocok") &&
      petunjuk.includes("Ada 1 TT lain yang cocok") &&
      sesudah.alamat.includes("status=semua") &&
      sesudah.kataKunci === nomor &&
      sesudah.baris === 1,
    "Cari TT dengan NPR Closed saat saringan Aktif: petunjuk dan tombol Cari di semua status, kata kunci tetap",
    `${nomor}; ${sesudah.alamat}; ${sesudah.baris} baris`,
  );
}

// F21: detail NPR dan TT Gamas yang tidak ditemukan menampilkan pesan dari
// server beserta tombol "Coba lagi" dan "Kembali ke daftar …".
// F29: nilai Durasi di ringkasan detail NPR aktif berwarna seperti di daftar
// NPR dan Dashboard (merah bila lebih dari 48 jam).
async function cekDetailTidakDitemukanDanDurasi(page) {
  await page.setViewportSize({ width: 1366, height: 820 });
  const kasus = [
    {
      jenis: "NPR",
      alamat: "/npr/99999",
      api: "/api/nprs/99999",
      judul: "NPR tidak ditemukan.",
      kembali: "Kembali ke daftar NPR",
      tujuan: "/npr",
    },
    {
      jenis: "TT Gamas",
      alamat: "/gamas/99999",
      api: "/api/gamas/99999",
      judul: "TT Gamas tidak ditemukan.",
      kembali: "Kembali ke daftar TT Gamas",
      tujuan: "/gamas",
    },
  ];
  for (const k of kasus) {
    // Jawaban 404 dari server memang diharapkan; galat konsolnya dibuang.
    const awalKonsol = galatKonsol.length;
    await page.goto(BASE + k.alamat);
    const main = page.locator("main");
    const judul = main.getByText(k.judul, { exact: true });
    await judul.waitFor({ timeout: 8000 });
    const judulMerah = await main
      .locator(".text-rose-700")
      .filter({ hasText: k.judul })
      .count();
    const coba = main.getByRole("button", { name: "Coba lagi", exact: true });
    const kembali = main.getByRole("button", { name: k.kembali, exact: true });
    const jumlah = { coba: await coba.count(), kembali: await kembali.count() };
    // "Coba lagi" meminta data yang sama lagi ke server.
    const minta = page
      .waitForRequest((r) => new URL(r.url()).pathname === k.api, {
        timeout: 5000,
      })
      .then(
        () => true,
        () => false,
      );
    await coba.click();
    const dimintaLagi = await minta;
    await judul.waitFor({ timeout: 5000 });
    await kembali.click();
    const pindah = await page
      .waitForURL((u) => u.pathname === k.tujuan, { timeout: 5000 })
      .then(
        () => true,
        () => false,
      );
    const alamatAkhir = new URL(page.url()).pathname;
    galatKonsol.splice(awalKonsol);
    cek(
      jumlah.coba === 1 &&
        jumlah.kembali === 1 &&
        judulMerah === 0 &&
        dimintaLagi &&
        pindah,
      `Detail ${k.jenis} tidak ditemukan (1366 px): "${k.judul}" dengan Coba lagi dan ${k.kembali}`,
      `tombol ${JSON.stringify(jumlah)}; Coba lagi meminta ulang=${dimintaLagi}; ` +
        `setelah Kembali di ${alamatAkhir}`,
    );
  }

  // F29: NPR aktif yang sudah berjalan lebih dari 2 hari. Diurutkan Mulai
  // terlama dulu supaya NPR baru dari uji lain tidak menggesernya.
  const npr = await page.evaluate(async () => {
    const d = await (
      await fetch("/api/nprs?halaman=1&per=10&status=AKTIF&urut=terlama")
    ).json();
    return d.rows.find(
      (n) => Date.now() - Date.parse(n.started_at) > 2 * 86_400_000,
    );
  });
  if (!npr) {
    cek(
      false,
      "Detail NPR aktif >48 jam: nilai Durasi merah",
      "tidak ada NPR aktif yang mulai lebih dari 2 hari lalu",
    );
    return;
  }
  await page.goto(BASE + "/npr/" + npr.id);
  const sel = page
    .locator("main dl > div")
    .filter({ has: page.locator("dt", { hasText: /^Durasi$/ }) });
  await sel.waitFor({ timeout: 8000 });
  const nilai = sel.locator("dd").first();
  const kelas = (await nilai.getAttribute("class")) ?? "";
  const teks = (await nilai.innerText()).trim();
  cek(
    kelas.split(/\s+/).includes("text-rose-700"),
    "Detail NPR aktif >48 jam (1366 px): nilai Durasi di ringkasan merah, sama dengan daftar",
    `${npr.number}; Durasi "${teks}"`,
  );
}

// Critique ulang F22 dan F44: label Report Teknisi di form Gamas dan lebar
// catatan Cara hitung di Laporan SLA. Form tidak dikirim.
// F22: label Report Teknisi saat belum menutup tidak lagi berbunyi
//      "(opsional)" + "Wajib sebelum menutup" (saling bertentangan), tetapi
//      "Report Teknisi" + "Diisi saat menutup". Saat Tutup dicentang tetap
//      "Report Teknisi (wajib untuk menutup)".
// F44: catatan "Cara hitung" di bawah tabel Laporan SLA dibatasi sekitar 80
//      karakter per baris (sebelumnya sekitar 170 karakter di layar laptop).
//      Diukur dua cara: lebar elemen teks dibagi lebar huruf rata-rata, dan
//      jumlah karakter yang sungguh tampil per baris; keduanya harus ≤ 90.
async function cekLabelReportDanCatatanSla(page, urlGamas) {
  // F22: label Report Teknisi di form "Perbarui Penanganan".
  await page.goto(urlGamas);
  await page.locator("main form").last().waitFor();
  const form = page.locator("main form").last();
  const report = form.locator("textarea[name=report]");
  const labelReport = () =>
    form
      .locator("span", { hasText: /^Report Teknisi/ })
      .first()
      .innerText();
  const wajib = () => report.evaluate((el) => el.required);
  const sebelum = await labelReport();
  const wajibSebelum = await wajib();
  await form.screenshot({
    path: path.join(OUT, "laptop-gamas-label-report.png"),
  });
  const kotak = form.getByRole("checkbox");
  await kotak.click();
  await page.waitForTimeout(200);
  const sesudah = await labelReport();
  const wajibSesudah = await wajib();
  // Centang lagi untuk mengembalikan form ke keadaan semula.
  await kotak.click();
  await page.waitForTimeout(200);
  const kembali = await labelReport();
  const wajibKembali = await wajib();
  const tanpaCentangBenar = (t) =>
    /^Report Teknisi/.test(t) &&
    !/opsional/i.test(t) &&
    !/Wajib sebelum menutup/.test(t) &&
    /Diisi saat menutup/.test(t);
  cek(
    tanpaCentangBenar(sebelum) && !wajibSebelum,
    'Gamas: tanpa centang Tutup, label "Report Teknisi" tanpa "(opsional)", petunjuk "Diisi saat menutup", isian tidak wajib',
    JSON.stringify(sebelum),
  );
  cek(
    /^Report Teknisi \(wajib untuk menutup\)/.test(sesudah) &&
      !/opsional/i.test(sesudah) &&
      !/Diisi saat menutup/.test(sesudah) &&
      wajibSesudah,
    'Gamas: dengan centang Tutup, label "Report Teknisi (wajib untuk menutup)", isian wajib',
    JSON.stringify(sesudah),
  );
  cek(
    tanpaCentangBenar(kembali) && !wajibKembali,
    "Gamas: centang dilepas lagi, label dan isian Report Teknisi kembali seperti semula",
    JSON.stringify(kembali),
  );

  // F44: lebar catatan "Cara hitung" di Laporan SLA.
  await page.goto(BASE + "/sla");
  const judul = page.getByText("Cara hitung.", { exact: true });
  await judul.waitFor();
  await judul.scrollIntoViewIfNeeded();
  const ukuran = await judul.evaluate((span) => {
    // Elemen teks catatan = induk langsung judul "Cara hitung.".
    const el = span.parentElement;
    const gaya = getComputedStyle(el);
    const lebarIsi =
      el.getBoundingClientRect().width -
      parseFloat(gaya.paddingLeft) -
      parseFloat(gaya.paddingRight);
    // Lebar huruf rata-rata = lebar seluruh teks catatan dalam satu baris
    // dibagi jumlah karakternya. Bukan satuan ch: lebar angka 0 di huruf
    // aplikasi jauh di atas rata-rata huruf.
    const teks = el.textContent.replace(/\s+/g, " ").trim();
    const ukur = document.createElement("span");
    ukur.textContent = teks;
    ukur.style.cssText =
      "position:absolute;visibility:hidden;white-space:nowrap";
    el.appendChild(ukur);
    const rataHuruf = ukur.getBoundingClientRect().width / teks.length;
    ukur.remove();
    // Hitung karakter yang sungguh tampil per baris (dikelompokkan menurut
    // posisi atas tiap karakter).
    const perBaris = new Map();
    const jalan = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    const r = document.createRange();
    for (let n = jalan.nextNode(); n; n = jalan.nextNode()) {
      for (let i = 0; i < n.length; i++) {
        r.setStart(n, i);
        r.setEnd(n, i + 1);
        const huruf = r.getClientRects()[0];
        if (!huruf) continue;
        const atas = Math.round(huruf.top);
        perBaris.set(atas, (perBaris.get(atas) ?? 0) + 1);
      }
    }
    return {
      lebarIsi: Math.round(lebarIsi),
      karakter: Math.round(lebarIsi / rataHuruf),
      baris: perBaris.size,
      maksPerBaris: Math.max(...perBaris.values()),
    };
  });
  await judul.locator("xpath=../..").screenshot({
    path: path.join(OUT, "laptop-sla-cara-hitung.png"),
  });
  cek(
    ukuran.karakter > 0 && ukuran.karakter <= 90 && ukuran.maksPerBaris <= 90,
    'SLA: catatan "Cara hitung" paling lebar sekitar 90 karakter per baris',
    `lebar ${ukuran.lebarIsi}px ≈ ${ukuran.karakter} karakter, ${ukuran.baris} baris, maks ${ukuran.maksPerBaris} karakter/baris`,
  );
}

// Critique ulang F12 dan F27 (Dashboard). Dipanggil di bagian laptop, sebelum
// bagian HP menutup Gamas sungguhan.
// F12: bila ada Gamas aktif, panel Gangguan Massal Aktif naik tepat di bawah
// kotak angka, selebar penuh; batas tata letak lama tetap (1920 px NPR Aktif
// sejajar Pihak yang Ditunggu, 1366x820 baris pertama NPR Aktif terlihat).
// Tanpa Gamas aktif panel tetap di bawah dengan teks kosongnya.
// F27: panah kotak angka Dashboard selalu tampak samar dan jelas saat
// disorot; kotak ringkasan Laporan SLA (tanpa klik) tetap tanpa panah.
async function cekGamasDashboardDanPanah(page) {
  const ukur = () =>
    page.evaluate(() => {
      const judul = (t) =>
        [...document.querySelectorAll("h2")].find((e) =>
          e.textContent.includes(t),
        );
      const atas = (t) => {
        const r = judul(t)?.getBoundingClientRect();
        return r ? Math.round(r.top) : -1;
      };
      const gamas = judul("Gangguan Massal Aktif")?.closest("section");
      const kotak = document
        .querySelector("[data-testid=angka-utama]")
        ?.closest(".grid");
      const baris = judul("NPR Aktif")
        ?.closest("section")
        ?.querySelector("table tbody tr, ul li");
      const lebar = (e) =>
        e ? Math.round(e.getBoundingClientRect().width) : -1;
      return {
        gamas: atas("Gangguan Massal Aktif"),
        aktif: atas("NPR Aktif"),
        grafik: atas("NPR Masuk per Hari"),
        pihak: atas("Pihak yang Ditunggu"),
        jumlahGamas: gamas
          ? gamas.querySelectorAll("a[href^='/gamas/']").length
          : -1,
        kosong:
          !!gamas &&
          gamas.textContent.includes("Tidak ada gangguan massal aktif"),
        lebarGamas: lebar(gamas),
        lebarKotak: lebar(kotak),
        barisPertama: baris
          ? Math.round(baris.getBoundingClientRect().bottom)
          : -1,
      };
    });
  const buka = async (lebar, tinggi) => {
    await page.setViewportSize({ width: lebar, height: tinggi });
    await page.goto(BASE + "/");
    await page.locator("h2", { hasText: "NPR Masuk per Hari" }).waitFor();
    // Kursor dijauhkan dari kotak angka supaya tidak ada yang tersorot.
    await page.mouse.move(5, tinggi - 5);
    await page.waitForTimeout(400);
  };
  // Opasitas panah tiap kotak angka (-1 bila kotak tidak punya panah).
  const panah = () =>
    page.$$eval("[data-testid=angka-utama]", (el) =>
      el.map((e) => {
        const svg = e.parentElement.querySelector("svg");
        return svg ? Number(getComputedStyle(svg).opacity) : -1;
      }),
    );

  // 1. Dengan Gamas aktif, 1366x820.
  await buka(1366, 820);
  const laptop = await ukur();
  const panahDiam = await panah();
  await page.screenshot({ path: path.join(OUT, "laptop-dashboard-gamas.png") });
  await page.locator("[data-testid=angka-utama]").first().hover();
  await page.waitForTimeout(400);
  const panahSorot = (await panah())[0];
  cek(
    laptop.jumlahGamas > 0 &&
      laptop.gamas >= 0 &&
      laptop.gamas < laptop.aktif &&
      laptop.aktif < laptop.grafik &&
      laptop.barisPertama > 0 &&
      laptop.barisPertama <= 820,
    "Dashboard 1366x820 dengan Gamas aktif: Gangguan Massal Aktif di atas NPR Aktif, baris pertama NPR Aktif tetap terlihat tanpa scroll",
    laptop.jumlahGamas > 0
      ? `Gamas ${laptop.gamas}, NPR Aktif ${laptop.aktif}, grafik ${laptop.grafik}; bawah baris pertama ${laptop.barisPertama} px dari 820`
      : "tidak ada Gamas aktif di data",
  );

  // 2. Dengan Gamas aktif, 1920 px.
  await buka(1920, 1080);
  const lebar = await ukur();
  await page.screenshot({
    path: path.join(OUT, "laptop-dashboard-gamas-1920.png"),
  });
  cek(
    lebar.jumlahGamas > 0 &&
      lebar.gamas >= 0 &&
      lebar.gamas < lebar.aktif &&
      Math.abs(lebar.aktif - lebar.pihak) <= 2 &&
      Math.abs(lebar.lebarGamas - lebar.lebarKotak) <= 2,
    "Dashboard 1920 px dengan Gamas aktif: panel Gamas selebar kotak angka, NPR Aktif sejajar Pihak yang Ditunggu",
    `Gamas ${lebar.gamas} (lebar ${lebar.lebarGamas}/${lebar.lebarKotak}), NPR Aktif ${lebar.aktif}, Pihak ${lebar.pihak}`,
  );

  // 3. Tanpa Gamas aktif (jawaban /api/dashboard diubah di browser saja):
  //    panel tetap di bawah, berisi teks kosong.
  await page.route("**/api/dashboard", async (r) => {
    const jawaban = await r.fetch();
    const data = await jawaban.json();
    await r.fulfill({ response: jawaban, json: { ...data, gamas_aktif: [] } });
  });
  await buka(1920, 1080);
  const kosong1920 = await ukur();
  await buka(1366, 820);
  const kosong1366 = await ukur();
  await page.screenshot({
    path: path.join(OUT, "laptop-dashboard-tanpa-gamas.png"),
    fullPage: true,
  });
  await page.unroute("**/api/dashboard");
  cek(
    kosong1920.kosong &&
      kosong1920.gamas > kosong1920.pihak &&
      Math.abs(kosong1920.aktif - kosong1920.pihak) <= 2 &&
      kosong1366.kosong &&
      kosong1366.gamas > kosong1366.grafik &&
      kosong1366.aktif < kosong1366.grafik,
    "Dashboard tanpa Gamas aktif: panel Gangguan Massal Aktif tetap di bawah dengan teks kosong",
    `1920: Pihak ${kosong1920.pihak}, Gamas ${kosong1920.gamas}; 1366: grafik ${kosong1366.grafik}, Gamas ${kosong1366.gamas}`,
  );

  // 4. Panah kotak angka: Dashboard samar tanpa sorot, jelas saat disorot;
  //    Laporan SLA tanpa panah.
  await page.goto(BASE + "/sla");
  await page.locator("[data-testid=angka-utama]").first().waitFor();
  const panahSla = await panah();
  cek(
    panahDiam.length === 4 &&
      panahDiam.every((o) => o > 0 && o < 1) &&
      panahSorot === 1 &&
      panahSla.length === 5 &&
      panahSla.every((o) => o === -1),
    "Kotak angka Dashboard: panah selalu tampak samar, jelas saat disorot; kotak Laporan SLA tanpa panah",
    `Dashboard ${panahDiam.join("/")}, disorot ${panahSorot}; SLA ${panahSla.join("/")}`,
  );
}

// Critique ulang F36 dan F37 (bagian HP).
// F36: placeholder kotak cari muat utuh di HP (teks pendek di bawah 640 px),
//      aria-label tetap teks lengkap, dan di laptop placeholder tetap lengkap.
// F37: kartu Customer di HP: tombol Ubah terpisah jelas dari chevron tautan
//      kartu, area ketuknya minimal 44×44 px.

async function cekPlaceholderDanKartuHp(p) {
  const halaman = [
    ["NPR", "/npr", "Cari NPR, TT, Site, atau Lokasi"],
    ["TT", "/tt", "Cari TT, NPR, Site, atau Teknisi"],
    ["TT Gamas", "/gamas", "Cari Gamas, Lokasi, atau Site"],
    ["Customer", "/customer", "Cari Kode atau Nama Customer"],
    ["Remote", "/remote", "Cari Site, Lokasi, Kota, PIC, atau IP"],
    ["Laporan SLA", "/sla", "Cari Site, Lokasi, atau Customer"],
    ["Pengguna", "/pengguna", "Cari Nama atau Username"],
  ];
  // Lebar teks placeholder (huruf isian itu sendiri) dibanding ruang isi
  // isian (lebar kotak dikurangi border dan padding). scrollWidth tidak
  // dipakai karena hanya menghitung nilai isian, bukan placeholder.
  const ukurCari = async (page) => {
    const kotak = page
      .locator("input[data-pintasan-cari]")
      .locator("visible=true")
      .first();
    await kotak.waitFor();
    await page.waitForTimeout(300);
    return kotak.evaluate(async (el) => {
      await document.fonts.ready;
      const cs = getComputedStyle(el);
      const c = document.createElement("canvas").getContext("2d");
      c.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
      const px = (n) => parseFloat(cs[n]) || 0;
      const ruang =
        el.getBoundingClientRect().width -
        px("borderLeftWidth") -
        px("borderRightWidth") -
        px("paddingLeft") -
        px("paddingRight");
      return {
        placeholder: el.placeholder,
        aria: el.getAttribute("aria-label"),
        teks: Math.ceil(c.measureText(el.placeholder).width),
        ruang: Math.floor(ruang),
      };
    });
  };
  const info = (u) =>
    `"${u.placeholder}" ${u.teks}/${u.ruang} px; aria-label "${u.aria}"`;

  // HP: placeholder muat utuh, aria-label teks lengkap. Placeholder tetap
  // diawali "Cari" (dipakai cekFilterHalamanLain).
  for (const [nama, alamat, lengkap] of halaman) {
    await p.goto(BASE + alamat);
    const u = await ukurCari(p);
    cek(
      u.teks <= u.ruang &&
        u.aria === lengkap &&
        u.placeholder.startsWith("Cari"),
      `${nama} (hp): placeholder cari muat utuh, aria-label tetap lengkap`,
      info(u),
    );
    if (nama === "NPR")
      await p.screenshot({ path: path.join(OUT, "hp-npr-cari.png") });
  }

  // Laptop (1366 px): placeholder dan aria-label teks lengkap.
  const laptop = await p
    .context()
    .browser()
    .newContext({
      viewport: { width: 1366, height: 820 },
      storageState: await p.context().storageState(),
    });
  const l = await laptop.newPage();
  for (const [nama, alamat, lengkap] of halaman) {
    await l.goto(BASE + alamat);
    const u = await ukurCari(l);
    cek(
      u.placeholder === lengkap && u.aria === lengkap && u.teks <= u.ruang,
      `${nama} (laptop): placeholder cari tetap teks lengkap`,
      info(u),
    );
  }
  // Placeholder ikut berubah saat lebar layar berubah (tanpa muat ulang).
  await l.goto(BASE + "/npr");
  const lebar = await ukurCari(l);
  await l.setViewportSize({ width: 412, height: 820 });
  const sempit = await ukurCari(l);
  await l.setViewportSize({ width: 1366, height: 820 });
  const lebarLagi = await ukurCari(l);
  cek(
    lebar.placeholder === halaman[0][2] &&
      sempit.placeholder !== halaman[0][2] &&
      sempit.teks <= sempit.ruang &&
      lebarLagi.placeholder === halaman[0][2],
    "NPR: placeholder cari berganti pendek/lengkap saat lebar layar berubah",
    `1366: "${lebar.placeholder}"; 412: "${sempit.placeholder}"; 1366: "${lebarLagi.placeholder}"`,
  );
  // HP sempit (360 px, umum di Android): placeholder pendek tetap muat utuh.
  await l.setViewportSize({ width: 360, height: 780 });
  const terpotong360 = [];
  for (const [nama, alamat] of halaman) {
    await l.goto(BASE + alamat);
    const u = await ukurCari(l);
    if (u.teks > u.ruang) terpotong360.push(`${nama} ${info(u)}`);
  }
  cek(
    terpotong360.length === 0,
    "HP 360 px: placeholder cari di 7 halaman muat utuh",
    terpotong360.join("; ") || "semua muat",
  );
  await laptop.close();

  // F37: kartu Customer di HP.
  await p.goto(BASE + "/customer");
  await p.locator("ul.divide-y li a").locator("visible=true").first().waitFor();
  await p.waitForTimeout(300);
  const kartu = await p.evaluate(() =>
    [...document.querySelectorAll("ul.divide-y li")]
      .filter((li) => li.offsetParent && li.querySelector("a"))
      .map((li) => {
        const a = li.querySelector("a");
        const ikon = a.querySelectorAll("svg");
        const chevron = ikon[ikon.length - 1].getBoundingClientRect();
        const tombol = li.querySelector("button[aria-label^='Ubah ']");
        const rt = tombol.getBoundingClientRect();
        const pensil = tombol.querySelector("svg").getBoundingClientRect();
        // Garis pemisah: border kiri pada tombol atau pembungkusnya di kartu.
        let pemisah = false;
        for (let el = tombol; el && el !== li; el = el.parentElement)
          if (parseFloat(getComputedStyle(el).borderLeftWidth) > 0)
            pemisah = true;
        return {
          jarakTombol: Math.round(rt.left - chevron.right),
          jarakIkon: Math.round(pensil.left - chevron.right),
          celah: Math.round(rt.left - a.getBoundingClientRect().right),
          lebar: Math.round(rt.width),
          tinggi: Math.round(rt.height),
          pemisah,
        };
      }),
  );
  const k = kartu[0];
  cek(
    kartu.length > 0 &&
      kartu.every(
        (x) =>
          (x.jarakTombol >= 12 || x.pemisah) &&
          x.celah >= 0 &&
          x.lebar >= 44 &&
          x.tinggi >= 44,
      ),
    "Kartu Customer (hp): tombol Ubah terpisah dari chevron, area ketuk ≥44 px",
    k
      ? `${kartu.length} kartu; chevron→tombol ${k.jarakTombol} px, chevron→pensil ${k.jarakIkon} px, celah tautan ${k.celah} px, tombol ${k.lebar}×${k.tinggi}, pemisah ${k.pemisah}`
      : "tidak ada kartu",
  );
  await p.screenshot({ path: path.join(OUT, "hp-customer-kartu.png") });
  // Ketuk Ubah membuka dialog tanpa pindah halaman.
  await p
    .getByRole("button", { name: /^Ubah / })
    .locator("visible=true")
    .first()
    .click();
  const dialog = p.getByRole("dialog");
  await dialog.waitFor();
  const judul = await dialog.getByRole("heading").first().innerText();
  const tetap = new URL(p.url()).pathname === "/customer";
  await p.keyboard.press("Escape");
  await dialog.waitFor({ state: "hidden" });
  cek(
    judul === "Ubah Customer" && tetap,
    "Kartu Customer (hp): ketuk Ubah membuka dialog, tidak membuka remote",
    `${judul}; ${new URL(p.url()).pathname}`,
  );
}

// Critique ulang F17: di detail Gamas yang sudah ditutup, NPR per site diberi
// keterangan "saat ini" (bukan NPR selama gangguan itu). Gamas aktif tanpa itu.
async function cekGamasTutupNprSaatIni(page) {
  const daftar = await (await page.request.get(BASE + "/api/gamas")).json();
  const tutup = daftar.rows.find((g) => g.status === "CLOSED");
  const aktif = daftar.rows.find((g) => g.status !== "CLOSED");
  const baca = async (g) => {
    await page.goto(BASE + "/gamas/" + g.id);
    await page.getByTestId("npr-site").first().waitFor();
    await page.waitForTimeout(300);
    return {
      keterangan: await page
        .getByText("NPR aktif saat ini, bukan saat gangguan")
        .count(),
      site: (await page.getByTestId("npr-site").allInnerTexts()).map((t) =>
        t.replace(/\s+/g, " ").trim(),
      ),
    };
  };
  if (!tutup || !aktif) {
    cek(false, "Detail Gamas Closed: NPR per site saat ini", "data kurang");
    return;
  }
  const a = await baca(tutup);
  await page.screenshot({
    path: path.join(OUT, "laptop-gamas-closed-npr-saat-ini.png"),
    fullPage: true,
  });
  const b = await baca(aktif);
  const sesuaiTutup = a.site.every(
    (t) =>
      t === "Tanpa NPR aktif saat ini" || t.startsWith("NPR aktif saat ini: "),
  );
  const sesuaiAktif = b.site.every(
    (t) => t === "Tanpa NPR aktif" || /^NPR\/\d{4}\//.test(t),
  );
  cek(
    a.keterangan === 1 &&
      sesuaiTutup &&
      b.keterangan === 0 &&
      sesuaiAktif &&
      a.site.length > 0,
    "Detail Gamas Closed: keterangan NPR yang aktif saat ini di panel Site Terdampak; Gamas aktif tanpa keterangan itu",
    `${tutup.number}: ${a.site.slice(0, 2).join(" | ")}; ${aktif.number}: ${b.site.slice(0, 2).join(" | ")}`,
  );
}

// F14 dan F26 critique ulang: SLA bulan berjalan di Customer dan Remote memakai
// aturan Laporan SLA (di bawah target kuning, bukan merah); "NPR aktif" di
// Remote memakai Penanda bertaut, bukan pil.
async function cekWarnaSlaDanTandaRemote(page) {
  const terlihatDi = (sel) =>
    page.evaluate((s) => {
      const t = (e) => e.getClientRects().length > 0;
      return [...document.querySelectorAll(s)].filter(t).map((e) => ({
        teks: e.textContent.trim(),
        kelas: e.className,
      }));
    }, sel);
  await page.setViewportSize({ width: 1366, height: 820 });
  await page.goto(BASE + "/customer");
  await page.locator("table tbody tr").first().waitFor();
  await page.waitForTimeout(500);
  const penandaCustomer = await terlihatDi("table [data-testid=penanda]");
  const merahCustomer = (await terlihatDi("table tbody .text-rose-700")).length;
  await page.setViewportSize({ width: 1920, height: 1080 });
  await page.goto(BASE + "/remote");
  await page.locator("table tbody tr").first().waitFor();
  await page.waitForTimeout(500);
  const kolomSla = await page.$$eval("table thead th", (th) =>
    th.findIndex((t) => t.innerText.trim().startsWith("SLA Bulan Ini")),
  );
  const slaRemote = await page.$$eval(
    `table tbody tr td:nth-child(${kolomSla + 1})`,
    (td) =>
      td.map((t) => ({
        nilai: Number(t.innerText.replace("%", "").replace(",", ".")),
        kelas: t.className,
      })),
  );
  const dibawah = slaRemote.filter((s) => s.nilai < 99.5);
  cek(
    penandaCustomer.length > 0 &&
      penandaCustomer.every((p) => p.kelas.includes("text-amber-700")) &&
      merahCustomer === 0 &&
      dibawah.length > 0 &&
      dibawah.every(
        (s) =>
          s.kelas.includes("text-amber-700") &&
          !s.kelas.includes("text-rose-700"),
      ),
    "SLA bulan berjalan di Customer dan Remote (1920 px): di bawah target kuning, tanpa merah",
    `Customer ${penandaCustomer.length} penanda; Remote ${dibawah.length} site di bawah target`,
  );
  await page.setViewportSize({ width: 1366, height: 820 });
  await page.waitForTimeout(400);
  const status = await page.evaluate(() => {
    const sel = [...document.querySelectorAll("[data-testid=status-site]")];
    return {
      tautan: sel.filter((c) =>
        c.querySelector("a[href^='/npr/'] [data-testid=penanda]"),
      ).length,
      isi: sel.filter((c) => c.innerText.trim() !== "").length,
      pil: document.querySelectorAll("main .bg-rose-100").length,
    };
  });
  cek(
    status.tautan > 0 && status.tautan === status.isi && status.pil === 0,
    'Remote 1366 px: "NPR aktif" memakai Penanda bertaut, tanpa pil',
    JSON.stringify(status),
  );
}

// F26 di HP: kartu Remote yang punya NPR aktif menampilkan Penanda bertaut;
// F14 di HP: kartu Customer di bawah target kuning.
async function cekTandaRemoteHp(p) {
  await p.goto(BASE + "/remote");
  await p.locator("ul li").filter({ visible: true }).first().waitFor();
  await p.waitForTimeout(500);
  const harap = await p.evaluate(async () => {
    const d = await (await fetch("/api/master")).json();
    return d.remotes.filter((r) => r.npr_aktif > 0 && r.npr_aktif_id).length;
  });
  const kartu = await p
    .locator("ul li a[href^='/npr/'] [data-testid=penanda]")
    .filter({ visible: true })
    .count();
  await p.goto(BASE + "/customer");
  await p.locator("ul li").filter({ visible: true }).first().waitFor();
  await p.waitForTimeout(500);
  const kelasCustomer = await p.evaluate(() =>
    [...document.querySelectorAll("ul li [data-testid=penanda]")]
      .filter((e) => e.getClientRects().length > 0)
      .map((e) => e.className),
  );
  cek(
    harap > 0 &&
      kartu === harap &&
      kelasCustomer.length > 0 &&
      kelasCustomer.every((k) => k.includes("text-amber-700")),
    "HP: kartu Remote menampilkan NPR aktif (Penanda bertaut), SLA Customer di bawah target kuning",
    `Remote ${kartu}/${harap}; Customer ${kelasCustomer.length} penanda`,
  );
}

// Critique ulang F6 dan F7: waktu diperiksa di browser sebelum dikirim atau
// sebelum dialog Tutup dibuka; pesan wajib-isi berbahasa Indonesia di bawah
// isian, bubble bawaan browser dibatalkan. Konteks baru dengan jam normal.
async function cekWaktuDanWajibIsi(page, urlNpr, urlGamas) {
  const ctx = await page
    .context()
    .browser()
    .newContext({
      storageState: await page.context().storageState(),
      viewport: { width: 1366, height: 820 },
    });
  const p2 = await ctx.newPage();
  let kirim = 0;
  p2.on("request", (r) => {
    if (r.method() === "POST" && /\/actions$/.test(r.url())) kirim++;
  });
  const buka = async (url) => {
    await p2.goto(url);
    await p2.evaluate(() => sessionStorage.clear());
    await p2.goto(url);
    await p2.locator("main form").last().waitFor();
    // Dipasang sesudah penangan aplikasi, jadi membaca defaultPrevented-nya.
    await p2.evaluate(() => {
      window.__invalid = [];
      document.addEventListener(
        "invalid",
        (e) => window.__invalid.push(e.defaultPrevented),
        true,
      );
    });
    return p2.locator("main form").last();
  };
  const galat = (form) => form.getByTestId("galat-waktu").allInnerTexts();
  const fokus = () =>
    p2.evaluate(() => document.activeElement?.getAttribute("aria-label") ?? "");

  // 1. NPR Close: Kembali Online sebelum awal gangguan.
  let form = await buka(urlNpr);
  await p2.getByRole("radio", { name: "Close", exact: true }).click();
  let kolom = form.locator("input[placeholder]");
  await kolom.nth(3).waitFor();
  await form.locator("textarea[name=notes]").fill("Uji F6");
  await kolom.nth(2).fill("01/01/2026");
  await kolom.nth(3).fill("10:00");
  await form.getByRole("button", { name: "Tutup NPR" }).click();
  await p2.waitForTimeout(500);
  const npr1 = {
    galat: await galat(form),
    dialog: await p2.getByRole("dialog").count(),
    fokus: await fokus(),
    kirim,
  };
  await kolom.nth(2).fill(await kolom.nth(0).inputValue());
  await kolom.nth(3).fill(await kolom.nth(1).inputValue());
  const galatHilang = (await galat(form)).length === 0;
  await form.getByRole("button", { name: "Tutup NPR" }).click();
  const dialog = p2.getByRole("dialog");
  await dialog.waitFor({ timeout: 4000 });
  await dialog.getByRole("button", { name: "Kembali" }).click();
  cek(
    npr1.galat.some((t) =>
      t.startsWith("Kembali Online harus di antara awal gangguan"),
    ) &&
      npr1.dialog === 0 &&
      npr1.fokus === "Jam kembali online" &&
      npr1.kirim === 0 &&
      galatHilang,
    "Tutup NPR: Kembali Online sebelum awal gangguan ditolak di browser, dialog tidak terbuka; setelah diperbaiki dialog terbuka",
    `${npr1.galat[0] ?? "-"}; fokus=${npr1.fokus}; POST=${npr1.kirim}`,
  );

  // 2. NPR Problem: waktu tindakan sebelum riwayat.
  await p2.getByRole("radio", { name: "Problem", exact: true }).click();
  kolom = form.locator("input[placeholder]");
  await kolom.nth(0).fill("01/01/2026");
  await form.locator("textarea[name=notes]").fill("Uji F6 tindakan");
  await form.getByRole("button", { name: "Simpan Tindakan" }).click();
  await p2.waitForTimeout(500);
  const npr2 = { galat: await galat(form), kirim };
  cek(
    npr2.galat.some((t) => /^Waktu tindakan tidak boleh sebelum/.test(t)) &&
      npr2.kirim === 0,
    "Tindakan NPR: waktu sebelum riwayat ditolak di browser",
    `${npr2.galat[0] ?? "-"}; POST=${npr2.kirim}`,
  );

  // 3. Wajib isi: catatan kosong, pesan Indonesia di bawah isian.
  form = await buka(urlNpr);
  await form.getByRole("button", { name: "Simpan Tindakan" }).click();
  await p2.waitForTimeout(400);
  const wajib = await p2.evaluate(() => {
    const t = document.querySelector("main form textarea[name=notes]");
    const w = t.closest("[data-galat]");
    return {
      atribut: w?.getAttribute("data-galat") ?? "",
      tampil: w ? getComputedStyle(w, "::after").content : "",
      fokus: document.activeElement === t,
      dibatalkan: window.__invalid,
    };
  });
  await form.locator("textarea[name=notes]").fill("x");
  await p2.waitForTimeout(300);
  const sesudahIsi = await p2.evaluate(
    () =>
      !document
        .querySelector("main form textarea[name=notes]")
        .closest("[data-galat]"),
  );
  cek(
    wajib.atribut === "Wajib diisi." &&
      wajib.tampil.includes("Wajib diisi.") &&
      wajib.fokus &&
      wajib.dibatalkan.length > 0 &&
      wajib.dibatalkan.every(Boolean) &&
      sesudahIsi &&
      kirim === 0,
    'Wajib isi: "Wajib diisi." di bawah catatan, bubble browser dibatalkan, fokus ke isian, hilang setelah diisi',
    JSON.stringify({ ...wajib, sesudahIsi, kirim }),
  );

  // 4. Gamas: waktu perkembangan di masa depan; Kembali Online sebelum awal.
  form = await buka(urlGamas);
  kolom = form.locator("input[placeholder]");
  await kolom.nth(0).fill("01/01/2099");
  await form.locator("textarea[name=notes]").fill("Uji F6 Gamas");
  await form.getByRole("button", { name: "Simpan Perkembangan" }).click();
  await p2.waitForTimeout(500);
  const gamas1 = await galat(form);
  form = await buka(urlGamas);
  await form.getByRole("checkbox").click();
  kolom = form.locator("input[placeholder]");
  await kolom.nth(3).waitFor();
  await kolom.nth(2).fill("01/01/2026");
  await form.locator("textarea[name=notes]").fill("Uji F6 Gamas");
  await form.locator("textarea[name=report]").fill("Uji F6 report");
  await form.getByRole("button", { name: "Tutup TT Gamas" }).click();
  await p2.waitForTimeout(500);
  const gamas2 = {
    galat: await galat(form),
    dialog: await p2.getByRole("dialog").count(),
  };
  cek(
    gamas1.some((t) => t === "Waktu perkembangan tidak boleh di masa depan.") &&
      gamas2.galat.some((t) =>
        t.startsWith("Kembali Online harus di antara awal gangguan"),
      ) &&
      gamas2.dialog === 0 &&
      kirim === 0,
    "Gamas: waktu perkembangan di masa depan dan Kembali Online sebelum awal ditolak di browser",
    `${gamas1[0] ?? "-"} | ${gamas2.galat[0] ?? "-"}; POST=${kirim}`,
  );
  await ctx.close();
}

// Critique ulang F3 dan F4 (konteks baru dengan jam Playwright):
// F3: muat ulang latar yang gagal memberi tanda "Gagal memperbarui sejak …" +
// Muat ulang, data lama tetap tampil. F4: tindakan baru dari rekan di detail
// NPR memunculkan pemberitahuan; "Tampilkan" memuatnya tanpa membuang catatan.
async function cekGagalDanTindakanBaru(page) {
  const ctx = await page
    .context()
    .browser()
    .newContext({
      storageState: await page.context().storageState(),
      viewport: { width: 1366, height: 820 },
    });
  const p2 = await ctx.newPage();
  await p2.clock.install({ time: new Date() });
  // F3: Dashboard, permintaan berikutnya diputus.
  await p2.goto(BASE + "/");
  await p2.getByTestId("diperbarui").waitFor({ timeout: 8000 });
  await p2.route("**/api/dashboard", (r) => r.abort());
  await p2.clock.runFor(61000);
  const gagal = p2.getByTestId("gagal-perbarui");
  await gagal.waitFor({ timeout: 5000 });
  const teksGagal = await gagal.innerText();
  const dataTetap = await p2.getByText("Aktif Lebih dari 48 Jam").count();
  await p2.unroute("**/api/dashboard");
  await gagal.getByRole("button", { name: "Muat ulang" }).click();
  await p2.getByTestId("diperbarui").waitFor({ timeout: 5000 });
  const pulih = (await gagal.count()) === 0;
  cek(
    /^Gagal memperbarui sejak \d{2}\.\d{2}\./.test(teksGagal) &&
      dataTetap > 0 &&
      pulih,
    "Muat ulang latar gagal: tanda Gagal memperbarui + Muat ulang, data lama tetap, pulih setelah Muat ulang",
    `"${teksGagal.replace(/\s+/g, " ")}"; pulih=${pulih}`,
  );
  // F4: NPR Eskalasi (tindakan Problem tidak mengubah statusnya).
  const npr = await p2.evaluate(async () => {
    const d = await (
      await fetch("/api/nprs?halaman=1&per=10&status=ESKALASI")
    ).json();
    return d.rows[0];
  });
  await p2.goto(BASE + "/npr/" + npr.id);
  await p2.evaluate(() => sessionStorage.clear());
  await p2.goto(BASE + "/npr/" + npr.id);
  const catatan = p2.locator("main form textarea[name=notes]").first();
  await catatan.waitFor();
  await catatan.fill("draf F4 tetap");
  const kirim = await ctx.request.post(`${BASE}/api/nprs/${npr.id}/actions`, {
    headers: { Origin: BASE },
    data: {
      kind: "Problem",
      notes: "Tindakan rekan F4",
      remote_status: npr.remote_status,
      pending_by: "TM",
      occurred_at: new Date(Date.now() - 5000).toISOString(),
    },
  });
  await p2.clock.runFor(61000);
  const banner = p2.getByTestId("tindakan-baru");
  await banner.waitFor({ timeout: 5000 });
  const teksBanner = await banner.innerText();
  const sebelumTampil = await p2.getByText("Tindakan rekan F4").count();
  await banner.getByRole("button", { name: "Tampilkan" }).click();
  await p2.getByText("Tindakan rekan F4").first().waitFor({ timeout: 5000 });
  const sesudah = {
    catatan: await catatan.inputValue(),
    banner: await banner.count(),
  };
  await catatan.fill("");
  await p2.evaluate(() => sessionStorage.clear());
  await ctx.close();
  cek(
    kirim.ok() &&
      /^Ada 1 tindakan baru di NPR ini: Problem oleh /.test(teksBanner) &&
      sebelumTampil === 0 &&
      sesudah.catatan === "draf F4 tetap" &&
      sesudah.banner === 0,
    "Detail NPR: tindakan baru dari rekan diberitahukan; Tampilkan memuatnya tanpa membuang catatan",
    `${npr.number}; "${teksBanner.split("\n")[0]}"; ${JSON.stringify(sesudah)}`,
  );
}

// Critique ulang F5, F10, F11: judul tab dan breadcrumb detail berisi nomor;
// kolom Tindakan Terakhir menyebut kapan dan oleh siapa, dan bisa diurutkan;
// daftar NPR Aktif bawaan berurut Mulai terlama dulu, sama dengan Dashboard.
async function cekJudulTindakanUrut(page) {
  await page.setViewportSize({ width: 1366, height: 820 });
  // F11: urutan /npr (Aktif bawaan) sama dengan tabel NPR Aktif Dashboard.
  await page.goto(BASE + "/");
  await page.locator("table tbody tr").first().waitFor();
  const nomorDashboard = await page.$$eval("table tbody tr", (tr) =>
    tr.map((r) => r.querySelector("a[href^='/npr/']")?.textContent.trim()),
  );
  await page.goto(BASE + "/npr");
  await page.locator("table tbody tr").first().waitFor();
  await page.waitForTimeout(500);
  const nomorDaftar = await page.$$eval("table tbody tr", (tr) =>
    tr.map((r) => r.querySelector("a[href^='/npr/']")?.textContent.trim()),
  );
  const arahMulai = await page
    .locator("th", { hasText: "Mulai" })
    .first()
    .getAttribute("aria-sort");
  cek(
    arahMulai === "ascending" &&
      nomorDashboard.length > 0 &&
      nomorDashboard.every((n, i) => n === nomorDaftar[i]),
    "Daftar NPR Aktif bawaan berurut Mulai terlama dulu, sama dengan Dashboard",
    `${nomorDaftar[0]} … (${nomorDaftar.length} baris), Mulai ${arahMulai}`,
  );
  // F10: baris "… lalu · nama" dan urutan menurut tindakan terakhir.
  const meta = await page.getByTestId("tindakan-terakhir").allInnerTexts();
  await page
    .locator("th", { hasText: "Tindakan Terakhir" })
    .locator("button")
    .click();
  await page.waitForFunction(() =>
    location.search.includes("urut=tindakan%3Anaik"),
  );
  await page.waitForTimeout(600);
  const lamaMenit = (
    await page.getByTestId("tindakan-terakhir").allInnerTexts()
  ).map((t) => {
    const hari = Number(t.match(/(\d+)\shari/)?.[1] ?? 0);
    const jam = Number(t.match(/(\d+)\sjam/)?.[1] ?? 0);
    const menit = Number(t.match(/(\d+)\smenit/)?.[1] ?? 0);
    return hari * 1440 + jam * 60 + menit;
  });
  cek(
    meta.length > 0 &&
      meta.every((t) => /\slalu · \S/.test(t)) &&
      lamaMenit.every((m, i) => i === 0 || lamaMenit[i - 1] >= m),
    "Kolom Tindakan Terakhir: kapan dan oleh siapa; urut naik = paling lama tidak disentuh dulu",
    `"${(meta[0] ?? "").replaceAll("\u00a0", " ")}"; ${lamaMenit.slice(0, 3).join(", ")} menit …`,
  );
  // F5: judul tab dan breadcrumb di detail NPR dan Gamas.
  await page.locator("table tbody a[href^='/npr/']").first().click();
  await page.waitForURL(/\/npr\/\d+$/);
  await page.locator("main h1").waitFor();
  await page.waitForFunction(() => /^NPR\//.test(document.title));
  const judulNpr = await page.title();
  const jejakNpr = await page
    .locator("nav[aria-label=Breadcrumb] [aria-current=page]")
    .innerText();
  const nomorH1 = (
    await page.locator("main h1 .tabular-nums").first().innerText()
  ).trim();
  await page.goto(BASE + "/gamas");
  await page
    .locator("a[href^='/gamas/']")
    .filter({ visible: true })
    .first()
    .click();
  await page.waitForURL(/\/gamas\/\d+$/);
  await page.waitForFunction(() => /^GAMAS\//.test(document.title));
  const judulGamas = await page.title();
  const jejakGamas = await page
    .locator("nav[aria-label=Breadcrumb] [aria-current=page]")
    .innerText();
  cek(
    judulNpr.startsWith(`${nomorH1} · `) &&
      judulNpr.endsWith(" | PT. Tangara Mitrakom") &&
      jejakNpr === nomorH1 &&
      /^GAMAS\/\d{4}\/\d{2}\/\d{4} · .+ \| PT\. Tangara Mitrakom$/.test(
        judulGamas,
      ) &&
      /^GAMAS\//.test(jejakGamas),
    "Judul tab dan breadcrumb detail NPR dan Gamas memakai nomornya",
    `"${judulNpr}" / "${jejakNpr}"; "${judulGamas}"`,
  );
}

async function cekStatusRemote(page) {
  // Langkah 4.5: di bawah 1660 px kolom ringkas Status menggantikan kolom angka.
  await page.setViewportSize({ width: 1366, height: 768 });
  await page.goto(BASE + "/remote");
  await page.waitForSelector("table tbody tr");
  await page.waitForTimeout(600);
  const h = await page.evaluate(() => {
    const th = [...document.querySelectorAll("table thead th")];
    const status = th.find((t) => t.innerText.trim() === "Status");
    const sel = [...document.querySelectorAll("[data-testid=status-site]")];
    const lebar = th
      .slice(0, 5)
      .map((t) => Math.round(t.getBoundingClientRect().width));
    const wrap = document.querySelector("table").parentElement;
    return {
      tampil: !!status && status.getBoundingClientRect().width > 0,
      baris: sel.length,
      tautan: sel.filter((c) => c.querySelector("a[href^='/npr/']")).length,
      kosong: sel.filter((c) => c.innerText.trim() === "").length,
      lebar,
      meluber: wrap.scrollWidth > wrap.clientWidth + 1,
    };
  });
  const lebarTetap = [120, 215, 90, 205, 120].every(
    (w, i) => Math.abs(w - h.lebar[i]) <= 1,
  );
  cek(
    h.tampil && h.baris > 0 && h.tautan > 0 && h.tautan + h.kosong === h.baris,
    "Remote 1366 px: kolom Status berisi tautan NPR aktif atau kosong",
    `${h.baris} site, ${h.tautan} tautan, ${h.kosong} kosong`,
  );
  cek(
    lebarTetap && !h.meluber,
    "Remote 1366 px: lebar kolom lain tetap dan tabel tidak meluber",
    `lebar ${h.lebar.join("/")}, meluber ${h.meluber}`,
  );
  await page.setViewportSize({ width: 1920, height: 1080 });
  await page.waitForTimeout(300);
  const tersembunyi = await page.evaluate(() => {
    const th = [...document.querySelectorAll("table thead th")].find(
      (t) => t.innerText.trim() === "Status",
    );
    return !th || th.getBoundingClientRect().width === 0;
  });
  cek(tersembunyi, "Remote 1920 px: kolom Status ringkas tersembunyi");
}

// Critique ulang F28: kartu "TT Menunggu Report" di Dashboard membuka daftar
// TT (bukan daftar NPR) dengan saringan Menunggu Report; jumlah TT di daftar
// sama dengan angka kartu dan dengan API (TT tanpa report, NPR belum Closed).
async function cekKartuTtMenunggu(page) {
  await page.goto(BASE + "/");
  const kartu = page.getByRole("button", { name: /^TT Menunggu Report/ });
  await kartu.waitFor();
  await page.waitForFunction(() => !document.body.innerText.includes("Memuat"));
  const angka = Number(
    (await kartu.getByTestId("angka-utama").innerText()).trim(),
  );
  await kartu.click();
  await page.waitForURL(/\/tt\?/, { timeout: 4000 }).catch(() => {});
  await page.locator("main h1").waitFor();
  await page.waitForFunction(() => !document.body.innerText.includes("Memuat"));
  await page.waitForTimeout(400);
  const judul = (await page.locator("main h1").innerText()).trim();
  const teks = await page
    .getByText(/^\d+ TT( sesuai filter)?$/)
    .first()
    .innerText()
    .catch(() => "");
  const jumlah = Number(teks.match(/^\d+/)?.[0] ?? -1);
  const chip = await page
    .getByRole("button", {
      name: "Hapus filter Report: Menunggu Report",
      exact: true,
    })
    .count();
  const api = await page.evaluate(async () => {
    const d = await (await fetch("/api/tickets")).json();
    return d.rows.filter((t) => !t.report && t.npr_status !== "CLOSED").length;
  });
  cek(
    new URL(page.url()).pathname === "/tt" &&
      judul === "Trouble Ticket" &&
      chip === 1 &&
      angka > 0 &&
      jumlah === angka &&
      api === angka,
    "Dashboard: kartu TT Menunggu Report membuka daftar TT bersaring Menunggu Report, jumlahnya sama dengan kartu",
    `alamat=${page.url().replace(BASE, "")}; judul "${judul}"; kartu ${angka}, daftar ${jumlah}, API ${api}`,
  );
}

// Review S1: NPR yang dibuka dari daftar Trouble Ticket tetap berada di menu
// Trouble Ticket (sidebar dan breadcrumb), juga setelah F5; breadcrumb kembali
// ke /tt. NPR yang dibuka dari daftar NPR tetap di menu NPR.
async function cekAsalTt(page, label, hp) {
  const menuAktif = async () => {
    if (hp) {
      await page.getByRole("button", { name: "Buka menu" }).click();
      await page.waitForTimeout(400);
    }
    const teks = await page
      .locator('nav[aria-label="Menu utama"] [aria-current=page]')
      .locator("visible=true")
      .first()
      .innerText()
      .catch(() => "?");
    if (hp) {
      await page.keyboard.press("Escape");
      await page.waitForTimeout(300);
    }
    return teks.trim();
  };
  const keadaan = async () => {
    await page.locator("main h1").waitFor();
    await page.waitForTimeout(400);
    const jejak = page.locator('nav[aria-label="Breadcrumb"]');
    return {
      url: page.url().replace(BASE, ""),
      menu: await menuAktif(),
      jejak: (await jejak.innerText()).replace(/\s+/g, " ").trim(),
      induk: await jejak.locator("a").last().getAttribute("href"),
    };
  };
  const tampil = (k) =>
    `${k.url} | menu ${k.menu} | "${k.jejak}" -> ${k.induk}`;

  await page.goto(BASE + "/tt");
  const tautan = page
    .locator(hp ? "main li a[href^='/npr/']" : "tbody a[href^='/npr/']")
    .locator("visible=true")
    .first();
  await tautan.waitFor();
  await tautan.click();
  await page.waitForURL(/\/npr\/\d+/, { timeout: 4000 }).catch(() => {});
  const dariTt = await keadaan();
  await page.reload();
  const setelahF5 = await keadaan();
  const okTt = (k) =>
    /^\/npr\/\d+\?asal=tt$/.test(k.url) &&
    k.menu === "Trouble Ticket" &&
    /Trouble Ticket \/ NPR\//.test(k.jejak) &&
    k.induk === "/tt";
  cek(
    okTt(dariTt) && okTt(setelahF5) && setelahF5.url === dariTt.url,
    `Trouble Ticket (${label}): NPR yang dibuka dari daftar TT tetap di menu Trouble Ticket, breadcrumb kembali ke /tt, juga setelah F5`,
    `${tampil(dariTt)}; F5: ${tampil(setelahF5)}`,
  );

  await page.goto(BASE + "/npr");
  const tautanNpr = page
    .locator(hp ? "main li a[href^='/npr/']" : "tbody a[href^='/npr/']")
    .locator("visible=true")
    .first();
  await tautanNpr.waitFor();
  await tautanNpr.click();
  await page.waitForURL(/\/npr\/\d+/, { timeout: 4000 }).catch(() => {});
  const dariNpr = await keadaan();
  cek(
    /^\/npr\/\d+$/.test(dariNpr.url) &&
      dariNpr.menu === "NPR" &&
      dariNpr.induk === "/npr",
    `NPR (${label}): detail yang dibuka dari daftar NPR tetap di menu NPR`,
    tampil(dariNpr),
  );
}

// Critique ulang F34, F35: dialog form panjang (Ubah dan Tambah Remote, TT
// Gamas Baru) hanya menggulir isiannya; tombol simpan terlihat tanpa
// menggulir. Di HP daftar site Gamas tidak punya gulir sendiri (tidak ada
// gulir di dalam gulir); di laptop tetap setinggi 13 rem (208 px).
async function cekDialogPanjang(page, label, hp) {
  const dialog = page.getByRole("dialog");
  const tombol = async (nama) => {
    const u = await dialog
      .getByRole("button", { name: nama, exact: true })
      .evaluate((b) => {
        const r = b.getBoundingClientRect();
        const d = b.closest("[role=dialog]").getBoundingClientRect();
        return {
          atas: Math.round(r.top),
          bawah: Math.round(r.bottom),
          dialog: Math.round(d.bottom),
          layar: innerHeight,
        };
      });
    return {
      ok: u.atas >= 0 && u.bawah <= u.layar && u.bawah <= u.dialog + 1,
      info: `${nama} ${u.atas}-${u.bawah}/${u.layar}`,
    };
  };
  const tutup = async () => {
    await page.keyboard.press("Escape");
    await dialog.waitFor({ state: "hidden" });
  };
  const ukur = [];

  await page.goto(BASE + "/remote");
  await page
    .getByRole("button", { name: /^Ubah / })
    .locator("visible=true")
    .first()
    .click();
  await dialog.locator("input[name=pic_phone]").waitFor();
  await page.waitForTimeout(400);
  ukur.push(["Ubah Remote", await tombol("Simpan")]);
  await page.screenshot({
    path: path.join(OUT, `${label}-dialog-ubah-remote.png`),
  });
  await tutup();
  await page
    .getByRole("button", { name: /Tambah Remote/ })
    .locator("visible=true")
    .first()
    .click();
  await dialog.locator("input[name=pic_phone]").waitFor();
  await page.waitForTimeout(400);
  ukur.push(["Tambah Remote", await tombol("Simpan")]);
  await tutup();

  await page.goto(BASE + "/gamas");
  await page
    .getByRole("button", { name: /TT Gamas Baru/ })
    .locator("visible=true")
    .first()
    .click();
  await dialog.getByTestId("gamas-hasil").waitFor();
  await dialog.locator("[role=checkbox]").first().waitFor();
  await page.waitForTimeout(400);
  ukur.push(["TT Gamas Baru", await tombol("Kirim TT Gamas")]);
  // Daftar site = pembungkus baris centang.
  const daftar = await dialog
    .locator("[role=checkbox]")
    .first()
    .evaluate((c) => {
      const el = c.closest("label").parentElement;
      return {
        gulir: getComputedStyle(el).overflowY,
        tinggi: el.clientHeight,
        isi: el.scrollHeight,
      };
    });
  await page.screenshot({
    path: path.join(OUT, `${label}-dialog-gamas-baru.png`),
  });
  await tutup();
  const okDaftar = hp
    ? !/auto|scroll/.test(daftar.gulir) && daftar.isi <= daftar.tinggi + 1
    : /auto|scroll/.test(daftar.gulir) && daftar.tinggi <= 210;
  cek(
    ukur.every(([, t]) => t.ok),
    `Dialog panjang (${label}): tombol Simpan/Kirim terlihat tanpa menggulir (Ubah Remote, Tambah Remote, TT Gamas Baru)`,
    ukur.map(([n, t]) => `${n}: ${t.info}`).join("; "),
  );
  cek(
    okDaftar,
    hp
      ? `TT Gamas Baru (${label}): daftar site tanpa gulir sendiri (tidak ada gulir di dalam gulir)`
      : `TT Gamas Baru (${label}): daftar site tetap bergulir sendiri, maks. 208 px`,
    `overflow-y ${daftar.gulir}, tinggi ${daftar.tinggi}, isi ${daftar.isi}`,
  );
}

async function cekTautanBaris(page, label, hp) {
  // TT membuka detail NPR-nya dengan ?asal=tt (review S1, cekAsalTt).
  const daftar = hp
    ? [
        ["NPR", "/npr", "a[href^='/npr/']"],
        ["Gamas", "/gamas", "a[href^='/gamas/']"],
        ["TT", "/tt", "a[href^='/npr/']", /^\/npr\/\d+\?asal=tt$/],
        ["Customer", "/customer", "a[href^='/remote?customer=']"],
      ]
    : [
        ["NPR", "/npr", "tbody a[href^='/npr/']"],
        ["Gamas", "/gamas", "tbody a[href^='/gamas/']"],
        ["TT", "/tt", "tbody a[href^='/npr/']", /^\/npr\/\d+\?asal=tt$/],
        ["Customer", "/customer", "tbody a[href^='/remote?customer=']"],
        ["Dashboard", "/", "tbody a[href^='/npr/']"],
      ];
  for (const [nama, alamat, pemilih, pola] of daftar) {
    await page.goto(BASE + alamat);
    const tautan = page.locator(pemilih).locator("visible=true").first();
    await tautan.waitFor();
    const href = await tautan.getAttribute("href");
    const awal = page.url();
    let info = `href=${href}`;
    let ok =
      !!href &&
      (pola ?? /^\/(npr\/\d+|gamas\/\d+|remote\?customer=\d+)$/).test(href);
    if (!hp) {
      // Ctrl+klik membuka tab baru; halaman asal tidak berpindah.
      const [baru] = await Promise.all([
        page.context().waitForEvent("page"),
        tautan.click({ modifiers: ["Control"] }),
      ]);
      await baru.waitForLoadState();
      const urlBaru = baru.url();
      await baru.close();
      ok = ok && urlBaru === BASE + href && page.url() === awal;
      info += `; tab baru=${urlBaru.replace(BASE, "")}`;
    }
    // Tab/fokus lalu Enter (laptop) atau ketuk (HP) membuka detailnya.
    await tautan.focus();
    if (hp) await tautan.click();
    else await page.keyboard.press("Enter");
    await page.waitForURL(BASE + href, { timeout: 4000 }).catch(() => {});
    ok = ok && page.url() === BASE + href;
    info += `; buka=${page.url().replace(BASE, "")}`;
    cek(
      ok,
      `${nama} (${label}): nomor dokumen berupa tautan, ${hp ? "ketuk membuka detail" : "Ctrl+klik membuka tab baru, Enter membuka detail"}`,
      info,
    );
  }
  if (!hp) {
    // Klik di bagian lain baris tetap membuka detail.
    await page.goto(BASE + "/npr");
    await page.waitForSelector("table tbody tr");
    await page.locator("table tbody tr").first().locator("td").nth(1).click();
    await page.waitForURL(/\/npr\/\d+$/, { timeout: 4000 }).catch(() => {});
    cek(
      /\/npr\/\d+$/.test(page.url()),
      `NPR (${label}): klik di bagian lain baris tetap membuka detail`,
    );
  }
}
const tanpaGeserHorizontal = (page) =>
  page.evaluate(
    () => document.documentElement.scrollWidth <= window.innerWidth,
  );

async function nomorTabelNpr(page) {
  await page.waitForTimeout(400);
  return page.$$eval("table tbody tr td:first-child div.font-semibold", (el) =>
    el.map((e) => e.textContent.trim()),
  );
}
const urutNaik = (a) =>
  a.every((v, i) => i === 0 || a[i - 1].localeCompare(v) <= 0);
const urutTurun = (a) =>
  a.every((v, i) => i === 0 || a[i - 1].localeCompare(v) >= 0);
const BULAN_PENDEK = {
  Jan: 0,
  Feb: 1,
  Mar: 2,
  Apr: 3,
  Mei: 4,
  Jun: 5,
  Jul: 6,
  Agu: 7,
  Sep: 8,
  Okt: 9,
  Nov: 10,
  Des: 11,
};
// Kolom Mulai ("18 Okt 2026, 00.14") diubah ke angka supaya bisa dibandingkan.
async function mulaiTabelNpr(page) {
  await page.waitForTimeout(400);
  const teks = await page.$$eval("table tbody tr td:nth-child(4)", (td) =>
    td.map((t) => t.innerText.split("\n")[0].trim()),
  );
  return teks.map((t) => {
    const m = t.match(/^(\d{1,2}) (\w{3}) (\d{4}), (\d{2})\.(\d{2})/);
    return m ? Date.UTC(+m[3], BULAN_PENDEK[m[2]], +m[1], +m[4], +m[5]) : NaN;
  });
}
const naikAngka = (a) =>
  a.length > 1 &&
  a.every((v, i) => !Number.isNaN(v) && (i === 0 || a[i - 1] <= v));
const turunAngka = (a) =>
  a.length > 1 &&
  a.every((v, i) => !Number.isNaN(v) && (i === 0 || a[i - 1] >= v));

async function unduhDanCek(page, pemicu, awalan, nama) {
  const [unduhan] = await Promise.all([
    page.waitForEvent("download", { timeout: 15000 }),
    pemicu(),
  ]);
  const file = path.join(OUT, unduhan.suggestedFilename());
  await unduhan.saveAs(file);
  const ukuran = fs.statSync(file).size;
  const kepala = fs.readFileSync(file).subarray(0, 5).toString();
  cek(
    kepala === "%PDF-" &&
      ukuran > 3000 &&
      unduhan.suggestedFilename().startsWith(awalan),
    nama,
    `${unduhan.suggestedFilename()}, ${Math.round(ukuran / 1024)} KB`,
  );
  return file;
}

(async () => {
  const browser = await chromium.launch();

  // ---------- Laptop 1366×820 ----------
  const ctx = await browser.newContext({
    viewport: { width: 1366, height: 820 },
    acceptDownloads: true,
  });
  const page = await ctx.newPage();
  page.on("console", (m) => m.type() === "error" && galatKonsol.push(m.text()));
  await masuk(page);

  // 1. Urutan kolom No. NPR (diurutkan di server). Semua status supaya ada
  // halaman 2 (sejak 7.3 /npr menyaring Aktif).
  await page.goto(BASE + "/npr?status=semua");
  await page.waitForSelector("table tbody tr");
  const kepalaNomor = page.locator("th", { hasText: "No. NPR" });
  await kepalaNomor.locator("button").click();
  let nomor = await nomorTabelNpr(page);
  const arah1 = await kepalaNomor.getAttribute("aria-sort");
  await kepalaNomor.locator("button").click();
  let nomor2 = await nomorTabelNpr(page);
  const arah2 = await kepalaNomor.getAttribute("aria-sort");
  const benar1 = arah1 === "ascending" ? urutNaik(nomor) : urutTurun(nomor);
  const benar2 = arah2 === "ascending" ? urutNaik(nomor2) : urutTurun(nomor2);
  cek(
    benar1 && benar2 && arah1 !== arah2 && nomor.length > 1,
    "Urut No. NPR naik dan turun",
    `${arah1}: ${nomor[0]} … ${nomor.at(-1)}; ${arah2}: ${nomor2[0]} … ${nomor2.at(-1)}`,
  );
  // Halaman 2 tetap mengikuti urutan
  const berikut = page.getByRole("button", { name: "Halaman berikutnya" });
  if (await berikut.isEnabled().catch(() => false)) {
    await berikut.click();
    const nomorHal2 = await nomorTabelNpr(page);
    const lanjut =
      arah2 === "ascending"
        ? nomor2.at(-1).localeCompare(nomorHal2[0]) <= 0
        : nomor2.at(-1).localeCompare(nomorHal2[0]) >= 0;
    cek(
      lanjut,
      "Halaman 2 melanjutkan urutan No. NPR",
      `${nomor2.at(-1)} → ${nomorHal2[0]}`,
    );
  } else
    cek(
      false,
      "Halaman 2 melanjutkan urutan No. NPR",
      "tombol halaman berikutnya tidak aktif",
    );

  // 1b. Urut Status (gagal di sesi lalu karena hanya 1 NPR)
  await page.goto(BASE + "/npr");
  await page.waitForSelector("table tbody tr");
  const kepalaStatus = page.locator("th", { hasText: "Status" });
  await kepalaStatus.locator("button").click();
  await page.waitForTimeout(400);
  const status1 = await page.$$eval("table tbody tr td:nth-child(5)", (e) =>
    e.map((x) => x.textContent.trim()),
  );
  await kepalaStatus.locator("button").click();
  await page.waitForTimeout(400);
  const status2 = await page.$$eval("table tbody tr td:nth-child(5)", (e) =>
    e.map((x) => x.textContent.trim()),
  );
  cek(
    new Set(status1).size > 1 && status1[0] !== status2[0],
    "Urut Status (server)",
    `${status1[0]} … ${status1.at(-1)} lalu ${status2[0]} … ${status2.at(-1)}`,
  );

  // 1c. Posisi kolom tidak bergeser saat filter diganti
  await page.goto(BASE + "/npr");
  await page.waitForSelector("table tbody tr");
  const posisi = () =>
    page.$$eval("table thead th", (th) =>
      th.map((t) => Math.round(t.getBoundingClientRect().left)),
    );
  const posAwal = await posisi();
  const jumlahAwal = await page.locator("table tbody tr").count();
  for (const k of ["pending_customer", "menunggu_report", "pending_tm"]) {
    await page.goto(BASE + "/npr?kondisi=" + k);
    await page.waitForTimeout(800);
    const pos = await posisi();
    const jumlah = await page.locator("table tbody tr").count();
    const ringkas = (
      await page
        .locator("text=/^\\d+ NPR/")
        .first()
        .textContent()
        .catch(() => "?")
    ).trim();
    cek(
      JSON.stringify(posAwal) === JSON.stringify(pos) &&
        jumlah > 0 &&
        jumlah < jumlahAwal,
      `Filter kondisi=${k} menyaring dan kolom tidak bergeser`,
      `${ringkas}, ${jumlah} baris dari ${jumlahAwal}`,
    );
    if (k === "pending_customer")
      await page.screenshot({ path: path.join(OUT, "laptop-npr-filter.png") });
  }
  await page.screenshot({ path: path.join(OUT, "laptop-npr.png") });

  // 1d. Dari Dashboard (?kondisi=…) tanpa urutan dipilih: terlama dulu, dan
  // panah urut tampil di kolom Mulai (↑), bukan di No. NPR.
  const arahKolom = (teks) =>
    page.locator("table thead th", { hasText: teks }).getAttribute("aria-sort");
  const klikKepala = (teks) =>
    page.locator("table thead th", { hasText: teks }).locator("button").click();
  await page.goto(BASE + "/npr?kondisi=pending_tm");
  await page.waitForSelector("table tbody tr");
  let mulai = await mulaiTabelNpr(page);
  cek(
    (await arahKolom("Mulai")) === "ascending" &&
      (await arahKolom("No. NPR")) === "none" &&
      naikAngka(mulai),
    "Dari Dashboard: terlama dulu dan panah di Mulai ↑",
    `No. NPR ${await arahKolom("No. NPR")}, Mulai ${await arahKolom("Mulai")}, ${mulai.length} baris`,
  );
  await page.screenshot({ path: path.join(OUT, "laptop-npr-dashboard.png") });
  await klikKepala("No. NPR");
  nomor = await nomorTabelNpr(page);
  cek(
    (await arahKolom("No. NPR")) === "descending" &&
      (await arahKolom("Mulai")) === "none" &&
      urutTurun(nomor) &&
      nomor.length > 1,
    "Dari Dashboard: klik No. NPR memberi nomor terbaru dulu",
    `${nomor[0]} … ${nomor.at(-1)}`,
  );
  await klikKepala("No. NPR");
  nomor = await nomorTabelNpr(page);
  cek(
    (await arahKolom("No. NPR")) === "ascending" && urutNaik(nomor),
    "Dari Dashboard: klik No. NPR lagi membalik ke nomor terlama dulu",
    `${nomor[0]} … ${nomor.at(-1)}`,
  );
  await page.goto(BASE + "/npr?kondisi=pending_tm");
  await page.waitForSelector("table tbody tr");
  await klikKepala("Mulai");
  mulai = await mulaiTabelNpr(page);
  cek(
    (await arahKolom("Mulai")) === "descending" && turunAngka(mulai),
    "Dari Dashboard: klik Mulai membalik ke gangguan terbaru dulu",
  );
  await page.goto(BASE + "/npr?kondisi=pending_tm");
  await page.waitForSelector("table tbody tr");
  await page.getByRole("button", { name: "Hapus filter Pending TM" }).click();
  await page.waitForTimeout(600);
  nomor = await nomorTabelNpr(page);
  // Sejak 7.3: menghapus kondisi Dashboard tidak menambah saringan Aktif;
  // semua status ditulis di alamat.
  cek(
    page.url() === BASE + "/npr?status=semua" &&
      (await arahKolom("No. NPR")) === "descending" &&
      (await arahKolom("Mulai")) === "none" &&
      urutTurun(nomor),
    "Hapus filter Dashboard: semua status (status=semua), urutan biasa No. NPR ↓",
    `${page.url().replace(BASE, "")}, ${nomor[0]} … ${nomor.at(-1)}`,
  );

  // 2. Link /npr/<id> dibuka di tab baru
  await page.goto(BASE + "/npr");
  await page.waitForSelector("table tbody tr");
  const noPertama = (await nomorTabelNpr(page))[0];
  await page.locator("table tbody tr").first().click();
  await page.waitForURL(/\/npr\/\d+$/);
  const alamatDetail = page.url();
  const tabBaru = await ctx.newPage();
  await tabBaru.goto(alamatDetail);
  await tabBaru
    .waitForSelector(`text=${noPertama}`, { timeout: 10000 })
    .catch(() => {});
  const adaNomor = await tabBaru.locator(`text=${noPertama}`).count();
  cek(
    adaNomor > 0,
    "Link /npr/<id> dibuka di tab baru menampilkan NPR yang sama",
    `${alamatDetail.replace(BASE, "")} → ${noPertama}, judul "${await tabBaru.title()}"`,
  );
  await tabBaru.reload();
  await tabBaru.waitForTimeout(800);
  cek(
    (await tabBaru.locator(`text=${noPertama}`).count()) > 0 &&
      tabBaru.url() === alamatDetail,
    "Detail NPR tetap terbuka setelah F5",
  );
  await tabBaru.screenshot({ path: path.join(OUT, "laptop-npr-detail.png") });
  await tabBaru.close();

  // 2b. Link dibuka tanpa sesi (browser lain): setelah login, ke halaman mana?
  const ctxLain = await browser.newContext({
    viewport: { width: 1366, height: 820 },
  });
  const pLain = await ctxLain.newPage();
  await pLain.goto(alamatDetail);
  await pLain.locator("input[name=username]").fill(USER);
  await pLain.locator("input[name=password]").fill(SANDI);
  await pLain.locator("button[type=submit]").click();
  await pLain.waitForTimeout(1500);
  const sampaiDetail = (await pLain.locator(`text=${noPertama}`).count()) > 0;
  cek(
    sampaiDetail,
    "Link /npr/<id> tanpa sesi: setelah login langsung ke NPR tersebut",
    `alamat setelah login ${pLain.url().replace(BASE, "")}`,
  );
  await ctxLain.close();

  // 3. Unduh PDF TT (dari daftar TT dan dari detail NPR)
  await page.goto(BASE + "/tt");
  await page.waitForSelector("table tbody tr");
  const tombolPdfTt = page
    .locator("table")
    .getByRole("button", { name: /^Unduh PDF TT/ })
    .first();
  const pdfTt = await unduhDanCek(
    page,
    () => tombolPdfTt.click(),
    "TT-",
    "Unduh PDF TT dari daftar TT",
  );
  await page.screenshot({ path: path.join(OUT, "laptop-tt.png") });
  // Detail NPR yang punya TT
  await page.goto(BASE + "/npr?kondisi=menunggu_report");
  await page.waitForTimeout(600);
  const barisEsk = page.locator("table tbody tr").first();
  if (await barisEsk.count()) {
    await barisEsk.click();
    await page.waitForURL(/\/npr\/\d+$/);
    await page.waitForTimeout(600);
    const st = await page
      .locator("text=/^(Eskalasi|Closed|Pending|Open)$/")
      .first()
      .textContent()
      .catch(() => "?");
    await unduhDanCek(
      page,
      () => page.getByRole("button", { name: "Unduh PDF TT" }).click(),
      "TT-",
      `Unduh PDF TT dari detail NPR berstatus ${st} (TT belum Close)`,
    );
    await page.screenshot({ path: path.join(OUT, "laptop-npr-eskalasi.png") });
  } else cek(false, "Unduh PDF TT dari detail NPR", "filter eskalasi kosong");

  // 4. Unduh PDF Gamas (dari daftar dan dari detail /gamas/:id)
  await page.goto(BASE + "/gamas");
  await page.waitForSelector("table tbody tr");
  const pdfGamas = await unduhDanCek(
    page,
    () =>
      page
        .locator("table")
        .getByRole("button", { name: /^Unduh PDF GAMAS/i })
        .first()
        .click(),
    "GAMAS-",
    "Unduh PDF Gamas dari daftar Gamas",
  );
  await page.screenshot({ path: path.join(OUT, "laptop-gamas.png") });
  await page.locator("table tbody tr").first().click();
  await page.waitForURL(/\/gamas\/\d+$/);
  const alamatGamas = page.url();
  await unduhDanCek(
    page,
    () => page.getByRole("button", { name: "Unduh PDF" }).click(),
    "GAMAS-",
    "Unduh PDF Gamas dari detail Gamas",
  );
  await page.reload();
  await page.waitForTimeout(800);
  cek(
    page.url() === alamatGamas &&
      (await page.getByRole("button", { name: "Unduh PDF" }).count()) > 0,
    "Detail Gamas tetap terbuka setelah F5",
    alamatGamas.replace(BASE, ""),
  );

  // 5. /sla?bulan=… lalu F5
  const bulanLalu = (() => {
    const d = new Date(Date.now() + 7 * 3600e3);
    d.setUTCDate(1);
    d.setUTCMonth(d.getUTCMonth() - 1);
    return d.toISOString().slice(0, 7);
  })();
  await page.goto(BASE + `/sla?bulan=${bulanLalu}`);
  await page.waitForTimeout(1000);
  const periode1 =
    (await page
      .getByRole("group", { name: "Periode laporan" })
      .textContent()
      .catch(() => "")) ||
    (await page.locator("[aria-label='Periode laporan']").textContent());
  await page.reload();
  await page.waitForTimeout(1000);
  const periode2 = await page
    .locator("[aria-label='Periode laporan']")
    .textContent();
  cek(
    page.url().endsWith(`/sla?bulan=${bulanLalu}`) &&
      periode1 === periode2 &&
      periode2.trim() === namaBulan(bulanLalu),
    "/sla?bulan=… tetap di bulan yang sama setelah F5",
    `${bulanLalu} → "${periode2.trim()}"`,
  );
  await page.screenshot({ path: path.join(OUT, "laptop-sla.png") });
  // Bulan berikutnya → kembali ke bulan ini, alamat tanpa ?bulan
  await page.getByRole("button", { name: "Bulan berikutnya" }).click();
  await page.waitForTimeout(600);
  cek(
    page.url() === BASE + "/sla",
    "Pindah ke bulan ini menghapus ?bulan dari alamat",
    page.url().replace(BASE, ""),
  );
  await page.goBack();
  await page.waitForTimeout(600);
  cek(
    page.url() === alamatGamas,
    "Back setelah ganti bulan kembali ke halaman sebelum SLA (ganti bulan tidak menambah riwayat)",
    page.url().replace(BASE, ""),
  );

  // 6. Durasi di bawah 1 jam ditulis dalam menit (bukan "0 jam"), dan jam
  // tidak lagi diikuti titik pemisah ("11.09 · …").
  const teksSel = () =>
    page.$$eval("table tbody td", (td) => td.map((t) => t.innerText.trim()));
  await page.goto(BASE + "/");
  await page.waitForTimeout(1000);
  const selDashboard = await teksSel();
  await page.goto(BASE + "/npr");
  await page.waitForSelector("table tbody tr");
  await page.waitForTimeout(400);
  const selNpr = await teksSel();
  const semuaSel = [...selDashboard, ...selNpr];
  cek(
    semuaSel.length > 0 && !semuaSel.some((t) => /(^|\n)0\sjam/.test(t)),
    'Dashboard dan daftar NPR: tidak ada durasi "0 jam"',
    semuaSel
      .flatMap((t) => t.split("\n"))
      .filter((t) => /\d\smenit/.test(t))
      .slice(0, 3)
      .join("; ") || "tidak ada durasi di bawah 1 jam",
  );
  const barisWaktuRiwayat = () =>
    page.$$eval("ol > li > div > span.text-xs", (s) =>
      s.map((x) => x.innerText.trim()),
    );
  await page.goto(BASE + "/npr?kondisi=menunggu_report");
  await page.waitForSelector("table tbody tr");
  await page.locator("table tbody tr").first().click();
  await page.waitForURL(/\/npr\/\d+$/);
  await page.waitForTimeout(600);
  const riwayatNpr = await barisWaktuRiwayat();
  cek(
    riwayatNpr.length > 1 &&
      riwayatNpr.every(
        (t) => /\d{2}\.\d{2} oleh \S/.test(t) && !t.includes("·"),
      ),
    'Riwayat NPR: jam lalu "oleh" nama, tanpa titik pemisah',
    riwayatNpr[0],
  );
  // Jarak kiri dan kanan titik di "Remote Down · Pending TM" diukur per huruf.
  const jarakTitik = await page.$$eval("ol > li", (lis) =>
    lis
      .map((li) => {
        const baris = [...li.querySelectorAll("div")].find((d) =>
          d.textContent.includes("· Pending"),
        );
        if (!baris) return null;
        const huruf = [];
        const jalan = document.createTreeWalker(baris, NodeFilter.SHOW_TEXT);
        while (jalan.nextNode()) {
          const n = jalan.currentNode;
          for (let i = 0; i < n.length; i++) {
            if (/\s/.test(n.data[i])) continue;
            const r = document.createRange();
            r.setStart(n, i);
            r.setEnd(n, i + 1);
            huruf.push({ c: n.data[i], k: r.getBoundingClientRect() });
          }
        }
        const i = huruf.findIndex((h) => h.c === "·");
        if (i < 1 || i >= huruf.length - 1) return null;
        const bulat = (x) => Math.round(x * 10) / 10;
        return [
          bulat(huruf[i].k.left - huruf[i - 1].k.right),
          bulat(huruf[i + 1].k.left - huruf[i].k.right),
        ];
      })
      .filter(Boolean),
  );
  cek(
    jarakTitik.length > 0 &&
      jarakTitik.every(([kiri, kanan]) => Math.abs(kiri - kanan) <= 1),
    "Riwayat NPR: jarak kiri dan kanan titik sama",
    jarakTitik.length
      ? `kiri ${jarakTitik[0][0]} px, kanan ${jarakTitik[0][1]} px`
      : "baris tidak ditemukan",
  );
  await page.goto(BASE + "/gamas");
  await page.waitForSelector("table tbody tr");
  await page.locator("table tbody tr").first().click();
  await page.waitForURL(/\/gamas\/\d+$/);
  await page.waitForTimeout(600);
  const riwayatGamas = await barisWaktuRiwayat();
  cek(
    riwayatGamas.length > 0 &&
      riwayatGamas.every(
        (t) => /\d{2}\.\d{2} oleh \S/.test(t) && !t.includes("·"),
      ),
    'Riwayat Gamas: jam lalu "oleh" nama, tanpa titik pemisah',
    riwayatGamas[0],
  );
  // 7. Kategori pending hanya TM atau Customer ("Belum Dikategorikan"
  // dihapus). NPR Open tetap Pending TM. Memilih Pending Customer di form
  // menampilkan pengingat bukti teknisi; form tidak dikirim.
  await page.goto(BASE + "/");
  await page.waitForTimeout(1000);
  const teksDashboard = await page.locator("main").innerText();
  // Semua status: cek ini butuh NPR Closed (sejak 7.3 /npr menyaring Aktif).
  await page.goto(BASE + "/npr?status=semua");
  await page.waitForSelector("table tbody tr");
  await page.waitForTimeout(400);
  const indeksKolom = (judul) =>
    page.$$eval(
      "table thead th",
      (th, j) => th.findIndex((t) => t.innerText.trim().startsWith(j)),
      judul,
    );
  const kolomPending = await indeksKolom("Pending");
  const kolomStatus = await indeksKolom("Status");
  // [status, pending] per baris. NPR Closed tidak menampilkan pihak yang
  // ditunggu ("—"); NPR lain hanya TM atau Customer.
  const nilaiPending = await page.$$eval(
    "table tbody tr",
    (tr, [i, j]) =>
      tr.map((r) => [
        r.children[j]?.innerText.trim(),
        r.children[i]?.innerText.trim(),
      ]),
    [kolomPending, kolomStatus],
  );
  const teksNpr = await page.locator("main").innerText();
  cek(
    !/Belum Dikategorikan|Belum Dipilih/.test(teksDashboard + teksNpr) &&
      nilaiPending.some(([st]) => st === "Closed") &&
      nilaiPending.every(([st, v]) =>
        st === "Closed" ? v === "—" : v === "TM" || v === "Customer",
      ),
    'Dashboard dan daftar NPR tanpa "Belum Dikategorikan"; Pending hanya TM atau Customer, kosong untuk NPR Closed',
    [...new Set(nilaiPending.map(([st, v]) => `${st}:${v}`))].join(", "),
  );
  // Sel status berisi persis "Open" (teks baris tersambung tanpa spasi).
  await page
    .locator("table tbody tr")
    .filter({ has: page.locator("td", { hasText: /^Open$/ }) })
    .first()
    .click();
  await page.waitForURL(/\/npr\/\d+$/);
  await page.waitForTimeout(600);
  const selPending = (
    await page
      .locator("dl > div", { has: page.locator("dt", { hasText: "Pending" }) })
      .innerText()
  ).replace(/\s+/g, " ");
  cek(/Pending TM/.test(selPending), "Detail NPR Open: Pending TM", selPending);
  const pilihPending = page.locator(
    "xpath=//span[normalize-space(text())='Pending oleh']/..//button[@role='combobox']",
  );
  const pengingat = page.locator("text=/Pending Customer hanya untuk/");
  const adaPengingatAwal = await pengingat.count();
  await pilihPending.click();
  await page.getByRole("option", { name: "Pending Customer" }).click();
  await page.waitForTimeout(300);
  const adaPengingat = await pengingat.isVisible();
  await page.screenshot({ path: path.join(OUT, "laptop-npr-pengingat.png") });
  await pilihPending.click();
  await page.getByRole("option", { name: "Pending TM" }).click();
  await page.waitForTimeout(300);
  cek(
    adaPengingatAwal === 0 && adaPengingat && (await pengingat.count()) === 0,
    "Form tindakan: pengingat muncul saat memilih Pending Customer dan hilang saat kembali ke TM",
  );

  const urlNprOpen = page.url();
  await cekIsianClose(page, urlNprOpen, "laptop");
  await page.goto(BASE + "/gamas");
  await page.waitForSelector("table tbody tr");
  await page
    .locator("table tbody tr")
    .filter({ has: page.locator("td", { hasText: /^(Open|Ditangani)$/ }) })
    .first()
    .click();
  await page.waitForURL(/\/gamas\/\d+$/);
  const urlGamasAktif = page.url();
  await cekTutupGamas(page, urlGamasAktif, "laptop");
  await cekNonaktifkanPengguna(page, "laptop");
  await cekFilterAlamat(page, "laptop");
  await cekFilterHalamanLain(page, "laptop");
  await cekTautanBaris(page, "laptop", false);
  await cekKartuTtMenunggu(page);
  await cekAsalTt(page, "laptop", false);
  await cekDialogPanjang(page, "laptop", false);
  await cekMuatUlang(page, "laptop");
  await cekGalatDanDraf(page, urlNprOpen, "laptop");
  await cekGamasBaruCari(page, "laptop");
  await cekNprPerSiteGamas(page, "laptop");
  await cekJamGamasSama(page, urlGamasAktif);
  await cekLabelReportDanCatatanSla(page, urlGamasAktif);
  await cekWaktuDanWajibIsi(page, urlNprOpen, urlGamasAktif);
  await cekGagalDanTindakanBaru(page);
  await cekJudulTindakanUrut(page);
  await cekSlaSementara(page, "laptop");
  await cekSejakTt(page, "laptop");
  await cekCariSite(page, "laptop", true);
  await cekPeringatanSiteAktif(page, "laptop");
  await cekStatusRemote(page);
  await cekWarnaSlaDanTandaRemote(page);
  await cekUbahRemote(page, "laptop", 0, "081234500001");
  await cekUbahCustomer(page);
  await cekNprAktifBawaan(page);
  await cekCariLuarSaringan(page);
  await cekTtAktifBawaan(page);
  await cekGamasTutupNprSaatIni(page);
  await cekDetailTidakDitemukanDanDurasi(page);
  await cekGamasDashboardDanPanah(page);
  await cekPintasan(page, urlNprOpen);
  await cekPenandaSeragam(page);
  await cekBentukStatus(page);
  await cekTidakTerpotong(page);
  await cekLabelJenis(page, urlNprOpen);
  await cekKondisiNprBaru(page);
  await cekNamaSiteDanContoh(page);

  // Kolom Gangguan Terakhir di Remote baru tampil mulai lebar 1880 px.
  await page.setViewportSize({ width: 1920, height: 1080 });
  await page.goto(BASE + "/remote");
  await page.waitForSelector("table tbody tr");
  await page.waitForTimeout(600);
  const kolomTerakhir = await page.$$eval("table thead th", (th) =>
    th.findIndex((t) => t.innerText.trim() === "Gangguan Terakhir"),
  );
  const isiTerakhir = (
    await page.$$eval(
      `table tbody tr td:nth-child(${kolomTerakhir + 1})`,
      (td) => td.map((t) => t.innerText.trim()),
    )
  ).filter((t) => t !== "Belum ada NPR");
  const terakhirBenar = isiTerakhir.every((t) => {
    const baris = t.split("\n");
    return (
      baris.length === 3 &&
      !baris[1].includes("·") &&
      /^(Selesai dalam \d+\s(menit|jam|hari)|Masih aktif$)/.test(baris[2]) &&
      !/(^|\s)0\sjam/.test(t)
    );
  });
  cek(
    kolomTerakhir >= 0 && isiTerakhir.length > 0 && terakhirBenar,
    "Remote 1920 px: Gangguan Terakhir tanpa titik setelah jam, lama di baris sendiri",
    `${isiTerakhir.length} site; contoh: ${(isiTerakhir.find((t) => /menit/.test(t)) ?? isiTerakhir[0] ?? "").replaceAll("\n", " / ")}`,
  );
  await page.screenshot({ path: path.join(OUT, "laptop-remote-1920.png") });

  // 8. Dashboard (langkah 6.1): daftar NPR Aktif di atas grafik "NPR Masuk per
  // Hari". Di 1920 px NPR Aktif sejajar dengan panel Pihak yang Ditunggu, dan
  // di 1366x820 judul serta baris pertama NPR Aktif terlihat tanpa scroll.
  const atasPanel = async (judul) =>
    (await page.locator("h2", { hasText: judul }).first().boundingBox())?.y ??
    -1;
  await page.goto(BASE + "/");
  await page.locator("h2", { hasText: "NPR Masuk per Hari" }).waitFor();
  const lebar = {
    grafik: await atasPanel("NPR Masuk per Hari"),
    aktif: await atasPanel("NPR Aktif"),
    pihak: await atasPanel("Pihak yang Ditunggu"),
  };
  await page.screenshot({ path: path.join(OUT, "laptop-dashboard-1920.png") });
  await page.setViewportSize({ width: 1366, height: 820 });
  await page.waitForTimeout(300);
  const laptop = {
    grafik: await atasPanel("NPR Masuk per Hari"),
    aktif: await atasPanel("NPR Aktif"),
    barisPertama: await page.evaluate(() => {
      const h = [...document.querySelectorAll("h2")].find((e) =>
        e.textContent.includes("NPR Aktif"),
      );
      const baris = h
        ?.closest("section")
        ?.querySelector("table tbody tr, ul li");
      const b = baris?.getBoundingClientRect();
      return b ? Math.round(b.bottom) : -1;
    }),
  };
  await page.screenshot({
    path: path.join(OUT, "laptop-dashboard.png"),
    fullPage: true,
  });
  cek(
    lebar.aktif >= 0 &&
      lebar.aktif < lebar.grafik &&
      Math.abs(lebar.aktif - lebar.pihak) <= 2 &&
      laptop.aktif >= 0 &&
      laptop.aktif < laptop.grafik,
    "Dashboard: NPR Aktif di atas grafik (1920 px sejajar Pihak yang Ditunggu)",
    `1920: NPR Aktif ${lebar.aktif}, grafik ${lebar.grafik}, Pihak ${lebar.pihak}; 1366: NPR Aktif ${laptop.aktif}, grafik ${laptop.grafik}`,
  );
  cek(
    laptop.barisPertama > 0 && laptop.barisPertama <= 820,
    "Dashboard 1366x820: judul dan baris pertama NPR Aktif terlihat tanpa scroll",
    `bawah baris pertama ${laptop.barisPertama} px dari 820`,
  );

  // 9. Berkas halaman versi lama sudah tidak ada (server baru diperbarui).
  // a. Unduhan halaman di latar yang gagal tidak memuat ulang Dashboard
  //    (isian form tidak boleh hilang).
  // b. Membuka halaman itu: muat ulang otomatis sekali, lalu pesan dengan
  //    tombol Muat ulang, bukan layar kosong.
  // Konteks terpisah supaya galat 404 buatan tidak tercampur dengan galat
  // konsol yang dilaporkan.
  const ctxGagal = await browser.newContext({
    viewport: { width: 1366, height: 820 },
  });
  const pg = await ctxGagal.newPage();
  await masuk(pg);
  const polaSla = /\/assets\/Sla-[^/]+\.js$/;
  await pg.route(polaSla, (r) => r.fulfill({ status: 404, body: "" }));
  let jumlahMuat = 0;
  pg.on("load", () => jumlahMuat++);
  await pg.goto(BASE + "/");
  await pg.waitForTimeout(5000);
  const muatDashboard = jumlahMuat;
  const dashboardTetap = await pg
    .locator("h2", { hasText: "NPR Aktif" })
    .isVisible();
  jumlahMuat = 0;
  await pg.goto(BASE + "/sla");
  await pg.waitForTimeout(4000);
  const pesanGagal = await pg.getByText("Halaman gagal dimuat").isVisible();
  const muatSla = jumlahMuat; // sebelum tombol Muat ulang diklik
  await pg.screenshot({ path: path.join(OUT, "laptop-gagal-muat.png") });
  await pg.unroute(polaSla);
  await pg.getByRole("button", { name: "Muat ulang" }).click();
  await pg
    .locator("h1", { hasText: "Laporan SLA" })
    .waitFor({ timeout: 10000 });
  cek(
    muatDashboard === 1 && dashboardTetap,
    "Unduhan halaman di latar gagal: Dashboard tidak dimuat ulang",
    `${muatDashboard} kali dimuat`,
  );
  cek(
    muatSla === 2 && pesanGagal,
    "Berkas halaman hilang: muat ulang sekali, lalu pesan; tombol Muat ulang memulihkan",
    `${muatSla} kali dimuat sebelum tombol`,
  );
  await ctxGagal.close();

  // 10. Rapikan kecil dari review UI/UX (paket C).
  // a. Daftar NPR: durasi berjalan 24 jam atau lebih berwarna (sama dengan
  //    Dashboard), di bawah 24 jam abu-abu. Mulai dari semua status supaya
  //    langkah b benar-benar memilih saringan Aktif (sejak 7.3 bawaan /npr).
  await page.goto(BASE + "/npr?status=semua");
  await page.waitForSelector("table tbody tr");
  await page.waitForTimeout(400);
  const durasiBerjalan = await page.$$eval("table tbody td div", (d) =>
    d
      .filter((x) => /berjalan$/.test(x.innerText.trim()))
      .map((x) => [
        x.innerText.trim(),
        /text-(rose|amber)-700/.test(x.className),
      ]),
  );
  cek(
    durasiBerjalan.some(([t]) => /hari/.test(t)) &&
      durasiBerjalan.every(([t, warna]) => /hari/.test(t) === warna),
    "Daftar NPR: durasi berjalan 24 jam atau lebih berwarna",
    durasiBerjalan
      .slice(0, 3)
      .map(
        ([t, w]) => `${t.replaceAll("\u00a0", " ")}${w ? " (berwarna)" : ""}`,
      )
      .join("; "),
  );
  // b. Filter Status "Aktif (belum Closed)" (disaring di server).
  await page.getByRole("button", { name: /^Filter/ }).click();
  await page.getByRole("combobox").filter({ hasText: "Semua Status" }).click();
  await page.getByRole("option", { name: "Aktif (belum Closed)" }).click();
  await page.keyboard.press("Escape");
  await page.waitForTimeout(800);
  const statusAktif = await page.$$eval(
    "table tbody tr",
    (tr, j) => tr.map((r) => r.children[j]?.innerText.trim()),
    await indeksKolom("Status"),
  );
  cek(
    statusAktif.length > 0 && !statusAktif.includes("Closed"),
    "Filter Status Aktif: hanya NPR yang belum Closed",
    [...new Set(statusAktif)].join(", "),
  );
  // c. Tombol × menghapus pencarian.
  await page.goto(BASE + "/npr");
  const kotakCari = page.getByPlaceholder("Cari NPR, TT, Site, atau Lokasi");
  await kotakCari.fill("zzz-tidak-ada");
  await page.waitForTimeout(600);
  await page.getByRole("button", { name: "Hapus pencarian" }).click();
  await page.waitForTimeout(600);
  cek(
    (await kotakCari.inputValue()) === "" &&
      (await page.getByRole("button", { name: "Hapus pencarian" }).count()) ===
        0 &&
      (await page.locator("table tbody tr").count()) > 1,
    "Tombol × menghapus pencarian",
  );
  // d. Batal di NPR Baru: tanpa isian langsung kembali; dengan isian minta
  //    konfirmasi, dan "Lanjut Mengisi" tidak membuang isian.
  // Draf dari uji sebelumnya dibuang supaya form benar-benar kosong.
  await page.goto(BASE + "/npr/baru");
  await page.evaluate(() => sessionStorage.clear());
  await page.goto(BASE + "/npr/baru");
  await page.getByRole("button", { name: "Batal" }).click();
  await page.waitForTimeout(400);
  const kosongLangsung = new URL(page.url()).pathname === "/npr";
  await page.goto(BASE + "/npr/baru");
  await page.locator("textarea[name=notes]").fill("Uji batal");
  await page.getByRole("button", { name: "Batal" }).click();
  const dialogBatal = await page
    .getByText("Buang isian NPR baru?")
    .isVisible()
    .catch(() => false);
  await page.waitForTimeout(300); // tunggu animasi dialog
  await page.screenshot({ path: path.join(OUT, "laptop-npr-batal.png") });
  await page.getByRole("button", { name: "Lanjut Mengisi" }).click();
  const isianTetap =
    (await page.locator("textarea[name=notes]").inputValue()) === "Uji batal";
  await page.getByRole("button", { name: "Batal" }).click();
  await page.getByRole("button", { name: "Buang Isian" }).click();
  await page.waitForTimeout(400);
  cek(
    kosongLangsung &&
      dialogBatal &&
      isianTetap &&
      new URL(page.url()).pathname === "/npr",
    "Batal NPR Baru: konfirmasi hanya bila sudah ada isian",
  );
  // e. Detail NPR: telepon PIC bisa diketuk, dropdown form punya nama untuk
  //    pembaca layar.
  await page
    .locator("table tbody tr")
    .filter({ has: page.locator("td", { hasText: /^Open$/ }) })
    .first()
    .click();
  await page.waitForURL(/\/npr\/\d+$/);
  await page.waitForTimeout(600);
  const tel = await page
    .locator('a[href^="tel:"]')
    .first()
    .getAttribute("href");
  const namaDropdown = await Promise.all(
    ["Kondisi Remote", "Pending oleh"].map((n) =>
      page.getByRole("combobox", { name: n }).count(),
    ),
  );
  cek(
    /^tel:\+?\d{6,}$/.test(tel ?? "") && namaDropdown.every((n) => n === 1),
    "Detail NPR: telepon PIC berupa link tel:, dropdown bernama",
    tel ?? "tanpa link",
  );
  // f. Detail NPR Closed: kotak Pending kosong, tidak lagi "Menunggu …".
  // Semua status: sejak 7.3 /npr menyaring Aktif.
  await page.goto(BASE + "/npr?status=semua");
  await page.waitForSelector("table tbody tr");
  await page
    .locator("table tbody tr")
    .filter({ has: page.locator("td", { hasText: /^Closed$/ }) })
    .first()
    .click();
  await page.waitForURL(/\/npr\/\d+$/);
  await page.waitForTimeout(600);
  const pendingTutup = (
    await page
      .locator("dl > div", { has: page.locator("dt", { hasText: "Pending" }) })
      .innerText()
  ).replace(/\s+/g, " ");
  cek(
    /—/.test(pendingTutup) &&
      /NPR sudah ditutup/.test(pendingTutup) &&
      !/Menunggu/.test(pendingTutup),
    "Detail NPR Closed: kotak Pending kosong",
    pendingTutup,
  );

  // ---------- HP: Pixel 7 ----------
  const hp = await browser.newContext({
    ...devices["Pixel 7"],
    acceptDownloads: true,
  });
  const p = await hp.newPage();
  p.on(
    "console",
    (m) => m.type() === "error" && galatKonsol.push("[HP] " + m.text()),
  );
  await masuk(p);
  await p.goto(BASE + "/npr");
  await p.waitForTimeout(1000);
  // Langkah 7.3: chip Aktif bawaan dan tombol hapusnya terlihat utuh di HP
  // (strip chip bisa digeser, tetapi chip ini tidak boleh terpotong).
  const chipHp = await p.evaluate(() => {
    const b = document.querySelector(
      "button[aria-label='Hapus filter Status: Aktif']",
    );
    if (!b) return null;
    const strip = b.closest(".overflow-x-auto").getBoundingClientRect();
    const r = b.getBoundingClientRect();
    return { kanan: Math.round(r.right), batas: Math.round(strip.right) };
  });
  cek(
    !!chipHp && chipHp.kanan <= chipHp.batas,
    "HP: chip Aktif bawaan dan tombol hapusnya terlihat utuh",
    JSON.stringify(chipHp),
  );
  const kartu = p.locator("ul.divide-y li a");
  const jumlahKartu = await kartu.count();
  const tabelTerlihat = await p
    .locator("table")
    .first()
    .isVisible()
    .catch(() => false);
  cek(
    jumlahKartu > 1 && !tabelTerlihat,
    "Kartu NPR di HP (tabel tersembunyi)",
    `${jumlahKartu} kartu`,
  );
  cek(await tanpaGeserHorizontal(p), "Daftar NPR di HP tanpa geser horizontal");
  const isiKartu = await kartu.evaluateAll((k) => k.map((x) => x.innerText));
  cek(
    isiKartu.length > 1 &&
      isiKartu.every((t) => /(berjalan|Selesai dalam)/.test(t)),
    "Kartu NPR di HP menampilkan durasi",
    (isiKartu[0] ?? "").split("\n").pop()?.replaceAll("\u00a0", " "),
  );
  await p.screenshot({ path: path.join(OUT, "hp-npr.png") });
  const teksKartu = (await kartu.first().innerText()).split("\n")[0];
  await kartu.first().click();
  await p.waitForURL(/\/npr\/\d+$/);
  await p.waitForTimeout(600);
  cek(
    (await p.locator(`text=${teksKartu}`).count()) > 0,
    "Ketuk kartu NPR membuka detail",
    `${teksKartu} → ${p.url().replace(BASE, "")}`,
  );
  cek(await tanpaGeserHorizontal(p), "Detail NPR di HP tanpa geser horizontal");
  await p.screenshot({
    path: path.join(OUT, "hp-npr-detail.png"),
    fullPage: true,
  });
  // Pengingat Pending Customer di HP (NPR Open), form tidak dikirim.
  await p.goto(BASE + "/npr");
  await p.waitForTimeout(800);
  await kartu
    .filter({ has: p.locator("span", { hasText: /^Open$/ }) })
    .first()
    .click();
  await p.waitForURL(/\/npr\/\d+$/);
  await p.waitForTimeout(600);
  await p
    .locator(
      "xpath=//span[normalize-space(text())='Pending oleh']/..//button[@role='combobox']",
    )
    .click();
  await p.getByRole("option", { name: "Pending Customer" }).click();
  await p.waitForTimeout(300);
  const pengingatHp = p.locator("text=/Pending Customer hanya untuk/");
  await pengingatHp.scrollIntoViewIfNeeded();
  cek(
    (await pengingatHp.isVisible()) && (await tanpaGeserHorizontal(p)),
    "Pengingat Pending Customer di HP tanpa geser horizontal",
  );
  await p.screenshot({ path: path.join(OUT, "hp-npr-pengingat.png") });
  // Data Site (telepon PIC) di antara Riwayat dan form di HP.
  // Posisi relatif saja: halaman bisa sedang tergulir (y negatif).
  const atasHp = async (judul) =>
    (await p.locator("h2", { hasText: judul }).first().boundingBox())?.y ??
    null;
  const urutanHp = [
    await atasHp("Riwayat Tindakan"),
    await atasHp("Data Site"),
    await atasHp("Tambah Tindakan"),
  ];
  cek(
    urutanHp.every((y) => y !== null) &&
      urutanHp[0] < urutanHp[1] &&
      urutanHp[1] < urutanHp[2],
    "HP: Data Site di antara Riwayat dan form tindakan",
    urutanHp.map(Math.round).join(" < "),
  );

  // Dari Dashboard di HP: pilihan urutan (di panel Filter) sesuai urutan
  // yang tampil.
  await p.goto(BASE + "/npr?kondisi=pending_tm");
  await p.waitForTimeout(1000);
  await p.getByRole("button", { name: /^Filter/ }).click();
  const pilihUrut = p
    .locator("label", { hasText: "Urutkan" })
    .getByRole("combobox");
  const pilihanAwal = (await pilihUrut.innerText()).trim();
  cek(
    pilihanAwal === "Mulai Gangguan, Terlama",
    "HP dari Dashboard: pilihan urutan sesuai yang tampil",
    pilihanAwal,
  );
  await p.waitForTimeout(400); // tunggu animasi panel Filter selesai
  await p.screenshot({ path: path.join(OUT, "hp-npr-dashboard.png") });
  await pilihUrut.click();
  await p.getByRole("option", { name: "No. NPR, Terbaru" }).click();
  await p.waitForTimeout(800);
  await p.keyboard.press("Escape");
  const nomorKartu = await p.$$eval("ul.divide-y li a", (b) =>
    b.map((x) => x.innerText.split("\n")[0].trim()),
  );
  cek(
    nomorKartu.length > 1 && urutTurun(nomorKartu),
    "HP dari Dashboard: No. NPR, Terbaru bisa dipilih",
    `${nomorKartu[0]} … ${nomorKartu.at(-1)}`,
  );

  await p.goto(BASE + "/tt");
  await p.waitForTimeout(1000);
  cek(await tanpaGeserHorizontal(p), "Daftar TT di HP tanpa geser horizontal");
  await p.screenshot({ path: path.join(OUT, "hp-tt.png") });
  const pdfKartuTt = p
    .getByRole("button", { name: /^Unduh PDF TT/ })
    .locator("visible=true")
    .first();
  await unduhDanCek(
    p,
    () => pdfKartuTt.click(),
    "TT-",
    "Unduh PDF TT dari kartu di HP",
  );

  await p.goto(BASE + "/gamas");
  await p.waitForTimeout(1000);
  cek(
    await tanpaGeserHorizontal(p),
    "Daftar Gamas di HP tanpa geser horizontal",
  );
  await p.screenshot({ path: path.join(OUT, "hp-gamas.png") });
  const pdfKartuGamas = p
    .getByRole("button", { name: /^Unduh PDF GAMAS/i })
    .locator("visible=true")
    .first();
  await unduhDanCek(
    p,
    () => pdfKartuGamas.click(),
    "GAMAS-",
    "Unduh PDF Gamas dari kartu di HP",
  );

  await p.goto(BASE + `/sla?bulan=${bulanLalu}`);
  await p.waitForTimeout(1000);
  await p.reload();
  await p.waitForTimeout(1000);
  const periodeHp = await p
    .locator("[aria-label='Periode laporan']")
    .textContent();
  cek(
    periodeHp.trim() === namaBulan(bulanLalu) &&
      (await tanpaGeserHorizontal(p)),
    "SLA di HP: bulan tetap setelah F5, tanpa geser horizontal",
    periodeHp.trim(),
  );
  await p.screenshot({ path: path.join(OUT, "hp-sla.png") });

  await cekIsianClose(p, urlNprOpen, "hp", true);
  await cekTutupGamas(p, urlGamasAktif, "hp", true);
  await cekNonaktifkanPengguna(p, "hp");
  await cekCariSite(p, "hp", false);
  await cekFilterHalamanLain(p, "hp");
  await cekPlaceholderDanKartuHp(p);
  await cekTautanBaris(p, "hp", true);
  await cekAsalTt(p, "hp", true);
  await cekDialogPanjang(p, "hp", true);
  // HP sempit (360 px, umum di Android).
  await p.setViewportSize({ width: 360, height: 640 });
  await cekDialogPanjang(p, "hp-360", true);
  await p.setViewportSize(devices["Pixel 7"].viewport);
  await cekUbahRemote(p, "hp", 1, "081234500002");
  await cekTandaRemoteHp(p);
  await cekGamasBaruCari(p, "hp");
  await cekNprPerSiteGamas(p, "hp");
  await cekSlaSementara(p, "hp");
  await cekSejakTt(p, "hp");
  await cekPeringatanSiteAktif(p, "hp");

  await browser.close();
  const lulus = hasil.filter((h) => h.ok).length;
  console.log(`\n${lulus}/${hasil.length} lulus`);
  const galatLain = galatKonsol.filter((g) => !/401/.test(g));
  console.log(
    "Galat konsol (selain 401):",
    galatLain.length ? galatLain : "tidak ada",
  );
  console.log("Tangkapan layar dan PDF:", OUT);
  process.exitCode = lulus === hasil.length ? 0 : 1;
  fs.writeFileSync(
    path.join(OUT, "hasil.json"),
    JSON.stringify({ hasil, galatKonsol }, null, 2),
  );
})().catch((e) => {
  console.error("SKRIP BERHENTI:", e);
  process.exit(1);
});
