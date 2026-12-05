// Draf isian form di sessionStorage (per tab), supaya catatan yang sudah
// diketik tidak hilang saat sesi habis lalu pengguna masuk lagi. Lampiran
// tidak ikut disimpan. Semua draf dihapus saat pengguna keluar.
const AWALAN = "npr-draf:";

export function bacaDraf<T extends object>(kunci: string): Partial<T> | null {
  try {
    const mentah = sessionStorage.getItem(AWALAN + kunci);
    return mentah ? (JSON.parse(mentah) as Partial<T>) : null;
  } catch {
    return null;
  }
}

export function simpanDraf(kunci: string, nilai: object | null) {
  try {
    if (nilai) sessionStorage.setItem(AWALAN + kunci, JSON.stringify(nilai));
    else sessionStorage.removeItem(AWALAN + kunci);
  } catch {
    // Penyimpanan penuh atau dimatikan: draf dilewati tanpa mengganggu form.
  }
}

export function hapusSemuaDraf() {
  try {
    for (const k of Object.keys(sessionStorage))
      if (k.startsWith(AWALAN)) sessionStorage.removeItem(k);
  } catch {
    // Diabaikan.
  }
}
