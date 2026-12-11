// Keadaan aplikasi yang dipakai bersama oleh semua halaman.
import { createContext, useContext } from "react";
import type { Api } from "@/useMuat";
import type { User } from "@/lib/tipe";

export type Page =
  | "dashboard"
  | "npr"
  | "npr-baru"
  | "npr-detail"
  | "tt"
  | "gamas"
  | "gamas-detail"
  | "sla"
  | "customer"
  | "remote"
  | "pengguna";

export type AppState = {
  page: Page;
  /** Parameter halaman: id NPR/Gamas, kondisi filter dari Dashboard, atau id customer. */
  param?: string | number;
  /** `asal`: daftar asal halaman detail (mis. "tt"), lihat `Lokasi`. */
  go: (page: Page, param?: string | number, asal?: Page) => void;
  /** Ganti parameter halaman ini (mis. filter) tanpa menambah riwayat Back. */
  gantiParam: (param?: string | number) => void;
  user: User;
  api: Api;
  /** Naik setiap ada data yang disimpan; halaman memuat ulang datanya. */
  versi: number;
  /**
   * Kirim data ke server. Menampilkan pesan berhasil/gagal, menaikkan versi,
   * dan mengembalikan hasilnya (atau undefined jika gagal).
   */
  kirim: <T = { id?: number }>(
    path: string,
    body: unknown,
    pesan: string,
  ) => Promise<T | undefined>;
  sibuk: boolean;
  /** Galat simpan terakhir, ditampilkan form di atas tombol simpan. */
  galatForm: string;
  /** Tampilkan pesan galat (mis. PDF gagal dibuat). */
  galat: (pesan: string) => void;
  /**
   * Nama halaman detail yang sedang dibuka, untuk judul tab dan breadcrumb
   * (critique ulang F5). `param` = id detail itu, supaya nama halaman lain tidak
   * terbawa saat pindah detail.
   */
  setNamaDetail: (nama: NamaDetail) => void;
};

export type NamaDetail = {
  param: string | number;
  /** Judul tab, mis. "NPR/2026/12/0012 · PMD-0303". */
  tab: string;
  /** Teks breadcrumb, mis. "NPR/2026/12/0012". */
  jejak: string;
};

export const AppCtx = createContext<AppState | null>(null);
export function useApp() {
  const ctx = useContext(AppCtx);
  if (!ctx) throw new Error("useApp dipakai di luar AppCtx.");
  return ctx;
}
