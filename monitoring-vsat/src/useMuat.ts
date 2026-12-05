import { useEffect, useState } from "react";

export type Api = <T>(path: string, body?: unknown) => Promise<T>;

// Mengambil data dari server untuk satu alamat. Data dimuat ulang saat alamat
// atau `versi` berubah (versi dinaikkan setelah ada data yang disimpan).
// Selama memuat ulang alamat yang sama, data lama tetap ditampilkan.
// `segarkan` (ms): muat ulang diam-diam tiap selang itu, dan saat tab kembali
// aktif. Data lama tetap tampil, tanda memuat tidak muncul, dan selama tab
// tersembunyi tidak ada permintaan. Jangan dipakai di halaman dengan isian form.
export function useMuat<T>(
  path: string | null,
  api: Api,
  versi = 0,
  segarkan = 0,
) {
  const [hasil, setHasil] = useState<{
    path: string;
    versi: number;
    data?: T;
    error?: string;
    waktu: number;
  } | null>(null);
  const [tik, setTik] = useState(0);

  useEffect(() => {
    if (!path || !segarkan) return;
    const muatUlang = () => {
      if (document.visibilityState === "visible") setTik((n) => n + 1);
    };
    const timer = setInterval(muatUlang, segarkan);
    document.addEventListener("visibilitychange", muatUlang);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", muatUlang);
    };
  }, [path, segarkan]);

  useEffect(() => {
    if (!path) return;
    let aktif = true;
    api<T>(path)
      .then((data) => {
        if (aktif) setHasil({ path, versi, data, waktu: Date.now() });
      })
      .catch((e: Error) => {
        if (!aktif) return;
        // Gagal saat muat ulang diam-diam: data lama tetap dipakai.
        setHasil((lama) =>
          lama?.path === path && lama.data && tik > 0
            ? lama
            : { path, versi, error: e.message, waktu: Date.now() },
        );
      });
    return () => {
      aktif = false;
    };
  }, [path, versi, api, tik]);

  const samaAlamat = !!path && hasil?.path === path;
  return {
    data: samaAlamat ? hasil?.data : undefined,
    error: samaAlamat ? (hasil?.error ?? "") : "",
    loading: !samaAlamat || hasil?.versi !== versi,
    // Waktu data terakhir diterima (ms), untuk "Diperbarui 14.12".
    diperbarui: samaAlamat && hasil?.data ? hasil.waktu : 0,
  };
}

// Nilai yang baru diperbarui setelah pengguna berhenti mengetik sebentar,
// supaya pencarian tidak mengirim permintaan di setiap ketukan tombol.
export function useTunda<T>(nilai: T, jeda = 300) {
  const [tertunda, setTertunda] = useState(nilai);
  useEffect(() => {
    const timer = setTimeout(() => setTertunda(nilai), jeda);
    return () => clearTimeout(timer);
  }, [nilai, jeda]);
  return tertunda;
}
