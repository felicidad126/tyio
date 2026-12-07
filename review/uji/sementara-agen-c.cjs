// Cek sementara untuk temuan F22 dan F44. Fungsi ini ditempel sesi utama ke
// review/uji/uji-browser.cjs; di sana sudah tersedia BASE, cek(ok, nama, info),
// path, dan OUT. Halaman `page` sudah login dengan viewport 1366×820, dan
// `urlGamas` adalah alamat detail TT Gamas yang masih aktif. Form tidak
// dikirim: kotak "Tutup TT Gamas" dicentang lalu dicentang lagi untuk
// mengembalikan.
//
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
