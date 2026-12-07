import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type ReactNode,
} from "react";
import {
  ChevronLeft,
  ChevronRight,
  Download,
  FileDown,
  FileWarning,
  Paperclip,
  Plus,
  Search,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { CariSite } from "@/components/cari-site";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import {
  EmptyState,
  FieldLabel,
  InfoList,
  PageHeader,
  GalatForm,
  Panel,
  StatusBadge,
  Telepon,
  KonfirmasiTutup,
  Penanda,
  IsiKondisiRemote,
  cekWaktuForm,
  labelStatus,
  lama,
  waktu,
  warnaDurasi,
} from "@/components/npr";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  BarisRingkasan,
  KepalaUrut,
  Toolbar,
  labelRentang,
  useUrut,
  type Chip,
  type Urut,
  TautanDetail,
} from "@/components/tabel";
import { TanggalInput, WaktuInput } from "@/components/tanggal";
import { useApp } from "@/lib/app";
import { keAlamat, useFilterAlamat } from "@/lib/alamat";
import {
  labelJenis,
  keIso,
  sekarangWib,
  unduhCsv,
  type Action,
  type Customer,
  type NprDetail as DataNprDetail,
  type NprRow,
  type Remote,
} from "@/lib/tipe";
import { cn } from "@/lib/utils";
import { BATAS, JENIS_LAMPIRAN } from "../../shared/batas";
import { pdfTicket } from "@/pdf";
import { useMuat, useTunda } from "@/useMuat";
import { bacaDraf, simpanDraf } from "@/lib/draf";

/** Filter yang dibuka dari kartu dan tautan Dashboard (nama sama dengan server). */
const KONDISI: Record<string, string> = {
  aktif: "NPR Aktif",
  kritis: "Aktif Lebih dari 48 Jam",
  aging: "Aktif 24–48 Jam",
  menunggu_report: "TT Menunggu Report",
  pending_tm: "Pending TM",
  pending_customer: "Pending Customer",
};

type KolomUrut =
  | "nomor"
  | "customer"
  | "gangguan"
  | "mulai"
  | "status"
  | "pending"
  | "tindakan";

const KOLOM_URUT_SAH: KolomUrut[] = [
  "nomor",
  "customer",
  "gangguan",
  "mulai",
  "status",
  "pending",
  "tindakan",
];

const URUTAN_STATUS = ["OPEN", "PENDING", "ESKALASI", "CLOSED"] as const;
const LABEL_STATUS: Record<string, string> = {
  OPEN: "Open",
  PENDING: "Pending",
  ESKALASI: "Eskalasi",
  CLOSED: "Closed",
  AKTIF: "Aktif (belum Closed)",
};

/** "3 jam lalu", "2 hari lalu": satu satuan saja, supaya nama pelaku di kolom
 *  Tindakan Terakhir tetap muat (critique ulang F10). */
function laluSingkat(iso: string) {
  const menit = Math.max(0, Math.floor((Date.now() - Date.parse(iso)) / 60000));
  if (menit >= 1440) return `${Math.floor(menit / 1440)}\u00a0hari lalu`;
  if (menit >= 60) return `${Math.floor(menit / 60)}\u00a0jam lalu`;
  return `${menit}\u00a0menit lalu`;
}

/** Durasi di daftar NPR: berwarna bila masih berjalan 24 jam atau lebih. */
function teksDurasi(n: NprRow) {
  if (n.status === "CLOSED")
    return {
      teks: `Selesai dalam ${lama(n.started_at, n.online_at ?? n.closed_at)}`,
      kelas: "text-muted-foreground",
    };
  const warna = warnaDurasi(n.started_at);
  return {
    teks: `${lama(n.started_at)} berjalan`,
    kelas: warna ? `font-medium ${warna}` : "text-muted-foreground",
  };
}

const PILIHAN_URUT: { value: string; label: string; urut: Urut<KolomUrut> }[] =
  [
    {
      value: "nomor-turun",
      label: "No. NPR, Terbaru",
      urut: { kolom: "nomor", arah: "turun" },
    },
    {
      value: "nomor-naik",
      label: "No. NPR, Terlama",
      urut: { kolom: "nomor", arah: "naik" },
    },
    {
      value: "mulai-turun",
      label: "Mulai Gangguan, Terbaru",
      urut: { kolom: "mulai", arah: "turun" },
    },
    {
      value: "mulai-naik",
      label: "Mulai Gangguan, Terlama",
      urut: { kolom: "mulai", arah: "naik" },
    },
    {
      value: "customer-naik",
      label: "Customer, A–Z",
      urut: { kolom: "customer", arah: "naik" },
    },
    {
      value: "status-naik",
      label: "Status, Open dulu",
      urut: { kolom: "status", arah: "naik" },
    },
    {
      value: "tindakan-naik",
      label: "Tindakan Terakhir, Terlama",
      urut: { kolom: "tindakan", arah: "naik" },
    },
  ];

type Master = { customers: Customer[]; remotes: Remote[] };

/* ------------------------------------------------------------------ */
/* Daftar NPR                                                          */
/* ------------------------------------------------------------------ */

export function NprList() {
  const { go, api, versi, galat } = useApp();
  // Semua filter, urutan, dan halaman tersimpan di alamat: /npr?status=…&hal=2.
  // Status kosong di alamat berarti bawaan (lihat statusBawaan di bawah).
  const [f, ubahAlamat] = useFilterAlamat({
    kondisi: "",
    q: "",
    customer: "semua",
    status: "",
    dari: "",
    sampai: "",
    urut: "",
    per: "25",
    hal: "",
  });
  const cari = f.q;
  const customer = f.customer;
  // Kondisi dari Dashboard (mis. "Kritis"): /npr?kondisi=kritis.
  const kondisi = KONDISI[f.kondisi] ? f.kondisi : "";
  // Langkah 7.3: /npr tanpa parameter menyaring NPR Aktif (belum Closed), yang
  // paling sering dicari helpdesk. "Semua status" ditulis di alamat
  // (?status=semua) supaya Back dan F5 tidak mengembalikannya ke Aktif. Dari
  // kartu Dashboard (?kondisi=…) bawaannya tetap semua status, seperti dulu.
  const statusBawaan = kondisi ? "semua" : "AKTIF";
  const status =
    f.status === "semua" || f.status in LABEL_STATUS ? f.status : statusBawaan;
  const dari = f.dari;
  const sampai = f.sampai;
  const per = ["10", "25", "50", "100"].includes(f.per) ? f.per : "25";
  const halaman = Math.max(1, Math.floor(Number(f.hal)) || 1);
  const setHalaman = (h: number | ((h: number) => number)) =>
    ubahAlamat({
      hal: String(typeof h === "function" ? h(halaman) : h).replace(/^1$/, ""),
    });
  const setCari = (v: string) => ubahAlamat({ q: v });
  const setCustomer = (v: string) => ubahAlamat({ customer: v });
  const setStatus = (v: string) =>
    ubahAlamat({ status: v === statusBawaan ? "" : v });
  const setDari = (v: string) => ubahAlamat({ dari: v });
  const setSampai = (v: string) => ubahAlamat({ sampai: v });
  const setPer = (v: string) => ubahAlamat({ per: v });
  // Menghapus kondisi Dashboard tidak boleh menambah saringan Aktif: status
  // yang sedang berlaku ikut ditulis di alamat.
  const setKondisi = (v: string) =>
    ubahAlamat(v || f.status ? { kondisi: v } : { kondisi: v, status: status });
  // Dari Dashboard (ada kondisi) atau dengan saringan Aktif bawaan, tanpa urutan
  // yang dipilih: yang paling lama terganggu dulu, sama dengan tabel NPR Aktif di
  // Dashboard (critique ulang F11), dan panahnya tampil di kolom Mulai (↑).
  // Semua status: nomor terbaru dulu.
  const [kolomUrut, arahUrut] = f.urut.split(":");
  const urutAlamat: Urut<KolomUrut> | null =
    KOLOM_URUT_SAH.includes(kolomUrut as KolomUrut) &&
    (arahUrut === "naik" || arahUrut === "turun")
      ? { kolom: kolomUrut as KolomUrut, arah: arahUrut }
      : null;
  const [urut, gantiUrut, setUrut] = useUrut<KolomUrut>(
    kondisi || status === "AKTIF"
      ? { kolom: "mulai", arah: "naik" }
      : { kolom: "nomor", arah: "turun" },
    ["nomor", "mulai"],
    {
      nilai: urutAlamat,
      ubah: (u) => ubahAlamat({ urut: `${u.kolom}:${u.arah}`, hal: "" }),
    },
  );
  const cariTunda = useTunda(cari);

  // Setiap perubahan filter atau urutan kembali ke halaman 1. Perubahan dan
  // reset halaman ditulis sekaligus ke alamat.
  const ubah =
    <T extends string>(set: (v: T) => void) =>
    (v: T) => {
      set(v);
      setHalaman(1);
    };

  const master = useMuat<Master>("/api/master", api, 0);
  const customers = master.data?.customers ?? [];

  const query = new URLSearchParams({
    halaman: String(halaman),
    per,
    urut: urut.kolom,
    arah: urut.arah,
    ...(cariTunda && { cari: cariTunda }),
    ...(customer !== "semua" && { customer }),
    ...(status !== "semua" && { status }),
    ...(kondisi && { kondisi }),
    ...(dari && { dari }),
    ...(sampai && { sampai }),
  }).toString();
  const daftar = useMuat<{ rows: NprRow[]; total: number }>(
    `/api/nprs?${query}`,
    api,
    versi,
    60_000,
  );
  const hasil = daftar.data?.rows ?? [];
  const total = daftar.data?.total ?? 0;
  const jumlahHalaman = Math.max(1, Math.ceil(total / Number(per)));
  // Critique ulang F1: pencarian yang kosong karena saringan status (mis. Aktif
  // bawaan sejak 7.3) memberi tahu berapa NPR berstatus lain yang cocok, supaya
  // NPR yang sudah Closed tetap mudah ditemukan. Hanya dimuat saat dibutuhkan.
  const alamatLuar =
    daftar.data && !hasil.length && cariTunda && status !== "semua"
      ? `/api/nprs?${new URLSearchParams({
          halaman: "1",
          per: "10",
          cari: cariTunda,
          ...(customer !== "semua" && { customer }),
          ...(kondisi && { kondisi }),
          ...(dari && { dari }),
          ...(sampai && { sampai }),
        })}`
      : null;
  const luar = useMuat<{ total: number }>(alamatLuar, api, versi);
  const jumlahLuar = alamatLuar ? (luar.data?.total ?? 0) : 0;

  const chip = [
    kondisi && { label: KONDISI[kondisi], hapus: () => ubah(setKondisi)("") },
    status !== "semua" && {
      // Chip Aktif dipendekkan: tampil setiap kali /npr dibuka dan harus muat
      // utuh (beserta tombol hapusnya) di HP. Dropdown tetap menjelaskannya.
      label: `Status: ${status === "AKTIF" ? "Aktif" : LABEL_STATUS[status]}`,
      hapus: () => ubah(setStatus)("semua"),
    },
    customer !== "semua" && {
      label: `Customer: ${customers.find((c) => String(c.id) === customer)?.name ?? "…"}`,
      hapus: () => ubah(setCustomer)("semua"),
    },
    (dari || sampai) && {
      label: labelRentang("Mulai", dari, sampai),
      hapus: () => {
        setDari("");
        setSampai("");
        setHalaman(1);
      },
    },
  ].filter(Boolean) as Chip[];
  const hapusFilter = () => {
    ubahAlamat({
      status: "semua",
      customer: "semua",
      dari: "",
      sampai: "",
      kondisi: "",
      hal: "",
    });
  };
  const adaFilter = !!cari || chip.length > 0;

  async function ekspor() {
    try {
      const q = new URLSearchParams(query);
      q.set("ekspor", "1");
      const { rows } = await api<{ rows: NprRow[] }>(`/api/nprs?${q}`);
      unduhCsv("Laporan-NPR.csv", [
        [
          "No NPR",
          "No TT",
          "Customer",
          "Site ID",
          "Lokasi",
          "Jarkom",
          "Jenis Gangguan",
          "Status",
          "Pending oleh",
          "Mulai WIB",
          "Online WIB",
          "Catatan Terakhir",
          "Tindakan Terakhir WIB",
          "Tindakan Terakhir oleh",
        ],
        ...rows.map((n) => [
          n.number,
          n.ticket_number || "",
          n.customer_name,
          n.site_id,
          n.location,
          n.jarkom,
          labelJenis(n.remote_status),
          n.status,
          n.pending_by || "",
          waktu(n.started_at),
          n.online_at ? waktu(n.online_at) : "",
          n.last_action || "",
          n.tindakan_terakhir_at ? waktu(n.tindakan_terakhir_at) : "",
          n.tindakan_terakhir_oleh || "",
        ]),
      ]);
    } catch (e) {
      galat((e as Error).message);
    }
  }

  return (
    <>
      <PageHeader
        title="NPR"
        desc="Semua laporan gangguan jaringan."
        diperbarui={daftar.diperbarui}
        gagal={daftar.gagal}
        onMuatUlang={daftar.muatUlang}
        actions={
          <>
            <Button
              variant="outline"
              className="bg-white"
              onClick={() => void ekspor()}
              disabled={!total}
            >
              <Download className="size-4" /> Ekspor CSV
            </Button>
            <Button onClick={() => go("npr-baru")}>
              <Plus className="size-4" /> NPR Baru
            </Button>
          </>
        }
      />

      <div className="rounded-md border bg-card">
        <Toolbar
          cari={cari}
          onCari={ubah(setCari)}
          placeholder="Cari NPR, TT, Site, atau Lokasi"
          placeholderPendek="Cari NPR atau Site"
          jumlahFilter={chip.length}
          onHapusFilter={hapusFilter}
        >
          <label className="block">
            <FieldLabel>Status</FieldLabel>
            <Select value={status} onValueChange={ubah(setStatus)}>
              <SelectTrigger className="h-9">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {["semua", "AKTIF", ...URUTAN_STATUS].map((s) => (
                  <SelectItem key={s} value={s}>
                    {s === "semua" ? "Semua Status" : LABEL_STATUS[s]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </label>
          <label className="block">
            <FieldLabel>Customer</FieldLabel>
            <Select value={customer} onValueChange={ubah(setCustomer)}>
              <SelectTrigger className="h-9">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="semua">Semua Customer</SelectItem>
                {customers.map((c) => (
                  <SelectItem key={c.id} value={String(c.id)}>
                    {c.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </label>
          <div>
            <FieldLabel hint="WIB">Tanggal Mulai Gangguan</FieldLabel>
            <div className="space-y-2">
              <div>
                <span className="mb-1 block text-xs text-muted-foreground">
                  Dari
                </span>
                <TanggalInput
                  label="Dari tanggal"
                  value={dari}
                  max={sampai || undefined}
                  onChange={ubah(setDari)}
                />
              </div>
              <div>
                <span className="mb-1 block text-xs text-muted-foreground">
                  Sampai
                </span>
                <TanggalInput
                  label="Sampai tanggal"
                  value={sampai}
                  min={dari || undefined}
                  onChange={ubah(setSampai)}
                />
              </div>
            </div>
          </div>
          {/* Di HP tabel diganti kartu, jadi urutan dipilih di sini. */}
          <label className="block md:hidden">
            <FieldLabel>Urutkan</FieldLabel>
            <Select
              value={`${urut.kolom}-${urut.arah}`}
              onValueChange={(v) => {
                setUrut(PILIHAN_URUT.find((p) => p.value === v)!.urut);
                setHalaman(1);
              }}
            >
              <SelectTrigger className="h-9">
                <SelectValue placeholder="Pilih Urutan" />
              </SelectTrigger>
              <SelectContent>
                {PILIHAN_URUT.map((p) => (
                  <SelectItem key={p.value} value={p.value}>
                    {p.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </label>
        </Toolbar>

        <BarisRingkasan
          jumlah={total}
          satuan="NPR"
          chip={chip}
          onHapusSemua={hapusFilter}
        />

        {!daftar.data ? (
          <p
            className={cn(
              "px-4 py-10 text-center text-sm",
              daftar.error ? "text-rose-700" : "text-muted-foreground",
            )}
          >
            {daftar.error || "Memuat data…"}
          </p>
        ) : hasil.length ? (
          <>
            {/* Tabel: layar lebar. Lebar kolom tetap supaya posisi kolom tidak
                bergeser saat isi tabel berubah karena filter. */}
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full min-w-[1000px] table-fixed text-[14px]">
                {/* Kolom berisi data pendek diberi lebar tetap; Customer/Site dan
                    Tindakan Terakhir berbagi sisa ruang. */}
                <colgroup>
                  <col className="w-[165px]" />
                  <col />
                  <col className="w-[140px]" />
                  <col className="w-[165px]" />
                  <col className="w-[105px]" />
                  <col className="w-[95px]" />
                  <col />
                </colgroup>
                <thead>
                  <tr className="border-b text-left text-xs text-muted-foreground">
                    <KepalaUrut
                      kolom="nomor"
                      urut={urut}
                      onUrut={(k) => {
                        gantiUrut(k);
                        setHalaman(1);
                      }}
                    >
                      No. NPR
                    </KepalaUrut>
                    <KepalaUrut
                      kolom="customer"
                      urut={urut}
                      onUrut={(k) => {
                        gantiUrut(k);
                        setHalaman(1);
                      }}
                    >
                      Customer / Site
                    </KepalaUrut>
                    <KepalaUrut
                      kolom="gangguan"
                      urut={urut}
                      onUrut={(k) => {
                        gantiUrut(k);
                        setHalaman(1);
                      }}
                    >
                      Gangguan
                    </KepalaUrut>
                    <KepalaUrut
                      kolom="mulai"
                      urut={urut}
                      onUrut={(k) => {
                        gantiUrut(k);
                        setHalaman(1);
                      }}
                    >
                      Mulai
                    </KepalaUrut>
                    <KepalaUrut
                      kolom="status"
                      urut={urut}
                      onUrut={(k) => {
                        gantiUrut(k);
                        setHalaman(1);
                      }}
                    >
                      Status
                    </KepalaUrut>
                    <KepalaUrut
                      kolom="pending"
                      urut={urut}
                      onUrut={(k) => {
                        gantiUrut(k);
                        setHalaman(1);
                      }}
                    >
                      Pending
                    </KepalaUrut>
                    <KepalaUrut kolom="tindakan" urut={urut} onUrut={gantiUrut}>
                      Tindakan Terakhir
                    </KepalaUrut>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {hasil.map((n) => (
                    <tr
                      key={n.id}
                      onClick={() => go("npr-detail", n.id)}
                      className="cursor-pointer align-top hover:bg-muted/40"
                    >
                      <td className="px-4 py-3">
                        <div className="font-semibold tabular-nums">
                          <TautanDetail
                            page="npr-detail"
                            id={n.id}
                            className="hover:underline focus-visible:underline"
                          >
                            {n.number}
                          </TautanDetail>
                        </div>
                        <div className="mt-0.5 text-xs text-muted-foreground tabular-nums">
                          {n.ticket_number ?? "Tanpa TT"}
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-medium">{n.customer_name}</div>
                        <div className="text-xs text-muted-foreground">
                          {n.site_id} · {n.location}
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <div>{labelJenis(n.remote_status)}</div>
                        <div className="text-xs text-muted-foreground">
                          {n.jarkom}
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="tabular-nums">
                          {waktu(n.started_at)}
                        </div>
                        <div className={cn("text-xs", teksDurasi(n).kelas)}>
                          {teksDurasi(n).teks}
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <StatusBadge status={n.status} />
                      </td>
                      <td className="px-4 py-3 text-muted-foreground">
                        {(n.status !== "CLOSED" && n.pending_by) || "—"}
                      </td>
                      <td className="px-4 py-3" title={n.last_action}>
                        <p className="line-clamp-1 text-muted-foreground">
                          {n.last_action}
                        </p>
                        {/* Critique ulang F10: kapan terakhir disentuh dan oleh
                            siapa (pertanyaan utama saat serah terima shift). */}
                        {n.tindakan_terakhir_at && (
                          <p
                            data-testid="tindakan-terakhir"
                            className="truncate text-xs text-muted-foreground"
                          >
                            {laluSingkat(n.tindakan_terakhir_at)}
                            {n.tindakan_terakhir_oleh &&
                              ` · ${n.tindakan_terakhir_oleh}`}
                          </p>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Kartu: HP */}
            <ul className="divide-y md:hidden">
              {hasil.map((n) => (
                <li key={n.id}>
                  <TautanDetail
                    page="npr-detail"
                    id={n.id}
                    className="block w-full px-4 py-3.5 text-left active:bg-muted/60"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-semibold tabular-nums">
                        {n.number}
                      </span>
                      <StatusBadge status={n.status} />
                    </div>
                    <div className="mt-1.5 flex items-baseline justify-between gap-2">
                      <span className="truncate text-sm font-medium">
                        {n.customer_name}
                      </span>
                      {n.status !== "CLOSED" && n.pending_by && (
                        <span className="shrink-0 text-xs text-muted-foreground">
                          Pending {n.pending_by}
                        </span>
                      )}
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {n.site_id} · {labelJenis(n.remote_status)} · {n.jarkom}
                    </div>
                    <div className="mt-2 flex items-baseline justify-between gap-2 text-xs">
                      <span className="text-muted-foreground">
                        {waktu(n.started_at)}
                      </span>
                      <span className={cn("text-right", teksDurasi(n).kelas)}>
                        {teksDurasi(n).teks}
                      </span>
                    </div>
                  </TautanDetail>
                </li>
              ))}
            </ul>

            <div className="flex flex-wrap items-center justify-end gap-3 border-t px-4 py-3 text-sm text-muted-foreground">
              <div className="flex items-center gap-2">
                <Select value={per} onValueChange={ubah(setPer)}>
                  <SelectTrigger
                    className="h-8 w-[110px]"
                    aria-label="Baris per halaman"
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {["10", "25", "50", "100"].map((v) => (
                      <SelectItem key={v} value={v}>
                        {v} Baris
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <span className="tabular-nums">
                  {halaman} / {jumlahHalaman}
                </span>
                <Button
                  variant="outline"
                  size="icon"
                  className="size-8"
                  disabled={halaman <= 1}
                  onClick={() => setHalaman((h) => h - 1)}
                  aria-label="Halaman sebelumnya"
                >
                  <ChevronLeft className="size-4" />
                </Button>
                <Button
                  variant="outline"
                  size="icon"
                  className="size-8"
                  disabled={halaman >= jumlahHalaman}
                  onClick={() => setHalaman((h) => h + 1)}
                  aria-label="Halaman berikutnya"
                >
                  <ChevronRight className="size-4" />
                </Button>
              </div>
            </div>
          </>
        ) : adaFilter ? (
          <EmptyState
            icon={Search}
            title="Tidak ada NPR yang cocok"
            desc={
              jumlahLuar > 0
                ? `Tidak ada NPR ${status === "AKTIF" ? "aktif" : `berstatus ${LABEL_STATUS[status]}`} yang cocok dengan "${cariTunda}". Ada ${jumlahLuar} NPR berstatus lain yang cocok.`
                : "Ubah kata kunci atau hapus filter."
            }
            action={
              jumlahLuar > 0 ? (
                <Button onClick={() => ubah(setStatus)("semua")}>
                  Cari di semua status
                </Button>
              ) : chip.length > 0 ? (
                // Kata kunci tetap: yang dihapus hanya saringan (chip).
                <Button variant="outline" onClick={hapusFilter}>
                  Hapus Semua Filter
                </Button>
              ) : (
                <Button variant="outline" onClick={() => setCari("")}>
                  Hapus pencarian
                </Button>
              )
            }
          />
        ) : (
          <EmptyState
            icon={FileWarning}
            title="Belum ada NPR"
            desc="Catat gangguan pertama untuk mulai memantau penanganannya."
            action={
              <Button onClick={() => go("npr-baru")}>
                <Plus className="size-4" /> NPR Baru
              </Button>
            }
          />
        )}
      </div>
    </>
  );
}

/* ------------------------------------------------------------------ */
/* NPR Baru                                                            */
/* ------------------------------------------------------------------ */

/** Satu bagian form: judul + penjelasan di kiri, isian di kanan. */
function BagianForm({
  judul,
  ket,
  children,
}: {
  judul: string;
  ket: string;
  children: ReactNode;
}) {
  return (
    <section className="grid gap-4 px-4 py-5 sm:px-5 md:grid-cols-[180px_minmax(0,1fr)] md:gap-8">
      <div>
        <h2 className="text-sm font-semibold">{judul}</h2>
        <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
          {ket}
        </p>
      </div>
      <div className="min-w-0 space-y-4">{children}</div>
    </section>
  );
}

const Kosong = () => (
  <span className="font-normal text-muted-foreground">—</span>
);

export function NprBaru() {
  const { go, api, kirim, sibuk } = useApp();
  const formRef = useRef<HTMLFormElement>(null);
  // Draf tersimpan (mis. sesi habis saat mengetik); lampiran tidak ada di form ini.
  const [draf] = useState(() =>
    bacaDraf<{ remote: string; jenis: string; mulai: string; notes: string }>(
      "npr-baru",
    ),
  );
  const drafSelesai = useRef(false);
  const [konfirmasiBatal, setKonfirmasiBatal] = useState(false);
  const master = useMuat<Master>("/api/master", api, 0);
  const remotes = master.data?.remotes ?? [];
  const [remote, setRemote] = useState(draf?.remote ?? "");
  const [jenis, setJenis] = useState(draf?.jenis ?? "Remote Down");
  const remoteRef = useRef(remote);
  const jenisRef = useRef(jenis);
  useEffect(() => {
    remoteRef.current = remote;
    jenisRef.current = jenis;
  }, [remote, jenis]);
  const site = remotes.find((r) => String(r.id) === remote);
  // NPR aktif terbaru di site terpilih (F16), untuk tombol "Buka NPR/…".
  const nprAktifSite =
    site && (site.npr_aktif ?? 0) > 0 && site.npr_aktif_id
      ? { id: site.npr_aktif_id, nomor: site.npr_aktif_number ?? "NPR" }
      : null;
  const dataMaster = master.data;
  const namaCustomer = useCallback(
    (id: number) => dataMaster?.customers.find((c) => c.id === id)?.name ?? "",
    [dataMaster],
  );
  const dataSite = (
    <InfoList
      items={[
        ["Lokasi", site?.location ?? <Kosong />],
        [
          "Alamat",
          site ? `${site.address}, ${site.city}, ${site.province}` : <Kosong />,
        ],
        [
          "PIC",
          site ? (
            <>
              {site.pic_name}
              <div className="font-normal">
                <Telepon nomor={site.pic_phone} />
              </div>
            </>
          ) : (
            <Kosong />
          ),
        ],
        ["Jarkom", site?.jarkom ?? <Kosong />],
        [
          "IP LAN",
          site ? <span className="font-mono">{site.ip_lan}</span> : <Kosong />,
        ],
      ]}
    />
  );

  // Simpan draf tiap detik selama form terbuka; kosong berarti draf dihapus.
  useEffect(() => {
    const timer = setInterval(() => {
      if (drafSelesai.current || !formRef.current) return;
      const el = formRef.current.elements;
      const baca = (n: string) => {
        const x = el.namedItem(n);
        return x instanceof HTMLInputElement || x instanceof HTMLTextAreaElement
          ? x.value
          : "";
      };
      const notes = baca("notes");
      simpanDraf(
        "npr-baru",
        remoteRef.current || notes.trim()
          ? {
              remote: remoteRef.current,
              jenis: jenisRef.current,
              mulai: baca("started_at"),
              notes,
            }
          : null,
      );
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Batal hanya minta konfirmasi bila sudah ada isian yang akan hilang.
  function batal() {
    const catatan = formRef.current?.elements.namedItem("notes");
    const terisi =
      !!remote ||
      (catatan instanceof HTMLTextAreaElement && catatan.value.trim() !== "");
    if (terisi) setKonfirmasiBatal(true);
    else go("npr");
  }

  async function simpan(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const mulai = String(f.get("started_at") ?? "");
    if (!site || !mulai) return;
    const hasil = await kirim<{ id: number; number: string }>(
      "/api/nprs",
      {
        remote_id: site.id,
        remote_status: jenis,
        started_at: keIso(mulai),
        notes: f.get("notes"),
      },
      "NPR berhasil dibuat.",
    );
    if (hasil) {
      drafSelesai.current = true;
      simpanDraf("npr-baru", null);
      go(hasil.id ? "npr-detail" : "npr", hasil.id);
    }
  }

  return (
    <>
      <PageHeader title="NPR Baru" desc="Catat gangguan baru pada site ATM." />
      <form
        ref={formRef}
        className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_320px]"
        onSubmit={simpan}
      >
        <div className="divide-y rounded-md border bg-card">
          <BagianForm judul="Lokasi" ket="Site ATM yang mengalami gangguan.">
            <div>
              <FieldLabel>Site ID atau Lokasi</FieldLabel>
              <CariSite
                remotes={remotes}
                namaCustomer={namaCustomer}
                dipilih={site ?? null}
                onPilih={(r) => setRemote(r ? String(r.id) : "")}
                memuat={!master.data}
              />
            </div>
            {/* Customer dan Jarkom ikut site, jadi hanya ditampilkan. */}
            <dl className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <dt className="text-xs font-medium text-muted-foreground">
                  Customer
                </dt>
                <dd className="mt-0.5 font-semibold" aria-label="Customer">
                  {site ? namaCustomer(site.customer_id) : <Kosong />}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-muted-foreground">
                  Jarkom{" "}
                  <span className="font-normal">
                    (Jenis jaringan: VSAT atau M2M)
                  </span>
                </dt>
                <dd className="mt-0.5 font-semibold" aria-label="Jarkom">
                  {site?.jarkom ?? <Kosong />}
                </dd>
              </div>
            </dl>
            {/* Peringatan saja, bukan larangan: NPR baru tetap boleh dibuat. */}
            {site && (site.npr_aktif ?? 0) > 0 && (
              <p
                role="status"
                className="rounded-md border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-900"
              >
                Site ini masih punya NPR aktif:{" "}
                {site.npr_aktif_id ? (
                  <>
                    <a
                      href={keAlamat("npr-detail", site.npr_aktif_id)}
                      onClick={(e) => {
                        if (
                          e.button !== 0 ||
                          e.metaKey ||
                          e.ctrlKey ||
                          e.shiftKey ||
                          e.altKey
                        )
                          return;
                        e.preventDefault();
                        go("npr-detail", site.npr_aktif_id!);
                      }}
                      className="font-semibold tabular-nums underline underline-offset-2"
                    >
                      {site.npr_aktif_number}
                    </a>{" "}
                    ({labelStatus(site.npr_aktif_status ?? "")})
                  </>
                ) : (
                  `${site.npr_aktif} NPR`
                )}
                {(site.npr_aktif ?? 0) > 1 &&
                  ` dan ${(site.npr_aktif ?? 0) - 1} lainnya`}
                .
              </p>
            )}
            {/* HP: data site langsung di bawah pilihan site. */}
            {site && (
              <div className="rounded-md border bg-muted/30 p-3 lg:hidden">
                <p className="mb-2 text-xs font-medium text-muted-foreground">
                  Data Site {site.site_id}
                </p>
                {dataSite}
              </div>
            )}
          </BagianForm>

          <BagianForm
            judul="Gangguan"
            ket="Kondisi awal saat gangguan pertama terpantau."
          >
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 [&>*]:min-w-0">
              <div>
                <FieldLabel>Kondisi Remote</FieldLabel>
                <Select value={jenis} onValueChange={setJenis}>
                  <SelectTrigger aria-label="Kondisi Remote">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <IsiKondisiRemote />
                  </SelectContent>
                </Select>
              </div>
              <div>
                <FieldLabel hint="WIB">Mulai Gangguan</FieldLabel>
                <WaktuInput
                  label="Mulai Gangguan"
                  name="started_at"
                  defaultValue={draf?.mulai || sekarangWib()}
                  required
                />
              </div>
            </div>
            <label className="block">
              <FieldLabel>Catatan Awal</FieldLabel>
              <Textarea
                name="notes"
                defaultValue={draf?.notes ?? ""}
                rows={4}
                required
                maxLength={BATAS.catatan}
                placeholder="Mis. remote terpantau down dari NMS. Follow-up PIC untuk cek di lokasi."
              />
            </label>
          </BagianForm>

          <div className="space-y-3 bg-muted/30 px-4 py-3 sm:px-5">
            <GalatForm />
            <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="min-w-0 text-xs text-muted-foreground">
                {!site
                  ? "Pilih site terlebih dahulu untuk menyimpan."
                  : nprAktifSite
                    ? "Biasanya cukup menambah tindakan di NPR yang masih aktif."
                    : "Nomor NPR dibuat otomatis saat disimpan."}
              </p>
              {/* Tombol tidak turun baris di layar ≥640 px; keterangan di kiri
                  yang menyempit. */}
              <div className="flex flex-wrap gap-2 sm:shrink-0 sm:flex-nowrap">
                <Button
                  type="button"
                  variant="outline"
                  className="flex-1 bg-white sm:flex-none"
                  onClick={batal}
                >
                  Batal
                </Button>
                <Button
                  type="submit"
                  variant={nprAktifSite ? "outline" : "default"}
                  className={cn(
                    "flex-1 sm:flex-none",
                    nprAktifSite && "bg-white",
                  )}
                  disabled={!site || sibuk}
                >
                  {sibuk
                    ? "Menyimpan…"
                    : nprAktifSite
                      ? "Tetap buat NPR baru"
                      : "Simpan NPR"}
                </Button>
                {/* Critique ulang F16: site dengan NPR aktif biasanya cukup
                    ditindaklanjuti di NPR itu, jadi membukanya menjadi tombol
                    utama (paling kanan); membuat NPR baru tetap boleh sebagai
                    pilihan kedua. */}
                {nprAktifSite && (
                  <Button
                    type="button"
                    className="flex-1 sm:flex-none"
                    onClick={() => go("npr-detail", nprAktifSite.id)}
                  >
                    Buka {nprAktifSite.nomor}
                  </Button>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Pratinjau site: baris tetap tampil (berisi "—") supaya bentuk
            panel tidak berubah saat site dipilih. */}
        <Panel
          title="Data Site"
          actions={
            site && (
              <span className="text-xs font-semibold tabular-nums text-muted-foreground">
                {site.site_id}
              </span>
            )
          }
          className="hidden lg:sticky lg:top-20 lg:flex"
        >
          {dataSite}
          <p className="mt-4 border-t pt-3 text-xs text-muted-foreground">
            Terisi otomatis dari remote yang dipilih.
          </p>
        </Panel>
      </form>

      <Dialog open={konfirmasiBatal} onOpenChange={setKonfirmasiBatal}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>Buang isian NPR baru?</DialogTitle>
            <DialogDescription>
              Customer, site, dan catatan yang sudah diisi akan hilang.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setKonfirmasiBatal(false)}>
              Lanjut Mengisi
            </Button>
            <Button
              variant="destructive"
              onClick={() => {
                drafSelesai.current = true;
                simpanDraf("npr-baru", null);
                go("npr");
              }}
            >
              Buang Isian
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Detail NPR                                                          */
/* ------------------------------------------------------------------ */

const MAKS_LAMPIRAN = BATAS.lampiranByte;
const KB_LAMPIRAN = MAKS_LAMPIRAN / 1024;

/** Pilih lampiran dengan tombol berbahasa Indonesia (bukan "Choose File"). */
function PilihFile({ name }: { name: string }) {
  const [nama, setNama] = useState("");
  const input = useRef<HTMLInputElement>(null);
  const hapus = () => {
    if (input.current) input.current.value = "";
    setNama("");
  };
  return (
    <div className="flex h-9 items-center gap-3 rounded-md border border-input bg-white pl-1 pr-2 text-sm">
      <label className="inline-flex h-7 cursor-pointer items-center gap-1.5 rounded border bg-muted/50 px-2.5 font-medium hover:bg-muted focus-within:ring-1 focus-within:ring-ring">
        <Paperclip className="size-3.5" /> Pilih File
        <input
          ref={input}
          name={name}
          type="file"
          accept={JENIS_LAMPIRAN.join(",")}
          className="sr-only"
          onChange={(e) => setNama(e.target.files?.[0]?.name ?? "")}
        />
      </label>
      <span
        className={cn(
          "min-w-0 flex-1 truncate",
          !nama && "text-muted-foreground",
        )}
      >
        {nama || "Belum ada file"}
      </span>
      {nama && (
        <button
          type="button"
          onClick={hapus}
          aria-label="Hapus lampiran"
          className="rounded p-0.5 text-muted-foreground hover:bg-muted hover:text-foreground"
        >
          <X className="size-3.5" />
        </button>
      )}
    </div>
  );
}

/** Ubah berkas lampiran menjadi data URL. Kosong jika tidak ada berkas. */
async function bacaLampiran(file: File | null) {
  if (!file || !file.size) return {};
  if (file.size > MAKS_LAMPIRAN)
    throw new Error(`Ukuran lampiran maksimal ${KB_LAMPIRAN} KB.`);
  if (!JENIS_LAMPIRAN.includes(file.type))
    throw new Error("Lampiran harus PNG, JPG, atau PDF.");
  if (file.name.length > BATAS.namaLampiran)
    throw new Error(
      `Nama file lampiran maksimal ${BATAS.namaLampiran} karakter. Ganti nama file, lalu pilih lagi.`,
    );
  const data = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
  return { attachment_name: file.name, attachment_data: data };
}

type Jenis = "Problem" | "Eskalasi Service" | "Report Teknisi" | "Close";

/**
 * Pilihan "Pending oleh" di form tindakan. Pengingat muncul saat NPR dipindah
 * dari Pending TM ke Pending Customer. Komponen ini ada di dalam form yang
 * di-key, jadi pilihannya kembali ke kategori NPR setelah tindakan disimpan.
 */
function PilihPending({ awal, jenis }: { awal: string; jenis: Jenis }) {
  const [nilai, setNilai] = useState(awal || "TM");
  const pindahKeCustomer =
    nilai === "Customer" && awal !== "Customer" && jenis !== "Eskalasi Service";
  return (
    <>
      <div>
        <FieldLabel>Pending oleh</FieldLabel>
        <Select name="pending_by" value={nilai} onValueChange={setNilai}>
          <SelectTrigger aria-label="Pending oleh">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="TM">Pending TM</SelectItem>
            <SelectItem value="Customer">Pending Customer</SelectItem>
          </SelectContent>
        </Select>
      </div>
      {pindahKeCustomer && (
        <p className="rounded-md border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-900 sm:col-span-2">
          Pending Customer hanya untuk penyebab di luar jaringan yang sudah
          dicek teknisi, misalnya arah antena terhalang gedung atau pohon. Tulis
          temuannya di catatan dan lampirkan buktinya. Waktu Pending Customer
          tidak dihitung SLA.
        </p>
      )}
    </>
  );
}

export function NprDetail() {
  const { go, param, api, versi, kirim, sibuk, user, galat, setNamaDetail } =
    useApp();
  // `segar` dinaikkan saat pengguna memilih menampilkan tindakan baru (F4).
  const [segar, setSegar] = useState(0);
  const { data, error, muatUlang } = useMuat<DataNprDetail>(
    `/api/nprs/${param}`,
    api,
    versi + segar,
  );
  // Critique ulang F4: detail NPR tidak dimuat ulang otomatis (isian form bisa
  // terhapus), tetapi riwayatnya diperiksa di latar tiap 60 detik dan saat tab
  // aktif lagi. Bila ada tindakan baru (mis. dari rekan), muncul pemberitahuan;
  // data baru baru dipakai setelah pengguna memilih "Tampilkan".
  // Critique ulang F5: judul tab dan breadcrumb memakai nomor NPR dan site.
  const nomorNpr = data?.npr.number;
  const siteNpr = data?.npr.site_id;
  useEffect(() => {
    if (param !== undefined && nomorNpr)
      setNamaDetail({
        param,
        tab: `${nomorNpr} · ${siteNpr}`,
        jejak: nomorNpr,
      });
  }, [param, nomorNpr, siteNpr, setNamaDetail]);
  const [diServer, setDiServer] = useState<{
    jumlah: number;
    oleh: string;
    jenis: string;
    waktu: string;
  } | null>(null);
  useEffect(() => {
    let aktif = true;
    const periksa = () => {
      if (document.visibilityState !== "visible") return;
      api<DataNprDetail>(`/api/nprs/${param}`)
        .then((d) => {
          const akhir = d.actions[d.actions.length - 1];
          if (aktif && akhir)
            setDiServer({
              jumlah: d.actions.length,
              oleh: akhir.created_by,
              jenis: akhir.kind,
              waktu: akhir.occurred_at,
            });
        })
        .catch(() => {});
    };
    const timer = setInterval(periksa, 60_000);
    document.addEventListener("visibilitychange", periksa);
    return () => {
      aktif = false;
      clearInterval(timer);
      document.removeEventListener("visibilitychange", periksa);
    };
  }, [param, api]);
  // Draf form tindakan per NPR: jenis tindakan dan catatan (lampiran tidak ikut).
  const kunciDraf = `tindakan:${param}`;
  const [draf] = useState(() =>
    bacaDraf<{ jenis: Jenis; notes: string }>(kunciDraf),
  );
  const [jenis, setJenis] = useState<Jenis>(draf?.jenis ?? "Problem");
  const [catatanAwal, setCatatanAwal] = useState(draf?.notes ?? "");
  const [konfirmasiTutup, setKonfirmasiTutup] = useState<{
    form: HTMLFormElement;
    online: string;
  } | null>(null);
  // Galat waktu dari pemeriksaan sebelum kirim (critique ulang F6).
  const [galatWaktu, setGalatWaktu] = useState<{
    tindakan?: string;
    online?: string;
  }>({});

  if (!data || data.npr.id !== param) {
    // F21: NPR gagal dimuat atau tidak ditemukan. Tampilkan pesan dari server
    // beserta jalan keluar, bukan hanya teks merah.
    if (error)
      return (
        <div className="rounded-md border bg-card">
          <EmptyState
            icon={FileWarning}
            title={error}
            action={
              <div className="flex flex-wrap justify-center gap-2">
                <Button variant="outline" onClick={muatUlang}>
                  Coba lagi
                </Button>
                <Button onClick={() => go("npr")}>Kembali ke daftar NPR</Button>
              </div>
            }
          />
        </div>
      );
    return <p className="text-sm text-muted-foreground">Memuat NPR…</p>;
  }
  const { npr: n, remote: r, ticket: t, actions } = data;
  const tersedia: Jenis[] = [
    "Problem",
    t ? "Report Teknisi" : "Eskalasi Service",
    "Close",
  ];
  const jenisAktif = tersedia.includes(jenis) ? jenis : "Problem";
  const closeTerkunci = jenisAktif === "Close" && !!t && !t.report;

  async function unduhLampiran(a: Action) {
    try {
      const file = await api<{ name: string; data: string }>(
        `/api/lampiran/${a.id}`,
      );
      const link = document.createElement("a");
      link.href = file.data;
      link.download = file.name;
      link.click();
    } catch (e) {
      galat((e as Error).message);
    }
  }

  function unduhPdfTt() {
    if (!t) return;
    pdfTicket(
      {
        ...t,
        npr_number: n.number,
        customer_name: n.customer_name,
        remote_status: n.remote_status,
        npr_started_at: n.started_at,
        site_id: r.site_id,
        location: r.location,
        address: r.address,
        city: r.city,
        province: r.province,
        jarkom: r.jarkom,
        ip_lan: r.ip_lan,
        pic_name: r.pic_name,
        pic_phone: r.pic_phone,
      },
      user.full_name,
    ).catch(() => galat("PDF gagal dibuat. Silakan coba unduh kembali."));
  }

  /** Submit form: Close meminta konfirmasi dulu, tindakan lain langsung kirim. */
  function ajukan(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const f = new FormData(form);
    const online = String(f.get("online_at") ?? "");
    // Critique ulang F6: waktu diperiksa sebelum dikirim, dan untuk Close
    // sebelum dialog konfirmasi dibuka (dulu server baru menolak sesudahnya).
    const terakhir = actions.reduce<string | undefined>(
      (m, a) => (!m || a.occurred_at > m ? a.occurred_at : m),
      undefined,
    );
    const salah = cekWaktuForm({
      mulai: n.started_at,
      terakhir,
      tindakan: String(f.get("occurred_at") ?? ""),
      online: jenisAktif === "Close" ? online : undefined,
      namaTindakan: "Waktu tindakan",
    });
    setGalatWaktu(salah);
    if (salah.tindakan || salah.online) {
      form
        .querySelector<HTMLElement>(
          `[aria-label="Jam ${salah.tindakan ? "waktu tindakan" : "kembali online"}"]`,
        )
        ?.focus();
      return;
    }
    if (jenisAktif !== "Close") return void simpan(form);
    if (!online) return;
    setKonfirmasiTutup({ form, online: keIso(online) });
  }

  async function simpan(form: HTMLFormElement) {
    setKonfirmasiTutup(null);
    const f = new FormData(form);
    let lampiran: Awaited<ReturnType<typeof bacaLampiran>>;
    try {
      const file = f.get("attachment");
      lampiran = await bacaLampiran(file instanceof File ? file : null);
    } catch (err) {
      galat((err as Error).message);
      return;
    }
    const waktuTindakan = String(f.get("occurred_at") ?? "");
    const online = String(f.get("online_at") ?? "");
    if (!waktuTindakan || (jenisAktif === "Close" && !online)) return;
    const hasil = await kirim(
      `/api/nprs/${n.id}/actions`,
      {
        kind: jenisAktif,
        notes: f.get("notes"),
        remote_status: f.get("remote_status") ?? undefined,
        pending_by: f.get("pending_by") ?? undefined,
        occurred_at: keIso(waktuTindakan),
        ...(online ? { online_at: keIso(online) } : {}),
        instruction: f.get("instruction") || undefined,
        technician: f.get("technician") || undefined,
        ...lampiran,
      },
      jenisAktif === "Eskalasi Service"
        ? "TT berhasil dibuat. PDF dapat diunduh di atas."
        : "Tindakan berhasil disimpan.",
    );
    if (hasil) {
      setJenis("Problem");
      setCatatanAwal("");
      simpanDraf(kunciDraf, null);
    }
  }

  const pembuatan = actions[0];
  return (
    <>
      <PageHeader
        title={
          <span className="flex flex-wrap items-center gap-3">
            <span className="text-[20px] tabular-nums">{n.number}</span>
            <StatusBadge status={n.status} />
          </span>
        }
        actions={
          t && (
            <Button variant="outline" className="bg-white" onClick={unduhPdfTt}>
              <FileDown className="size-4" /> Unduh PDF TT
            </Button>
          )
        }
      />

      {diServer && diServer.jumlah > actions.length && (
        <div
          role="status"
          data-testid="tindakan-baru"
          className="mb-5 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 rounded-md border border-amber-200 bg-amber-50 px-4 py-2.5 text-sm text-amber-900"
        >
          <span>
            Ada {diServer.jumlah - actions.length} tindakan baru di NPR ini:{" "}
            <span className="font-semibold">{labelJenis(diServer.jenis)}</span>{" "}
            oleh {diServer.oleh}, {waktu(diServer.waktu)}.
          </span>
          <Button
            size="sm"
            variant="outline"
            className="bg-white"
            onClick={() => {
              // Catatan yang sedang diketik tetap ada setelah form dimuat ulang.
              const isian = document.querySelector<HTMLTextAreaElement>(
                "main form textarea[name=notes]",
              );
              if (isian) setCatatanAwal(isian.value);
              setSegar((s) => s + 1);
            }}
          >
            Tampilkan
          </Button>
        </div>
      )}

      {/* Ringkasan: fakta utama NPR dalam sel berlabel (pola sama dengan
          strip Ringkasan di Dashboard dan kolom tabel NPR). */}
      <dl className="mb-5 grid grid-cols-2 gap-px overflow-hidden rounded-md border bg-border sm:grid-cols-3 xl:grid-cols-6">
        {[
          ["Customer", n.customer_name, `Site ${n.site_id}`],
          ["Gangguan", labelJenis(n.remote_status), n.jarkom],
          ["Mulai", waktu(n.started_at), "WIB"],
          n.online_at
            ? [
                "Kembali Online",
                waktu(n.online_at),
                `Selesai dalam ${lama(n.started_at, n.online_at)}`,
              ]
            : [
                "Durasi",
                lama(n.started_at),
                "Masih berjalan",
                // F29: warna sama dengan daftar NPR dan Dashboard (≥24 jam),
                // hanya untuk NPR yang belum Closed.
                n.status === "CLOSED" ? "" : warnaDurasi(n.started_at),
              ],
          // NPR Closed tidak lagi menunggu siapa pun (sama dengan daftar NPR).
          n.status === "CLOSED"
            ? ["Pending", "—", "NPR sudah ditutup"]
            : [
                "Pending",
                n.pending_by && `Pending ${n.pending_by}`,
                n.pending_by === "Customer"
                  ? "Menunggu bank/lokasi"
                  : "Menunggu tindakan TM",
              ],
          [
            "Dibuat oleh",
            n.created_by || "—",
            waktu(pembuatan?.occurred_at ?? n.started_at),
          ],
        ].map(([label, nilai, ket, warna]) => (
          <div key={label} className="min-w-0 bg-card px-4 py-3">
            <dt className="text-xs font-medium text-muted-foreground">
              {label}
            </dt>
            <dd
              className={cn(
                "mt-1 break-words text-sm font-semibold leading-snug tabular-nums",
                warna,
              )}
            >
              {nilai}
            </dd>
            <dd className="mt-0.5 break-words text-xs text-muted-foreground">
              {ket}
            </dd>
          </div>
        ))}
      </dl>

      {/* Di HP kolom kiri "dilebur" (contents) supaya Data Site dan TT bisa
          berada di antara Riwayat dan form, dekat dengan telepon PIC. Di
          laptop tetap dua kolom. */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="contents lg:block lg:min-w-0 lg:space-y-5">
          <Panel
            title="Riwayat Tindakan"
            desc="Urut dari yang pertama dicatat"
            className="order-1 min-w-0"
          >
            <ol className="relative space-y-5 before:absolute before:bottom-1 before:left-[7px] before:top-1 before:w-px before:bg-border">
              {actions.map((a, i) => (
                <li key={a.id} className="relative pl-7">
                  <span
                    className={cn(
                      "absolute left-0 top-1 size-[15px] rounded-full border-2 bg-white",
                      i === actions.length - 1
                        ? "border-navy"
                        : "border-slate-300",
                    )}
                  />
                  <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                    <span className="text-sm font-semibold">
                      {labelJenis(a.kind)}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {waktu(a.occurred_at)} oleh {a.created_by}
                    </span>
                  </div>
                  <p className="mt-1 whitespace-pre-line break-words text-sm leading-relaxed">
                    {a.notes}
                  </p>
                  <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                    {/* Satu teks, supaya jarak di kiri dan kanan titik sama
                        (jarak flex hanya untuk tombol lampiran). */}
                    <span>
                      {labelJenis(a.remote_status)}
                      {a.pending_by && ` · Pending ${a.pending_by}`}
                    </span>
                    {a.attachment_name && (
                      <button
                        onClick={() => void unduhLampiran(a)}
                        className="inline-flex items-center gap-1 rounded border px-1.5 py-0.5 font-medium text-foreground hover:bg-muted"
                      >
                        <Paperclip className="size-3" /> {a.attachment_name}
                      </button>
                    )}
                  </div>
                </li>
              ))}
            </ol>
          </Panel>

          {n.status !== "CLOSED" ? (
            <Panel title="Tambah Tindakan" className="order-3 min-w-0">
              <form
                className="space-y-4"
                onSubmit={ajukan}
                onInput={(e) => {
                  const t = e.target;
                  if (t instanceof HTMLTextAreaElement && t.name === "notes")
                    simpanDraf(
                      kunciDraf,
                      t.value.trim()
                        ? { jenis: jenisAktif, notes: t.value }
                        : null,
                    );
                }}
                key={`${n.id}-${actions.length}`}
              >
                <div>
                  <FieldLabel>Tindakan</FieldLabel>
                  <ToggleGroup
                    aria-label="Tindakan"
                    type="single"
                    value={jenisAktif}
                    onValueChange={(v) => {
                      if (!v) return;
                      setJenis(v as Jenis);
                      setGalatWaktu({});
                      const lama = bacaDraf<{ notes: string }>(kunciDraf);
                      if (lama?.notes)
                        simpanDraf(kunciDraf, { jenis: v, notes: lama.notes });
                    }}
                    className="flex flex-wrap justify-start gap-1 rounded-md border p-0.5"
                  >
                    {tersedia.map((j) => (
                      <ToggleGroupItem
                        key={j}
                        value={j}
                        className="h-8 px-3 text-[13px] data-[state=on]:bg-navy data-[state=on]:text-white"
                      >
                        {j}
                      </ToggleGroupItem>
                    ))}
                  </ToggleGroup>
                </div>
                {jenisAktif === "Eskalasi Service" && (
                  <p className="rounded-md border bg-muted/40 px-3 py-2 text-sm text-muted-foreground">
                    Form Trouble Ticket untuk {n.number}. Nomor TT dibuat
                    otomatis saat dikirim. Catatan diisi dari hasil pengecekan
                    NOC.
                  </p>
                )}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 [&>*]:min-w-0">
                  {jenisAktif !== "Close" && (
                    <div>
                      <FieldLabel>Kondisi Remote</FieldLabel>
                      <Select
                        name="remote_status"
                        defaultValue={n.remote_status}
                      >
                        <SelectTrigger aria-label="Kondisi Remote">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <IsiKondisiRemote />
                        </SelectContent>
                      </Select>
                    </div>
                  )}
                  {/* Close dan Eskalasi tidak memakai pilihan ini. Server
                      memakai nilai NPR saat ini bila tidak dikirim. */}
                  {(jenisAktif === "Problem" ||
                    jenisAktif === "Report Teknisi") && (
                    <PilihPending awal={n.pending_by} jenis={jenisAktif} />
                  )}
                  <div>
                    <FieldLabel hint="WIB">Waktu Tindakan</FieldLabel>
                    <WaktuInput
                      label="Waktu Tindakan"
                      name="occurred_at"
                      defaultValue={sekarangWib()}
                      required
                      galat={galatWaktu.tindakan}
                      onUbah={() =>
                        setGalatWaktu((g) => ({ ...g, tindakan: undefined }))
                      }
                    />
                  </div>
                  {jenisAktif === "Eskalasi Service" && (
                    <div>
                      <FieldLabel>Instruksi</FieldLabel>
                      <Select name="instruction" defaultValue="Maintenance">
                        <SelectTrigger aria-label="Instruksi">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Maintenance">
                            Maintenance
                          </SelectItem>
                          <SelectItem value="Preventive Maintenance">
                            Preventive Maintenance
                          </SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  )}
                  {jenisAktif === "Report Teknisi" && (
                    <label>
                      <FieldLabel>Nama Teknisi</FieldLabel>
                      <Input
                        name="technician"
                        required
                        maxLength={BATAS.namaTeknisi}
                      />
                    </label>
                  )}
                  {jenisAktif === "Close" && (
                    <div>
                      <FieldLabel hint="WIB">Kembali Online</FieldLabel>
                      <WaktuInput
                        label="Kembali Online"
                        name="online_at"
                        required
                        galat={galatWaktu.online}
                        onUbah={() =>
                          setGalatWaktu((g) => ({ ...g, online: undefined }))
                        }
                      />
                    </div>
                  )}
                </div>
                <label className="block">
                  <FieldLabel>
                    {jenisAktif === "Eskalasi Service"
                      ? "Catatan Problem dari NOC"
                      : jenisAktif === "Report Teknisi"
                        ? "Report Teknisi"
                        : "Catatan Tindakan"}
                  </FieldLabel>
                  <Textarea
                    name="notes"
                    rows={3}
                    defaultValue={catatanAwal}
                    required
                    maxLength={BATAS.catatan}
                  />
                </label>
                <div>
                  <FieldLabel
                    hint={`JPG, PNG, atau PDF, maks. ${KB_LAMPIRAN} KB`}
                    opsional
                  >
                    Lampiran
                  </FieldLabel>
                  <PilihFile name="attachment" />
                </div>
                {jenisAktif === "Close" && (
                  <p
                    className={cn(
                      "rounded-md border px-3 py-2 text-sm",
                      closeTerkunci
                        ? "border-amber-200 bg-amber-50 text-amber-900"
                        : "bg-muted/40 text-muted-foreground",
                    )}
                  >
                    {t
                      ? "NPR dengan TT hanya dapat ditutup setelah report teknisi dicatat."
                      : "NPR tanpa TT dapat ditutup setelah kondisi lokasi dipastikan normal."}
                  </p>
                )}
                <GalatForm />
                <div className="flex justify-end border-t pt-4">
                  <Button type="submit" disabled={closeTerkunci || sibuk}>
                    {sibuk
                      ? "Menyimpan…"
                      : jenisAktif === "Eskalasi Service"
                        ? "Kirim TT"
                        : jenisAktif === "Close"
                          ? "Tutup NPR"
                          : "Simpan Tindakan"}
                  </Button>
                </div>
              </form>
            </Panel>
          ) : (
            <p className="order-3 rounded-lg border bg-muted/40 px-4 py-3 text-sm text-muted-foreground">
              NPR ini sudah ditutup. Riwayatnya tidak bisa diubah.
            </p>
          )}
        </div>

        <aside className="order-2 min-w-0 space-y-5 lg:order-none">
          {t && (
            <Panel
              title="Trouble Ticket"
              actions={
                <span className="text-xs font-semibold tabular-nums">
                  {t.number}
                </span>
              }
            >
              <InfoList
                items={[
                  ["Instruksi", t.instruction],
                  ["Dibuat", waktu(t.created_at)],
                  ["Catatan NOC", t.notes],
                  [
                    "Teknisi",
                    t.technician || (
                      <span className="text-muted-foreground">
                        Belum Dilaporkan
                      </span>
                    ),
                  ],
                  [
                    "Report",
                    t.report || (
                      <Penanda nada="amber">Menunggu Report Teknisi</Penanda>
                    ),
                  ],
                ]}
              />
            </Panel>
          )}
          <Panel
            title="Data Site"
            actions={
              <span className="text-xs font-semibold tabular-nums text-muted-foreground">
                {r.site_id}
              </span>
            }
          >
            <InfoList
              items={[
                ["Lokasi", r.location],
                ["Alamat", `${r.address}, ${r.city}, ${r.province}`],
                [
                  "PIC",
                  <>
                    {r.pic_name}
                    <div className="font-normal">
                      <Telepon nomor={r.pic_phone} />
                    </div>
                  </>,
                ],
                ["Jarkom", r.jarkom],
                ["IP LAN", <span className="font-mono">{r.ip_lan}</span>],
              ]}
            />
          </Panel>
        </aside>
      </div>

      <KonfirmasiTutup
        buka={!!konfirmasiTutup}
        judul={`Tutup ${n.number}?`}
        baris={
          konfirmasiTutup
            ? [
                [
                  "Mulai → Kembali Online",
                  `${waktu(n.started_at)} → ${waktu(konfirmasiTutup.online)}`,
                ],
                ["Durasi", lama(n.started_at, konfirmasiTutup.online)],
                [
                  "Dihitung SLA",
                  t?.instruction === "Maintenance"
                    ? "Ya (ada TT Maintenance)"
                    : "Tidak",
                ],
              ]
            : []
        }
        sibuk={sibuk}
        onKembali={() => setKonfirmasiTutup(null)}
        onTutup={() => konfirmasiTutup && simpan(konfirmasiTutup.form)}
        labelTutup="Tutup NPR"
      />
    </>
  );
}
