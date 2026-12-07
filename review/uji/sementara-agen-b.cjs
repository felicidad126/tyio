// Cek sementara dari agen B (F12 dan F27), untuk ditempel sesi utama ke
// uji-browser.cjs. Fungsi ini memakai BASE, cek, path, dan OUT dari
// uji-browser.cjs. `page` sudah login, di konteks laptop (sebelum bagian HP
// menutup Gamas sungguhan), dengan data demo yang punya satu TT Gamas aktif.
// Viewport dikembalikan ke 1366x820 di akhir.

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
