// Pesan validasi isian berbahasa Indonesia, tampil di bawah isian (critique
// ulang F7). Bubble bawaan browser memakai bahasa browser ("Please fill out this
// field.") dan gayanya berbeda dari pesan aplikasi. Event "invalid" dibatalkan
// supaya bubble itu tidak muncul (form tetap tidak terkirim); pesannya ditulis di
// atribut data-galat pada pembungkus isian dan ditampilkan lewat CSS (index.css),
// tanpa menyisipkan elemen ke DOM yang dikelola React.

type Isian = HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement;

const isian = (el: EventTarget | null): el is Isian =>
  el instanceof HTMLInputElement ||
  el instanceof HTMLTextAreaElement ||
  el instanceof HTMLSelectElement;

/** Pesan Indonesia untuk isian yang tidak sah, dari `validity` bawaan browser. */
export function pesanValidasi(el: Isian): string {
  const v = el.validity;
  // Pesan buatan sendiri (setCustomValidity) sudah berbahasa Indonesia.
  if (v.customError) return el.validationMessage;
  if (v.valueMissing)
    return el instanceof HTMLSelectElement ? "Wajib dipilih." : "Wajib diisi.";
  if (v.tooShort && !(el instanceof HTMLSelectElement))
    return `Minimal ${el.minLength} karakter.`;
  if (v.tooLong && !(el instanceof HTMLSelectElement))
    return `Maksimal ${el.maxLength} karakter.`;
  if (v.patternMismatch || v.typeMismatch) return el.title || "Format salah.";
  if (v.rangeUnderflow && el instanceof HTMLInputElement)
    return `Minimal ${el.min}.`;
  if (v.rangeOverflow && el instanceof HTMLInputElement)
    return `Maksimal ${el.max}.`;
  return "Isian tidak sah.";
}

/** Pembungkus tempat pesan ditampilkan: `[data-isian]`, `<label>`, atau induknya. */
const pembungkus = (el: Element) =>
  el.closest("[data-isian]") ?? el.closest("label") ?? el.parentElement;

/**
 * Pasang penangan validasi untuk seluruh dokumen. Mengembalikan fungsi untuk
 * melepasnya (dipakai di useEffect).
 */
export function pasangValidasiIsian() {
  // Pengumuman untuk pembaca layar; pesan di ::after tidak selalu dibacakan.
  const wilayah = document.createElement("div");
  wilayah.className = "sr-only";
  wilayah.setAttribute("role", "status");
  wilayah.setAttribute("aria-live", "assertive");
  document.body.append(wilayah);

  let sudahFokus = false;
  const tidakSah = (e: Event) => {
    const el = e.target;
    if (!isian(el)) return;
    e.preventDefault();
    const pesan = pesanValidasi(el);
    const w = pembungkus(el);
    w?.setAttribute("data-galat", pesan);
    el.setAttribute("aria-invalid", "true");
    // Satu form bisa memicu beberapa "invalid" sekaligus; fokus ke yang pertama.
    if (sudahFokus) return;
    sudahFokus = true;
    setTimeout(() => (sudahFokus = false), 0);
    // <select> asli milik Radix Select tersembunyi; fokus ke tombolnya.
    const tersembunyi =
      el.getAttribute("aria-hidden") === "true" || el.type === "hidden";
    const sasaran = tersembunyi
      ? w?.querySelector<HTMLElement>("[role=combobox], button")
      : el;
    sasaran?.focus();
    const nama =
      el.getAttribute("aria-label") ??
      el.labels?.[0]?.innerText.split("\n")[0] ??
      "";
    wilayah.textContent = nama ? `${nama}: ${pesan}` : pesan;
  };
  // Hapus pesan begitu semua isian di pembungkusnya sah. Diperiksa sesudah
  // penangan React berjalan, dan juga setelah klik (mis. memilih tanggal dari
  // kalender mengubah nilai tanpa event "input").
  const periksaUlang = () =>
    setTimeout(() => {
      for (const w of document.querySelectorAll("[data-galat]")) {
        const semua = [...w.querySelectorAll<Isian>("input, textarea, select")];
        if (semua.every((i) => i.validity.valid)) {
          w.removeAttribute("data-galat");
          for (const i of semua) i.removeAttribute("aria-invalid");
        }
      }
    }, 0);

  const kejadian = ["input", "change", "click", "focusout"] as const;
  document.addEventListener("invalid", tidakSah, true);
  for (const k of kejadian) document.addEventListener(k, periksaUlang, true);
  return () => {
    document.removeEventListener("invalid", tidakSah, true);
    for (const k of kejadian)
      document.removeEventListener(k, periksaUlang, true);
    wilayah.remove();
  };
}
