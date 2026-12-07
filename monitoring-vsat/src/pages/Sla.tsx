import { useMemo, useState } from "react";
import {
  BarChart3,
  ChevronLeft,
  ChevronRight,
  Download,
  Search,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  EmptyState,
  FieldLabel,
  PageHeader,
  Penanda,
  Ringkasan,
  nadaSla,
  teksNada,
} from "@/components/npr";
import {
  BarisRingkasan,
  KepalaUrut,
  Toolbar,
  urutkan,
  useUrutAlamat,
  type Chip,
  type Urut,
} from "@/components/tabel";
import { useNilaiAlamat } from "@/lib/alamat";
import { useApp } from "@/lib/app";
import { unduhCsv, type Sla, type SlaRow } from "@/lib/tipe";
import { useMuat } from "@/useMuat";
import { cn } from "@/lib/utils";

const TARGET = 99.5;
const NAMA_BULAN = [
  "Januari",
  "Februari",
  "Maret",
  "April",
  "Mei",
  "Juni",
  "Juli",
  "Agustus",
  "September",
  "Oktober",
  "November",
  "Desember",
];

const persen = (v: number) =>
  v.toLocaleString("id-ID", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }) + "%";
const angka = (v: number) => Math.round(v).toLocaleString("id-ID");
/** 3420 menit → "57 jam", 95 → "1 jam 35 menit" */
function jamMenit(menit: number) {
  const j = Math.floor(menit / 60);
  const m = Math.round(menit % 60);
  if (!j) return `${m} menit`;
  return m ? `${j} jam ${m} menit` : `${j} jam`;
}

/** Baris yang sudah punya nilai SLA (periode sudah berjalan). */
type Baris = SlaRow & { sla: number };
type Kolom = "site" | "customer" | "downtime" | "sla" | "capaian";

const PILIHAN_URUT: { value: string; label: string; urut: Urut<Kolom> }[] = [
  {
    value: "sla-naik",
    label: "SLA, Terendah dulu",
    urut: { kolom: "sla", arah: "naik" },
  },
  {
    value: "sla-turun",
    label: "SLA, Tertinggi dulu",
    urut: { kolom: "sla", arah: "turun" },
  },
  {
    value: "downtime-turun",
    label: "Downtime, Terlama dulu",
    urut: { kolom: "downtime", arah: "turun" },
  },
  {
    value: "site-naik",
    label: "Site, A–Z",
    urut: { kolom: "site", arah: "naik" },
  },
];

function nilaiUrut(r: Baris, kolom: Kolom): string | number {
  switch (kolom) {
    case "site":
      return r.site_id;
    case "customer":
      return `${r.customer_name} ${r.location}`;
    case "downtime":
      return r.downtime_minutes;
    case "sla":
    case "capaian":
      return r.sla;
  }
}

/** Bulan sekarang di WIB, format "YYYY-MM". */
const bulanIni = () =>
  new Date(Date.now() + 7 * 3600_000).toISOString().slice(0, 7);
function geserBulan(bulan: string, n: number) {
  const [y, m] = bulan.split("-").map(Number);
  const d = new Date(Date.UTC(y, m - 1 + n, 1));
  return d.toISOString().slice(0, 7);
}
const namaBulan = (bulan: string) =>
  `${NAMA_BULAN[Number(bulan.slice(5, 7)) - 1]} ${bulan.slice(0, 4)}`;

/** Pemilih periode bulanan: ‹ November 2026 › (bulan depan tidak bisa dipilih). */
function PilihPeriode({
  bulan,
  onChange,
}: {
  bulan: string;
  onChange: (b: string) => void;
}) {
  const terakhir = bulan >= bulanIni();
  return (
    <div
      className="flex h-9 items-stretch overflow-hidden rounded-md border bg-white"
      role="group"
      aria-label="Periode laporan"
    >
      <button
        type="button"
        onClick={() => onChange(geserBulan(bulan, -1))}
        aria-label="Bulan sebelumnya"
        className="grid w-9 place-items-center text-muted-foreground hover:bg-muted hover:text-foreground"
      >
        <ChevronLeft className="size-4" />
      </button>
      <span
        className="flex min-w-[118px] items-center justify-center border-x px-2.5 text-sm font-medium tabular-nums"
        aria-live="polite"
      >
        {namaBulan(bulan)}
      </span>
      <button
        type="button"
        onClick={() => onChange(geserBulan(bulan, 1))}
        disabled={terakhir}
        aria-label="Bulan berikutnya"
        className="grid w-9 place-items-center text-muted-foreground hover:bg-muted hover:text-foreground disabled:pointer-events-none disabled:opacity-30"
      >
        <ChevronRight className="size-4" />
      </button>
    </div>
  );
}

export function LaporanSla() {
  const { api, versi } = useApp();
  // Periode, cari, filter, dan urutan tersimpan di alamat (/sla?bulan=2026-10);
  // tanpa bulan, bulan ini.
  const [bulanAlamat, setBulanAlamat] = useNilaiAlamat("bulan");
  const bulan =
    /^\d{4}-(0[1-9]|1[0-2])$/.test(bulanAlamat) && bulanAlamat <= bulanIni()
      ? bulanAlamat
      : bulanIni();
  const setBulan = (b: string) => setBulanAlamat(b === bulanIni() ? "" : b);
  const [cari, setCari] = useNilaiAlamat("q");
  const [customer, setCustomer] = useNilaiAlamat("customer", "semua");
  const [capaian, setCapaian] = useNilaiAlamat("capaian", "semua", [
    "semua",
    "dibawah",
    "tercapai",
  ]);
  const [urut, gantiUrut, setUrut] = useUrutAlamat<Kolom>(
    { kolom: "sla", arah: "naik" },
    ["downtime"],
    ["site", "customer", "downtime", "sla", "capaian"],
  );

  // Dihitung server per bulan WIB (lihat worker/domain.ts).
  const data = useMuat<Sla>(`/api/sla?month=${bulan}`, api, versi);
  const target = data.data?.target ?? TARGET;
  const semua = useMemo(
    () => (data.data?.rows ?? []).filter((r): r is Baris => r.sla !== null),
    [data.data],
  );
  const namaCustomer = [...new Set(semua.map((r) => r.customer_name))].sort();
  const hasil = useMemo(() => {
    const q = cari.toLowerCase();
    return urutkan(
      semua.filter(
        (r) =>
          `${r.site_id} ${r.location} ${r.customer_name}`
            .toLowerCase()
            .includes(q) &&
          (customer === "semua" || r.customer_name === customer) &&
          (capaian === "semua" || (capaian === "tercapai") === r.sla >= target),
      ),
      (r) => nilaiUrut(r, urut.kolom),
      urut.arah,
      (a, b) => a.site_id.localeCompare(b.site_id),
    );
  }, [semua, cari, customer, capaian, urut, target]);

  const chip = [
    customer !== "semua" && {
      label: `Customer: ${customer}`,
      hapus: () => setCustomer("semua"),
    },
    capaian !== "semua" && {
      label: capaian === "tercapai" ? "Tercapai" : "Di Bawah Target",
      hapus: () => setCapaian("semua"),
    },
  ].filter(Boolean) as Chip[];
  const hapusFilter = () => {
    setCustomer("semua");
    setCapaian("semua");
  };

  // Ringkasan periode dihitung dari semua site (bukan hasil filter).
  const dibawah = semua.filter((r) => r.sla < target).length;
  const rata = semua.length
    ? semua.reduce((t, r) => t + r.sla, 0) / semua.length
    : 0;
  const totalDown = semua.reduce((t, r) => t + r.downtime_minutes, 0);
  const berjalan = bulan === bulanIni();
  const [hariIni] = useState(() =>
    new Date(Date.now() + 7 * 3600_000).getUTCDate(),
  );
  // Bulan berjalan belum final: berlabel "Sementara"; di bawah target kuning
  // (berisiko), tercapai abu, supaya angka yang masih berubah tidak terbaca
  // sebagai hasil akhir. Aturan yang sama dipakai Customer dan Remote.
  const nadaCapaian = (capai: boolean) => nadaSla(capai, berjalan);
  const labelCapaian = (capai: boolean) =>
    berjalan
      ? `Sementara: ${capai ? "tercapai" : "di bawah target"}`
      : capai
        ? "Tercapai"
        : "Di Bawah Target";

  return (
    <>
      <PageHeader
        title={
          <span className="flex flex-wrap items-center gap-3">
            Laporan SLA
            {berjalan && (
              <span
                data-testid="label-sementara"
                className="rounded-sm bg-muted px-2 py-0.5 text-xs font-semibold text-muted-foreground"
              >
                Sementara
              </span>
            )}
          </span>
        }
        desc="Ketersediaan layanan tiap site dalam satu bulan, dihitung otomatis dari data NPR dan TT Gamas."
        actions={
          <>
            <PilihPeriode bulan={bulan} onChange={setBulan} />
            <Button
              variant="outline"
              className="bg-white"
              disabled={!semua.length}
              onClick={() =>
                unduhCsv(`SLA-${bulan}.csv`, [
                  [
                    "Site ID",
                    "Customer",
                    "Lokasi",
                    "Menit periode",
                    "Downtime TM (menit)",
                    "SLA %",
                    "Capaian",
                  ],
                  ...hasil.map((r) => [
                    r.site_id,
                    r.customer_name,
                    r.location,
                    Math.round(r.total_minutes),
                    Math.round(r.downtime_minutes),
                    r.sla.toFixed(2),
                    `${berjalan ? "Sementara: " : ""}${r.sla >= target ? (berjalan ? "tercapai" : "Tercapai") : berjalan ? "di bawah target" : "Di bawah target"}`,
                  ]),
                ])
              }
            >
              <Download className="size-4" />
              {/* HP: label dipendekkan supaya sebaris dengan pemilih periode. */}
              <span className="sm:hidden">CSV</span>
              <span className="hidden sm:inline">Ekspor CSV</span>
            </Button>
          </>
        }
      />

      {semua.length > 0 && (
        <div className="mb-5">
          <Ringkasan
            titik="md"
            items={[
              {
                label: "Periode",
                value: namaBulan(bulan),
                hint: berjalan
                  ? `1–${hariIni} ${NAMA_BULAN[Number(bulan.slice(5, 7)) - 1].slice(0, 3)}, masih berjalan`
                  : "Satu bulan penuh",
              },
              {
                label: "Target SLA",
                value: persen(target),
                hint: "Per site, per bulan",
              },
              {
                label: "Rata-rata SLA",
                value: persen(rata),
                hint: `${semua.length} site`,
                warna: rata < target ? teksNada(nadaCapaian(false)) : "",
              },
              {
                label: "Di Bawah Target",
                value: `${dibawah} site`,
                hint: `dari ${semua.length} site`,
                warna: dibawah ? teksNada(nadaCapaian(false)) : "",
              },
              {
                label: "Total Downtime TM",
                value: jamMenit(totalDown),
                hint: `${angka(totalDown)} menit`,
              },
            ]}
          />
        </div>
      )}

      <div className="rounded-md border bg-card">
        <Toolbar
          cari={cari}
          onCari={setCari}
          placeholder="Cari Site, Lokasi, atau Customer"
          placeholderPendek="Cari Site atau Lokasi"
          jumlahFilter={chip.length}
          onHapusFilter={hapusFilter}
        >
          <label className="block">
            <FieldLabel>Customer</FieldLabel>
            <Select value={customer} onValueChange={setCustomer}>
              <SelectTrigger className="h-9">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="semua">Semua Customer</SelectItem>
                {namaCustomer.map((c) => (
                  <SelectItem key={c} value={c}>
                    {c}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </label>
          <label className="block">
            <FieldLabel>Capaian</FieldLabel>
            <Select value={capaian} onValueChange={setCapaian}>
              <SelectTrigger className="h-9">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="semua">Semua Capaian</SelectItem>
                <SelectItem value="dibawah">Di Bawah Target</SelectItem>
                <SelectItem value="tercapai">Tercapai</SelectItem>
              </SelectContent>
            </Select>
          </label>
          {/* Di HP tabel diganti kartu, jadi urutan dipilih di sini. */}
          <label className="block md:hidden">
            <FieldLabel>Urutkan</FieldLabel>
            <Select
              value={`${urut.kolom}-${urut.arah}`}
              onValueChange={(v) =>
                setUrut(PILIHAN_URUT.find((p) => p.value === v)!.urut)
              }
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
          jumlah={hasil.length}
          satuan="site"
          chip={chip}
          onHapusSemua={hapusFilter}
        />

        {!data.data ? (
          <p
            className={cn(
              "px-4 py-10 text-center text-sm",
              data.error ? "text-rose-700" : "text-muted-foreground",
            )}
          >
            {data.error || "Menghitung SLA…"}
          </p>
        ) : hasil.length ? (
          <>
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full min-w-[820px] table-fixed text-[14px]">
                <colgroup>
                  <col className="w-[160px]" />
                  <col />
                  <col className="w-[190px]" />
                  <col className="w-[130px]" />
                  <col className="w-[170px]" />
                </colgroup>
                <thead>
                  <tr className="border-b text-left text-xs text-muted-foreground">
                    <KepalaUrut kolom="site" urut={urut} onUrut={gantiUrut}>
                      Site
                    </KepalaUrut>
                    <KepalaUrut kolom="customer" urut={urut} onUrut={gantiUrut}>
                      Customer / Lokasi
                    </KepalaUrut>
                    <KepalaUrut
                      kolom="downtime"
                      urut={urut}
                      onUrut={gantiUrut}
                      className="text-right [&>button]:flex-row-reverse"
                    >
                      Downtime TM
                    </KepalaUrut>
                    <KepalaUrut
                      kolom="sla"
                      urut={urut}
                      onUrut={gantiUrut}
                      className="text-right [&>button]:flex-row-reverse"
                    >
                      SLA
                    </KepalaUrut>
                    <KepalaUrut kolom="capaian" urut={urut} onUrut={gantiUrut}>
                      Capaian
                    </KepalaUrut>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {hasil.map((r) => {
                    const capai = r.sla >= target;
                    return (
                      <tr key={r.remote_id} className="align-top">
                        <td className="px-4 py-3 font-semibold tabular-nums">
                          {r.site_id}
                        </td>
                        <td className="px-4 py-3">
                          <div>{r.customer_name}</div>
                          <div className="text-xs text-muted-foreground">
                            {r.location}
                          </div>
                        </td>
                        <td className="px-4 py-3 text-right tabular-nums">
                          {r.downtime_minutes ? (
                            <>
                              <div>{jamMenit(r.downtime_minutes)}</div>
                              <div className="text-xs text-muted-foreground">
                                {angka(r.downtime_minutes)} menit
                              </div>
                            </>
                          ) : (
                            <span className="text-muted-foreground">
                              Tidak ada
                            </span>
                          )}
                        </td>
                        <td
                          className={cn(
                            "px-4 py-3 text-right font-semibold tabular-nums",
                            !capai && teksNada(nadaCapaian(false)),
                          )}
                        >
                          {persen(r.sla)}
                        </td>
                        <td className="px-4 py-3">
                          <Penanda nada={nadaCapaian(capai)}>
                            {labelCapaian(capai)}
                          </Penanda>
                          {!capai && !berjalan && (
                            <div className="mt-0.5 pl-4 text-xs text-muted-foreground tabular-nums">
                              selisih{" "}
                              {(target - r.sla).toLocaleString("id-ID", {
                                maximumFractionDigits: 2,
                              })}{" "}
                              poin persen
                            </div>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Kartu: HP */}
            <ul className="divide-y md:hidden">
              {hasil.map((r) => {
                const capai = r.sla >= target;
                return (
                  <li key={r.remote_id} className="px-4 py-3.5">
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="text-sm font-semibold tabular-nums">
                        {r.site_id}
                      </span>
                      <span
                        className={cn(
                          "text-sm font-semibold tabular-nums",
                          !capai && teksNada(nadaCapaian(false)),
                        )}
                      >
                        {persen(r.sla)}
                      </span>
                    </div>
                    <div className="mt-1 text-sm">{r.customer_name}</div>
                    <div className="text-xs text-muted-foreground">
                      {r.location}
                    </div>
                    <div className="mt-2 flex items-center justify-between text-xs">
                      <span className="text-muted-foreground">
                        Downtime:{" "}
                        {r.downtime_minutes
                          ? jamMenit(r.downtime_minutes)
                          : "tidak ada"}
                      </span>
                      <Penanda nada={nadaCapaian(capai)}>
                        {labelCapaian(capai)}
                      </Penanda>
                    </div>
                  </li>
                );
              })}
            </ul>
          </>
        ) : cari || chip.length ? (
          <EmptyState
            icon={Search}
            title="Tidak ada site yang cocok"
            desc="Ubah kata kunci atau hapus filter."
            action={
              <Button
                variant="outline"
                onClick={() => {
                  setCari("");
                  hapusFilter();
                }}
              >
                Hapus Semua Filter
              </Button>
            }
          />
        ) : (
          <EmptyState
            icon={BarChart3}
            title="Belum ada data pada periode ini"
            desc="Laporan muncul setelah ada data remote. Tambahkan remote di menu Remote."
          />
        )}

        {/* Cara hitung: catatan biasa di bawah tabel, bukan kotak info terpisah.
            Garis atas tetap selebar tabel; teksnya dibatasi sekitar 80 karakter
            per baris supaya mudah dibaca di layar lebar. Lebar huruf rata-rata
            sekitar 0,5em, jadi 40em ≈ 80 karakter. Bukan 80ch: di huruf ini ch
            (lebar angka 0) jauh di atas rata-rata, 80ch ≈ 115 karakter. */}
        <div className="border-t px-4 py-3 text-xs leading-relaxed text-muted-foreground">
          <p className="max-w-[40em]">
            <span className="font-medium text-foreground">Cara hitung.</span>{" "}
            SLA = (waktu periode − downtime TM) ÷ waktu periode × 100%. Downtime
            TM dihitung dari NPR ber-TT Maintenance selama penanganan ada di PT.
            Tangara Mitrakom, ditambah TT Gamas per site. Preventive Maintenance
            dan gangguan yang menunggu customer tidak dihitung. Waktu yang
            tumpang tindih dihitung sekali. Bulan berjalan dihitung sampai saat
            ini.
          </p>
        </div>
      </div>
    </>
  );
}
