// Cek sementara F36 dan F37, untuk ditempel ke bagian HP uji-browser.cjs.
// Fungsi memakai BASE, cek, path, dan OUT dari uji-browser.cjs; `p` adalah
// halaman HP (Pixel 7) yang sudah login. Panggil: await cekPlaceholderDanKartuHp(p);
//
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

module.exports = { cekPlaceholderDanKartuHp };
