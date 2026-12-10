// Alamat per halaman: setiap halaman punya alamat sendiri di browser, supaya
// link bisa dikirim, tombol Back bekerja, dan refresh tetap di halaman yang sama.
// Tanpa react-router: cukup History API bawaan browser.
import { useCallback, useState } from "react";
import type { Page } from "@/lib/app";

export type Lokasi = {
  page: Page;
  param?: string | number;
  /**
   * Daftar asal halaman detail (review S1): NPR yang dibuka dari daftar TT
   * memakai alamat /npr/12?asal=tt, supaya menu sidebar dan breadcrumb tetap
   * di Trouble Ticket, juga setelah F5 atau dibuka di tab baru.
   */
  asal?: Page;
};

/** Asal yang diterima per halaman detail; nilai lain diabaikan. */
const ASAL_SAH: Partial<Record<Page, readonly Page[]>> = {
  "npr-detail": ["tt"],
};

/** Halaman biasa dan alamatnya (tanpa parameter). */
const ALAMAT: Record<Page, string> = {
  dashboard: "/",
  npr: "/npr",
  "npr-baru": "/npr/baru",
  "npr-detail": "/npr",
  tt: "/tt",
  gamas: "/gamas",
  "gamas-detail": "/gamas",
  sla: "/sla",
  customer: "/customer",
  remote: "/remote",
  pengguna: "/pengguna",
};

/** Nama parameter di belakang tanda tanya, untuk halaman daftar. */
const NAMA_PARAM: Partial<Record<Page, string>> = {
  npr: "kondisi",
  // Kartu "TT Menunggu Report" di Dashboard membuka /tt?report=menunggu (F28).
  tt: "report",
  sla: "bulan",
  remote: "customer",
};

const idValid = (s: string | null) =>
  s !== null && /^[1-9]\d{0,9}$/.test(s) ? Number(s) : undefined;

/**
 * Halaman + parameter → alamat, mis. ("npr-detail", 12) → "/npr/12", dan
 * ("npr-detail", 12, "tt") → "/npr/12?asal=tt".
 */
export function keAlamat(
  page: Page,
  param?: string | number,
  asal?: Page,
): string {
  const dasar = ALAMAT[page];
  if (page === "npr-detail" || page === "gamas-detail") {
    const ekor = asal && ASAL_SAH[page]?.includes(asal) ? `?asal=${asal}` : "";
    return `${dasar}/${param ?? ""}${ekor}`;
  }
  const nama = NAMA_PARAM[page];
  if (nama && param !== undefined && param !== "")
    return `${dasar}?${new URLSearchParams({ [nama]: String(param) })}`;
  return dasar;
}

/** Alamat → halaman + parameter. Alamat yang tidak dikenal → null. */
export function dariAlamat(pathname: string, search: string): Lokasi | null {
  const bagian = pathname.replace(/\/+$/, "").split("/").filter(Boolean);
  const q = new URLSearchParams(search);
  if (bagian.length === 0) return { page: "dashboard" };

  const [utama, kedua] = bagian;
  if (bagian.length === 2) {
    if (utama === "npr" && kedua === "baru") return { page: "npr-baru" };
    const id = idValid(kedua);
    if (id === undefined) return null;
    if (utama === "npr") {
      const asal = ASAL_SAH["npr-detail"]?.find((a) => a === q.get("asal"));
      return asal
        ? { page: "npr-detail", param: id, asal }
        : { page: "npr-detail", param: id };
    }
    if (utama === "gamas") return { page: "gamas-detail", param: id };
    return null;
  }
  if (bagian.length > 2) return null;

  const page = (Object.keys(ALAMAT) as Page[]).find(
    (p) =>
      ALAMAT[p] === `/${utama}` && p !== "npr-detail" && p !== "gamas-detail",
  );
  if (!page) return null;
  const nama = NAMA_PARAM[page];
  const nilai = nama ? q.get(nama) : null;
  if (!nama || !nilai) return { page };
  // Remote memakai id customer (angka); lainnya teks apa adanya.
  if (page === "remote") return { page, param: idValid(nilai) };
  return { page, param: nilai };
}

/** Lokasi dari alamat yang sedang dibuka. */
export const lokasiSekarang = () =>
  dariAlamat(window.location.pathname, window.location.search);

/**
 * Filter daftar yang tersimpan di alamat (?q=…&status=…&hal=2), jadi tahan
 * F5, tombol Back dari halaman detail, dan bisa dibagikan. Menulis dengan
 * replaceState, jadi tidak menambah riwayat Back. Nilai yang sama dengan
 * bawaan tidak ditulis supaya alamat tetap pendek.
 *
 * Nilai dibaca dari alamat setiap render, jadi pindah halaman lewat go() ikut
 * mengosongkan filter.
 */
export function useFilterAlamat<K extends string>(awal: Record<K, string>) {
  const [, setTik] = useState(0);
  const q = new URLSearchParams(window.location.search);
  const nilai = {} as Record<K, string>;
  for (const k of Object.keys(awal) as K[]) nilai[k] = q.get(k) ?? awal[k];

  const ubah = useCallback(
    (perubahan: Partial<Record<K, string>>) => {
      const u = new URL(window.location.href);
      for (const [k, v] of Object.entries(perubahan) as [K, string][]) {
        if (v && v !== awal[k]) u.searchParams.set(k, v);
        else u.searchParams.delete(k);
      }
      window.history.replaceState(null, "", u.pathname + u.search);
      setTik((t) => t + 1);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );
  return [nilai, ubah] as const;
}

/**
 * Satu nilai filter di alamat, dipakai seperti useState: [nilai, ubah].
 * `sah` membatasi nilai yang diterima; nilai lain dianggap bawaan.
 */
export function useNilaiAlamat(
  nama: string,
  awal = "",
  sah?: readonly string[],
) {
  const [, setTik] = useState(0);
  const mentah = new URLSearchParams(window.location.search).get(nama) ?? awal;
  const nilai = sah && !sah.includes(mentah) ? awal : mentah;
  const ubah = (v: string) => {
    const u = new URL(window.location.href);
    if (v && v !== awal) u.searchParams.set(nama, v);
    else u.searchParams.delete(nama);
    window.history.replaceState(null, "", u.pathname + u.search);
    setTik((t) => t + 1);
  };
  return [nilai, ubah] as const;
}

/** Nomor halaman daftar di alamat (?hal=2); halaman 1 tidak ditulis. */
export function useHalamanAlamat() {
  const [nilai, ubah] = useNilaiAlamat("hal");
  const halaman = Math.max(1, Math.floor(Number(nilai)) || 1);
  return [halaman, (h: number) => ubah(h > 1 ? String(h) : "")] as const;
}
