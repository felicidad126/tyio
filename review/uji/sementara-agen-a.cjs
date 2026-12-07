// Cek sementara agen A (F21 dan F29). Fungsi di bawah ditempel sesi utama ke
// review/uji/uji-browser.cjs; di sana sudah tersedia BASE, cek, galatKonsol,
// path, dan OUT. Halaman `page` sudah login dengan viewport 1366×820.
// Berkas ini tidak dijalankan sendiri.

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
