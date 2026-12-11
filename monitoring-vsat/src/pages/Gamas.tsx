import { useEffect, useMemo, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  FileDown,
  FileWarning,
  Plus,
  RadioTower,
  Search,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DIALOG_PANJANG,
} from "@/components/ui/dialog";
import {
  EmptyState,
  FieldLabel,
  PageHeader,
  KonfirmasiTutup,
  Panel,
  Penanda,
  StatusBadge,
  labelStatus,
  cekWaktuForm,
  lama,
  waktu,
  warnaDurasi,
} from "@/components/npr";
import {
  BarisRingkasan,
  KepalaUrut,
  Toolbar,
  labelRentang,
  tanggalWib,
  urutkan,
  useUrutAlamat,
  type Chip,
  type Urut,
  TautanDetail,
} from "@/components/tabel";
import { TanggalInput, WaktuInput } from "@/components/tanggal";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { useHalamanAlamat, useNilaiAlamat } from "@/lib/alamat";
import { useApp } from "@/lib/app";
import {
  keIso,
  labelJenis,
  sekarangWib,
  type Gamas,
  type GamasDetail as DataGamasDetail,
  type Customer,
  type Remote,
} from "@/lib/tipe";
import { pdfGamas } from "@/pdf";
import { useMuat } from "@/useMuat";
import { BATAS } from "../../shared/batas";

function FormGamas({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
}) {
  const { go, api, kirim, sibuk } = useApp();
  // Daftar remote baru diambil saat form dibuka.
  const master = useMuat<{ remotes: Remote[]; customers: Customer[] }>(
    open ? "/api/master" : null,
    api,
    0,
  );
  const remotes = useMemo(() => master.data?.remotes ?? [], [master.data]);
  const customers = master.data?.customers ?? [];
  const [dipilih, setDipilih] = useState<number[]>([]);
  // Saringan hanya mengubah daftar yang tampil; site terpilih tetap terpilih.
  const [cari, setCari] = useState("");
  const [customer, setCustomer] = useState("semua");
  const [jarkom, setJarkom] = useState("semua");
  const daftarJarkom = useMemo(
    () => [...new Set(remotes.map((r) => r.jarkom))].sort(),
    [remotes],
  );
  const tampil = useMemo(() => {
    const kata = cari.toLowerCase().split(/\s+/).filter(Boolean);
    return remotes.filter((r) => {
      if (customer !== "semua" && String(r.customer_id) !== customer)
        return false;
      if (jarkom !== "semua" && r.jarkom !== jarkom) return false;
      const teks = `${r.site_id} ${r.location} ${r.city}`.toLowerCase();
      return kata.every((k) => teks.includes(k));
    });
  }, [remotes, cari, customer, jarkom]);
  const semuaTampilTerpilih =
    tampil.length > 0 && tampil.every((r) => dipilih.includes(r.id));
  const siteValid = dipilih.length > 0 && dipilih.length <= BATAS.siteGamas;
  return (
    <Dialog
      open={open}
      onOpenChange={(v) => {
        if (!v) {
          setDipilih([]);
          setCari("");
          setCustomer("semua");
          setJarkom("semua");
        }
        onOpenChange(v);
      }}
    >
      {/* Critique ulang F35: hanya isian yang digulir dan tombol Kirim selalu
          terlihat. Di HP daftar site tidak punya gulir sendiri (tidak ada
          gulir di dalam gulir); di laptop tetap setinggi 13 rem. */}
      <DialogContent className={cn(DIALOG_PANJANG.isi, "sm:max-w-xl")}>
        <DialogHeader className={DIALOG_PANJANG.kepala}>
          <DialogTitle>TT Gamas Baru</DialogTitle>
          <DialogDescription>
            Untuk gangguan yang mengenai banyak site sekaligus.
          </DialogDescription>
        </DialogHeader>
        <form
          className={cn(DIALOG_PANJANG.form, "min-w-0")}
          onSubmit={async (e) => {
            e.preventDefault();
            const f = new FormData(e.currentTarget);
            const mulai = String(f.get("started_at") ?? "");
            if (!siteValid || !mulai) return;
            const hasil = await kirim<{ id: number; number: string }>(
              "/api/gamas",
              {
                location: f.get("location"),
                notes: f.get("notes"),
                started_at: keIso(mulai),
                remote_ids: dipilih,
              },
              "TT Gamas berhasil dibuat. PDF dapat diunduh dari halaman detail.",
            );
            if (hasil) {
              setDipilih([]);
              onOpenChange(false);
              go("gamas-detail", hasil.id);
            }
          }}
        >
          <div className={cn(DIALOG_PANJANG.gulir, "space-y-4")}>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 [&>*]:min-w-0">
              <label>
                <FieldLabel>Lokasi Penanganan</FieldLabel>
                <Input
                  name="location"
                  required
                  maxLength={BATAS.lokasiGamas}
                  placeholder="Mis. HUB Surabaya"
                />
              </label>
              <div>
                <FieldLabel hint="WIB">Mulai Gangguan</FieldLabel>
                <WaktuInput
                  label="Mulai Gangguan"
                  name="started_at"
                  defaultValue={sekarangWib()}
                  required
                />
              </div>
            </div>
            <label className="block">
              <FieldLabel>Catatan Problem</FieldLabel>
              <Textarea
                name="notes"
                rows={3}
                required
                maxLength={BATAS.catatan}
              />
            </label>
            <div>
              <FieldLabel
                hint={`${dipilih.length} dipilih, minimal 1, maks. ${BATAS.siteGamas}`}
              >
                Site Terdampak
              </FieldLabel>
              <div className="mb-2 grid grid-cols-1 gap-2 sm:grid-cols-[minmax(0,1fr)_auto_auto] [&>*]:min-w-0">
                <div className="relative">
                  <Search className="pointer-events-none absolute left-2.5 top-2.5 size-4 text-muted-foreground" />
                  <Input
                    value={cari}
                    onChange={(e) => setCari(e.target.value)}
                    onKeyDown={(e) => {
                      // Enter di kotak cari tidak boleh mengirim form.
                      if (e.key === "Enter") e.preventDefault();
                    }}
                    aria-label="Cari remote"
                    placeholder="Cari Site ID, lokasi, kota"
                    className="pl-8"
                  />
                </div>
                <Select value={customer} onValueChange={setCustomer}>
                  <SelectTrigger aria-label="Customer" className="sm:w-40">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="semua">Semua customer</SelectItem>
                    {customers.map((c) => (
                      <SelectItem key={c.id} value={String(c.id)}>
                        {c.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Select value={jarkom} onValueChange={setJarkom}>
                  <SelectTrigger aria-label="Jarkom" className="sm:w-36">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="semua">Semua jarkom</SelectItem>
                    {daftarJarkom.map((j) => (
                      <SelectItem key={j} value={j}>
                        {j}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="mb-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                <span data-testid="gamas-hasil">
                  {tampil.length} dari {remotes.length} remote tampil
                </span>
                <button
                  type="button"
                  className="font-medium text-navy underline underline-offset-2 disabled:no-underline disabled:opacity-50"
                  disabled={tampil.length === 0 || semuaTampilTerpilih}
                  onClick={() =>
                    setDipilih((d) => [
                      ...d,
                      ...tampil
                        .map((r) => r.id)
                        .filter((id) => !d.includes(id)),
                    ])
                  }
                >
                  Pilih semua hasil
                </button>
                <button
                  type="button"
                  className="font-medium text-navy underline underline-offset-2 disabled:no-underline disabled:opacity-50"
                  disabled={dipilih.length === 0}
                  onClick={() => setDipilih([])}
                >
                  Kosongkan
                </button>
              </div>
              <div
                data-testid="daftar-site-gamas"
                className="divide-y rounded-md border sm:max-h-52 sm:overflow-y-auto"
              >
                {!master.data && (
                  <p className="px-3 py-2 text-sm text-muted-foreground">
                    Memuat daftar remote…
                  </p>
                )}
                {master.data && tampil.length === 0 && (
                  <p className="px-3 py-2 text-sm text-muted-foreground">
                    Tidak ada remote yang cocok dengan saringan.
                  </p>
                )}
                {tampil.map((r) => (
                  <label
                    key={r.id}
                    className="flex cursor-pointer items-center gap-3 px-3 py-2 text-sm hover:bg-muted/50"
                  >
                    <Checkbox
                      checked={dipilih.includes(r.id)}
                      onCheckedChange={(v) =>
                        setDipilih((d) =>
                          v === true
                            ? [...d, r.id]
                            : d.filter((x) => x !== r.id),
                        )
                      }
                    />
                    <span className="shrink-0 font-medium">{r.site_id}</span>
                    <span className="min-w-0 truncate text-muted-foreground">
                      {r.location}
                    </span>
                    <span className="ml-auto shrink-0 text-xs text-muted-foreground">
                      {r.jarkom}
                    </span>
                  </label>
                ))}
              </div>
            </div>
          </div>
          <DialogFooter className={DIALOG_PANJANG.kaki}>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              Batal
            </Button>
            <Button type="submit" disabled={!siteValid || sibuk}>
              {sibuk ? "Menyimpan…" : "Kirim TT Gamas"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

type Kolom = "nomor" | "lokasi" | "site" | "mulai" | "report" | "status";

const URUTAN_STATUS = ["OPEN", "IN PROGRESS", "CLOSED"] as const;
const LABEL_STATUS: Record<string, string> = {
  OPEN: "Open",
  "IN PROGRESS": "Ditangani",
  CLOSED: "Closed",
  AKTIF: "Aktif (belum Closed)",
};
const LABEL_REPORT: Record<string, string> = {
  menunggu: "Menunggu Report",
  sudah: "Sudah Diterima",
};

const PILIHAN_URUT: { value: string; label: string; urut: Urut<Kolom> }[] = [
  {
    value: "nomor-turun",
    label: "No. Gamas, Terbaru",
    urut: { kolom: "nomor", arah: "turun" },
  },
  {
    value: "nomor-naik",
    label: "No. Gamas, Terlama",
    urut: { kolom: "nomor", arah: "naik" },
  },
  {
    value: "site-turun",
    label: "Site Terdampak, Terbanyak",
    urut: { kolom: "site", arah: "turun" },
  },
  {
    value: "status-naik",
    label: "Status, Aktif dulu",
    urut: { kolom: "status", arah: "naik" },
  },
];

function nilaiUrut(g: Gamas, kolom: Kolom): string | number {
  switch (kolom) {
    case "nomor":
      return g.number;
    case "lokasi":
      return g.location;
    case "site":
      return g.site_count ?? 0;
    case "mulai":
      return Date.parse(g.started_at);
    case "report":
      return g.report ? 1 : 0;
    case "status":
      return (URUTAN_STATUS as readonly string[]).indexOf(g.status);
  }
}

/** PDF TT Gamas butuh data site, jadi detailnya diambil dulu. */
function usePdfGamas() {
  const { api, user, galat } = useApp();
  return async (id: number) => {
    try {
      const d = await api<DataGamasDetail>(`/api/gamas/${id}`);
      await pdfGamas({ ...d.gamas, sites: d.sites }, user.full_name);
    } catch (e) {
      galat(
        (e as Error).message || "PDF gagal dibuat. Silakan coba unduh kembali.",
      );
    }
  };
}

export function GamasList() {
  const { go, api, versi } = useApp();
  const unduhPdf = usePdfGamas();
  // Semua TT Gamas (maks. 500 terbaru) diambil sekali; cari, filter, dan urut di browser.
  const data = useMuat<{ rows: Gamas[] }>("/api/gamas", api, versi, 60_000);
  const [form, setForm] = useState(false);
  // Cari, filter, urutan, dan halaman tersimpan di alamat (/gamas?status=…).
  const [cari, setCari] = useNilaiAlamat("q");
  const [status, setStatus] = useNilaiAlamat("status", "semua", [
    "semua",
    ...Object.keys(LABEL_STATUS),
  ]);
  const [report, setReport] = useNilaiAlamat("report", "semua", [
    "semua",
    ...Object.keys(LABEL_REPORT),
  ]);
  const [dari, setDari] = useNilaiAlamat("dari");
  const [sampai, setSampai] = useNilaiAlamat("sampai");
  const [urut, gantiUrut, setUrut] = useUrutAlamat<Kolom>(
    { kolom: "nomor", arah: "turun" },
    ["nomor", "mulai", "site"],
    ["nomor", "lokasi", "site", "mulai", "report", "status"],
  );
  const [per, setPer] = useNilaiAlamat("per", "25", ["10", "25", "50"]);
  const [halaman, setHalaman] = useHalamanAlamat();

  const hasil = useMemo(() => {
    const q = cari.toLowerCase();
    return urutkan(
      (data.data?.rows ?? []).filter((g) => {
        const situs = g.site_ids ?? "";
        const tgl = tanggalWib(g.started_at);
        return (
          `${g.number} ${g.location} ${g.notes} ${situs}`
            .toLowerCase()
            .includes(q) &&
          (status === "semua" ||
            (status === "AKTIF"
              ? g.status !== "CLOSED"
              : g.status === status)) &&
          (report === "semua" || (report === "sudah") === !!g.report) &&
          (!dari || tgl >= dari) &&
          (!sampai || tgl <= sampai)
        );
      }),
      (g) => nilaiUrut(g, urut.kolom),
      urut.arah,
      (a, b) => b.number.localeCompare(a.number),
    );
  }, [data.data, cari, status, report, dari, sampai, urut]);

  const chip = [
    status !== "semua" && {
      label: `Status: ${LABEL_STATUS[status]}`,
      hapus: () => setStatus("semua"),
    },
    report !== "semua" && {
      label: `Report: ${LABEL_REPORT[report]}`,
      hapus: () => setReport("semua"),
    },
    (dari || sampai) && {
      label: labelRentang("Mulai", dari, sampai),
      hapus: () => {
        setDari("");
        setSampai("");
      },
    },
  ].filter(Boolean) as Chip[];
  const hapusFilter = () => {
    setStatus("semua");
    setReport("semua");
    setDari("");
    setSampai("");
  };
  // Halaman di sisi browser (server mengirim maksimal 500 TT Gamas terbaru).
  const jumlahHalaman = Math.max(1, Math.ceil(hasil.length / Number(per)));
  const hal = Math.min(halaman, jumlahHalaman);
  const tampil = hasil.slice((hal - 1) * Number(per), hal * Number(per));
  const adaFilter = cari || chip.length > 0;
  const tombolBaru = (
    <Button onClick={() => setForm(true)}>
      <Plus className="size-4" /> TT Gamas Baru
    </Button>
  );

  return (
    <>
      <PageHeader
        title="TT Gamas"
        desc="Gangguan massal yang mengenai banyak site sekaligus."
        diperbarui={data.diperbarui}
        gagal={data.gagal}
        onMuatUlang={data.muatUlang}
        actions={tombolBaru}
      />

      <div className="rounded-md border bg-card">
        <Toolbar
          cari={cari}
          onCari={setCari}
          placeholder="Cari Gamas, Lokasi, atau Site"
          placeholderPendek="Cari Gamas, Site"
          jumlahFilter={chip.length}
          onHapusFilter={hapusFilter}
        >
          <label className="block">
            <FieldLabel>Status</FieldLabel>
            <Select value={status} onValueChange={setStatus}>
              <SelectTrigger className="h-9">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="semua">Semua Status</SelectItem>
                <SelectItem value="AKTIF">{LABEL_STATUS.AKTIF}</SelectItem>
                {URUTAN_STATUS.map((s) => (
                  <SelectItem key={s} value={s}>
                    {LABEL_STATUS[s]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </label>
          <label className="block">
            <FieldLabel>Report Teknisi</FieldLabel>
            <Select value={report} onValueChange={setReport}>
              <SelectTrigger className="h-9">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="semua">Semua Report</SelectItem>
                <SelectItem value="menunggu">Menunggu Report</SelectItem>
                <SelectItem value="sudah">Sudah Diterima</SelectItem>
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
                  onChange={setDari}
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
                  onChange={setSampai}
                />
              </div>
            </div>
          </div>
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
          satuan="TT Gamas"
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
            {data.error || "Memuat data…"}
          </p>
        ) : hasil.length ? (
          <>
            {/* Tabel: layar lebar. Klik baris membuka detail. */}
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full min-w-[940px] table-fixed text-[14px]">
                <colgroup>
                  <col className="w-[185px]" />
                  <col />
                  <col className="w-[145px]" />
                  <col className="w-[160px]" />
                  <col className="w-[170px]" />
                  <col className="w-[115px]" />
                  <col className="w-[52px]" />
                </colgroup>
                <thead>
                  <tr className="border-b text-left text-xs text-muted-foreground">
                    <KepalaUrut kolom="nomor" urut={urut} onUrut={gantiUrut}>
                      No. Gamas
                    </KepalaUrut>
                    <KepalaUrut kolom="lokasi" urut={urut} onUrut={gantiUrut}>
                      Lokasi Penanganan
                    </KepalaUrut>
                    <KepalaUrut kolom="site" urut={urut} onUrut={gantiUrut}>
                      Site Terdampak
                    </KepalaUrut>
                    <KepalaUrut kolom="mulai" urut={urut} onUrut={gantiUrut}>
                      Mulai
                    </KepalaUrut>
                    <KepalaUrut kolom="report" urut={urut} onUrut={gantiUrut}>
                      Report Teknisi
                    </KepalaUrut>
                    <KepalaUrut kolom="status" urut={urut} onUrut={gantiUrut}>
                      Status
                    </KepalaUrut>
                    <th className="px-4 py-2">
                      <span className="sr-only">PDF</span>
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {tampil.map((g) => (
                    <tr
                      key={g.id}
                      onClick={() => go("gamas-detail", g.id)}
                      className="cursor-pointer align-top hover:bg-muted/40"
                    >
                      <td className="px-4 py-3 font-semibold tabular-nums">
                        <TautanDetail
                          page="gamas-detail"
                          id={g.id}
                          className="hover:underline focus-visible:underline"
                        >
                          {g.number}
                        </TautanDetail>
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-medium">{g.location}</div>
                        <p className="line-clamp-2 text-xs text-muted-foreground">
                          {g.notes}
                        </p>
                      </td>
                      <td className="px-4 py-3">
                        <div className="tabular-nums">
                          {g.site_count ?? 0} site
                        </div>
                        <div
                          className="truncate text-xs text-muted-foreground"
                          title={g.site_ids ?? ""}
                        >
                          {g.site_ids}
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="tabular-nums">
                          {waktu(g.started_at)}
                        </div>
                        <div
                          className={cn(
                            "text-xs",
                            (!g.online_at &&
                              warnaDurasi(g.started_at) &&
                              `font-medium ${warnaDurasi(g.started_at)}`) ||
                              "text-muted-foreground",
                          )}
                        >
                          {g.online_at
                            ? `Selesai dalam ${lama(g.started_at, g.online_at)}`
                            : `${lama(g.started_at)} berjalan`}
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        {g.report ? (
                          "Sudah Diterima"
                        ) : (
                          <Penanda nada="amber">Menunggu Report</Penanda>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <StatusBadge status={g.status} />
                      </td>
                      <td className="px-2 py-2 text-right">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="size-8 text-muted-foreground hover:text-foreground"
                          title={`Unduh PDF ${g.number}`}
                          aria-label={`Unduh PDF ${g.number}`}
                          onClick={(e) => {
                            e.stopPropagation();
                            void unduhPdf(g.id);
                          }}
                        >
                          <FileDown className="size-4" />
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Kartu: HP */}
            <ul className="divide-y md:hidden">
              {tampil.map((g) => (
                <li key={g.id} className="flex items-start">
                  <TautanDetail
                    page="gamas-detail"
                    id={g.id}
                    className="min-w-0 flex-1 py-3.5 pl-4 pr-2 text-left active:bg-muted/60"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-semibold tabular-nums">
                        {g.number}
                      </span>
                      <StatusBadge status={g.status} />
                    </div>
                    <div className="mt-1.5 text-sm font-medium">
                      {g.location}
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {g.site_count ?? 0} site terdampak · {waktu(g.started_at)}
                    </div>
                    <div
                      className={cn(
                        "mt-2 text-xs",
                        g.report
                          ? "text-muted-foreground"
                          : "font-medium text-amber-700",
                      )}
                    >
                      {g.report ? (
                        `Selesai dalam ${lama(g.started_at, g.online_at)}`
                      ) : (
                        <Penanda nada="amber">Menunggu Report</Penanda>
                      )}
                    </div>
                  </TautanDetail>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="mr-2 mt-2.5 size-9 shrink-0 text-muted-foreground"
                    aria-label={`Unduh PDF ${g.number}`}
                    onClick={() => void unduhPdf(g.id)}
                  >
                    <FileDown className="size-4" />
                  </Button>
                </li>
              ))}
            </ul>

            <div className="flex flex-wrap items-center justify-end gap-3 border-t px-4 py-3 text-sm text-muted-foreground">
              <div className="flex items-center gap-2">
                <Select value={per} onValueChange={setPer}>
                  <SelectTrigger
                    className="h-8 w-[110px]"
                    aria-label="Baris per halaman"
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {["10", "25", "50"].map((v) => (
                      <SelectItem key={v} value={v}>
                        {v} Baris
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <span className="tabular-nums">
                  {hal} / {jumlahHalaman}
                </span>
                <Button
                  variant="outline"
                  size="icon"
                  className="size-8"
                  disabled={hal <= 1}
                  onClick={() => setHalaman(hal - 1)}
                  aria-label="Halaman sebelumnya"
                >
                  <ChevronLeft className="size-4" />
                </Button>
                <Button
                  variant="outline"
                  size="icon"
                  className="size-8"
                  disabled={hal >= jumlahHalaman}
                  onClick={() => setHalaman(hal + 1)}
                  aria-label="Halaman berikutnya"
                >
                  <ChevronRight className="size-4" />
                </Button>
              </div>
            </div>
          </>
        ) : adaFilter && !!data.data?.rows.length ? (
          <EmptyState
            icon={Search}
            title="Tidak ada TT Gamas yang cocok"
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
            icon={RadioTower}
            title="Belum ada gangguan massal"
            desc="Buat TT Gamas jika satu gangguan mengenai banyak site, mis. HUB atau satelit bermasalah."
            action={
              <Button variant="outline" onClick={() => setForm(true)}>
                <Plus className="size-4" /> TT Gamas Baru
              </Button>
            }
          />
        )}
      </div>
      <FormGamas open={form} onOpenChange={setForm} />
    </>
  );
}

export function GamasDetail() {
  const { go, param, api, versi, kirim, sibuk, setNamaDetail } = useApp();
  const unduhPdf = usePdfGamas();
  const { data, error, muatUlang } = useMuat<DataGamasDetail>(
    `/api/gamas/${param}`,
    api,
    versi,
  );
  // Critique ulang F5: judul tab dan breadcrumb memakai nomor Gamas.
  const nomorGamas = data?.gamas.number;
  const lokasiGamas = data?.gamas.location;
  useEffect(() => {
    if (param !== undefined && nomorGamas)
      setNamaDetail({
        param,
        tab: `${nomorGamas} · ${lokasiGamas}`,
        jejak: nomorGamas,
      });
  }, [param, nomorGamas, lokasiGamas, setNamaDetail]);
  const [tutup, setTutup] = useState(false);
  // Satu jam untuk Waktu Perkembangan dan Kembali Online. Bila dihitung terpisah,
  // menit yang berganti di antaranya membuat Kembali Online lebih akhir dari
  // waktu Close dan server menolaknya.
  const [jamForm] = useState(() => sekarangWib());
  const [konfirmasiTutup, setKonfirmasiTutup] = useState<{
    form: HTMLFormElement;
    online: string;
  } | null>(null);
  // Galat waktu dari pemeriksaan sebelum kirim (critique ulang F6).
  const [galatWaktu, setGalatWaktu] = useState<{
    tindakan?: string;
    online?: string;
  }>({});

  async function simpan(form: HTMLFormElement, g: { id: number }) {
    setKonfirmasiTutup(null);
    const f = new FormData(form);
    const waktuPerkembangan = String(f.get("occurred_at") ?? "");
    const online = String(f.get("online_at") ?? "");
    if (!waktuPerkembangan || (tutup && !online)) return;
    const hasil = await kirim(
      `/api/gamas/${g.id}/actions`,
      {
        notes: f.get("notes"),
        report: f.get("report") || undefined,
        occurred_at: keIso(waktuPerkembangan),
        close: tutup,
        ...(tutup && online ? { online_at: keIso(online) } : {}),
      },
      tutup
        ? "TT Gamas berhasil ditutup."
        : "Perkembangan Gamas berhasil disimpan.",
    );
    if (hasil) setTutup(false);
  }

  if (!data || data.gamas.id !== param) {
    // F21: TT Gamas gagal dimuat atau tidak ditemukan. Tampilkan pesan dari
    // server beserta jalan keluar, bukan hanya teks merah.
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
                <Button onClick={() => go("gamas")}>
                  Kembali ke daftar TT Gamas
                </Button>
              </div>
            }
          />
        </div>
      );
    return <p className="text-sm text-muted-foreground">Memuat TT Gamas…</p>;
  }
  const { gamas: g, sites } = data;
  // Server mengirim riwayat terbaru dulu; garis waktu ditampilkan dari yang pertama.
  const riwayat = [...data.actions].reverse();
  const pertama = riwayat[0];
  const terakhir = riwayat[riwayat.length - 1];

  return (
    <>
      <PageHeader
        title={
          <span className="flex flex-wrap items-center gap-3">
            <span className="text-[20px] tabular-nums">{g.number}</span>
            <StatusBadge status={g.status} />
          </span>
        }
        actions={
          <Button
            variant="outline"
            className="bg-white"
            onClick={() => void unduhPdf(g.id)}
          >
            <FileDown className="size-4" /> Unduh PDF
          </Button>
        }
      />

      {/* Ringkasan: pola sama dengan Detail NPR. */}
      <dl className="mb-5 grid grid-cols-2 gap-px overflow-hidden rounded-md border bg-border sm:grid-cols-3 xl:grid-cols-6">
        {[
          ["Lokasi Penanganan", g.location, `${sites.length} site terdampak`],
          ["Mulai", waktu(g.started_at), "WIB"],
          g.online_at
            ? [
                "Kembali Online",
                waktu(g.online_at),
                `Selesai dalam ${lama(g.started_at, g.online_at)}`,
              ]
            : ["Durasi", lama(g.started_at), "Masih berjalan"],
          [
            "Report Teknisi",
            g.report ? "Sudah Diterima" : "Menunggu Report",
            g.report ? "Lihat riwayat" : "Wajib sebelum ditutup",
          ],
          [
            "Tindakan Terakhir",
            terakhir ? waktu(terakhir.created_at) : "—",
            terakhir?.created_by ?? "",
          ],
          [
            "Dibuat oleh",
            pertama?.created_by ?? "—",
            pertama ? waktu(pertama.created_at) : "",
          ],
        ].map(([label, nilai, ket]) => (
          <div key={label} className="min-w-0 bg-card px-4 py-3">
            <dt className="text-xs font-medium text-muted-foreground">
              {label}
            </dt>
            <dd
              className={cn(
                "mt-1 break-words text-sm font-semibold leading-snug tabular-nums",
              )}
            >
              {nilai === "Menunggu Report" ? (
                <Penanda nada="amber">{nilai}</Penanda>
              ) : (
                nilai
              )}
            </dd>
            <dd className="mt-0.5 break-words text-xs text-muted-foreground">
              {ket}
            </dd>
          </div>
        ))}
      </dl>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="min-w-0 space-y-5">
          <Panel
            title="Riwayat Penanganan"
            desc="Urut dari yang pertama dicatat"
          >
            {/* Pola garis waktu sama dengan Riwayat Tindakan di Detail NPR. */}
            <ol className="relative space-y-5 before:absolute before:bottom-1 before:left-[7px] before:top-1 before:w-px before:bg-border">
              {riwayat.map((a, i) => (
                <li key={a.id} className="relative pl-7">
                  <span
                    className={cn(
                      "absolute left-0 top-1 size-[15px] rounded-full border-2 bg-white",
                      i === riwayat.length - 1
                        ? "border-navy"
                        : "border-slate-300",
                    )}
                  />
                  <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                    <span className="text-sm font-semibold">
                      {i === 0
                        ? labelJenis("Create Gamas")
                        : a.report
                          ? "Report Teknisi"
                          : "Perkembangan"}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {waktu(a.created_at)} oleh {a.created_by}
                    </span>
                  </div>
                  <p className="mt-1 whitespace-pre-line break-words text-sm leading-relaxed">
                    {a.notes}
                  </p>
                  {a.report && (
                    <p className="mt-1.5 rounded border bg-muted/40 px-3 py-2 text-sm">
                      <span className="text-xs font-medium text-muted-foreground">
                        Report Teknisi
                      </span>
                      <span className="mt-0.5 block whitespace-pre-line">
                        {a.report}
                      </span>
                    </p>
                  )}
                </li>
              ))}
            </ol>
          </Panel>
          {g.status !== "CLOSED" ? (
            <Panel title="Perbarui Penanganan">
              <form
                key={`${g.id}-${data.actions.length}`}
                className="space-y-4"
                onSubmit={(e) => {
                  e.preventDefault();
                  const form = e.currentTarget;
                  const f = new FormData(form);
                  const online = String(f.get("online_at") ?? "");
                  // Critique ulang F6: waktu diperiksa sebelum dikirim atau
                  // sebelum dialog Tutup dibuka. Riwayat Gamas: created_at =
                  // waktu perkembangan (occurred_at di server).
                  const salah = cekWaktuForm({
                    mulai: g.started_at,
                    terakhir: data.actions.reduce<string | undefined>(
                      (m, a) => (!m || a.created_at > m ? a.created_at : m),
                      undefined,
                    ),
                    tindakan: String(f.get("occurred_at") ?? ""),
                    online: tutup ? online : undefined,
                    namaTindakan: "Waktu perkembangan",
                  });
                  setGalatWaktu(salah);
                  if (salah.tindakan || salah.online) {
                    form
                      .querySelector<HTMLElement>(
                        `[aria-label="Jam ${salah.tindakan ? "waktu perkembangan" : "kembali online"}"]`,
                      )
                      ?.focus();
                    return;
                  }
                  if (!tutup) return void simpan(form, g);
                  if (online)
                    setKonfirmasiTutup({ form, online: keIso(online) });
                }}
              >
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 [&>*]:min-w-0">
                  <div>
                    <FieldLabel hint="WIB">Waktu Perkembangan</FieldLabel>
                    <WaktuInput
                      label="Waktu Perkembangan"
                      name="occurred_at"
                      defaultValue={jamForm}
                      required
                      galat={galatWaktu.tindakan}
                      onUbah={() =>
                        setGalatWaktu((w) => ({ ...w, tindakan: undefined }))
                      }
                    />
                  </div>
                  {tutup && (
                    <div>
                      <FieldLabel hint="WIB">Kembali Online</FieldLabel>
                      <WaktuInput
                        label="Kembali Online"
                        name="online_at"
                        defaultValue={jamForm}
                        required
                        galat={galatWaktu.online}
                        onUbah={() =>
                          setGalatWaktu((w) => ({ ...w, online: undefined }))
                        }
                      />
                    </div>
                  )}
                </div>
                <label className="block">
                  <FieldLabel>Catatan Perkembangan</FieldLabel>
                  <Textarea
                    name="notes"
                    rows={3}
                    required
                    maxLength={BATAS.catatan}
                  />
                </label>
                <label className="block">
                  {tutup ? (
                    <FieldLabel>
                      Report Teknisi (wajib untuk menutup)
                    </FieldLabel>
                  ) : (
                    <FieldLabel hint="Diisi saat menutup">
                      Report Teknisi
                    </FieldLabel>
                  )}
                  <Textarea
                    name="report"
                    rows={2}
                    required={tutup}
                    maxLength={BATAS.catatan}
                  />
                </label>
                <div className="flex flex-col gap-3 border-t pt-4 sm:flex-row sm:items-center sm:justify-between">
                  <label className="flex items-center gap-2.5 text-sm">
                    <Checkbox
                      checked={tutup}
                      onCheckedChange={(v) => {
                        setTutup(v === true);
                        setGalatWaktu((w) => ({ ...w, online: undefined }));
                      }}
                    />
                    Tutup TT Gamas
                    <span className="text-xs text-muted-foreground">
                      (report teknisi wajib ada)
                    </span>
                  </label>
                  <Button type="submit" disabled={sibuk}>
                    {sibuk
                      ? "Menyimpan…"
                      : tutup
                        ? "Tutup TT Gamas"
                        : "Simpan Perkembangan"}
                  </Button>
                </div>
              </form>
            </Panel>
          ) : (
            <p className="rounded-lg border bg-muted/40 px-4 py-3 text-sm text-muted-foreground">
              TT Gamas ini sudah ditutup. Riwayatnya tidak bisa diubah.
            </p>
          )}
        </div>
        <aside>
          <Panel
            title="Site Terdampak"
            // Critique ulang F17: pada Gamas yang sudah ditutup, NPR yang tampil
            // adalah NPR yang aktif sekarang, bukan NPR selama gangguan ini.
            desc={
              g.status === "CLOSED"
                ? "NPR aktif saat ini, bukan saat gangguan"
                : undefined
            }
            actions={
              <span className="text-xs font-semibold tabular-nums text-muted-foreground">
                {sites.length} site
              </span>
            }
            flush
          >
            <ul className="divide-y">
              {sites.map((r) => (
                <li key={r.id} className="px-4 py-2.5 text-sm sm:px-5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="font-medium tabular-nums">
                        {r.site_id}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {r.customer_name} · {r.location}
                      </div>
                    </div>
                    <span className="shrink-0 text-xs text-muted-foreground">
                      {r.jarkom}
                    </span>
                  </div>
                  {/* Status NPR site ini: tautan ke NPR aktif, atau keterangan kosong. */}
                  <div className="mt-1 text-xs" data-testid="npr-site">
                    {g.status === "CLOSED" && r.npr_aktif_id && (
                      <span className="text-muted-foreground">
                        NPR aktif saat ini:{" "}
                      </span>
                    )}
                    {r.npr_aktif_id ? (
                      <TautanDetail
                        page="npr-detail"
                        id={r.npr_aktif_id}
                        className="inline-flex items-center gap-1.5 font-semibold tabular-nums hover:underline focus-visible:underline"
                      >
                        {r.npr_aktif_number}
                        <span className="font-normal text-muted-foreground">
                          ({labelStatus(r.npr_aktif_status ?? "")})
                        </span>
                      </TautanDetail>
                    ) : (
                      <span className="text-muted-foreground">
                        {g.status === "CLOSED"
                          ? "Tanpa NPR aktif saat ini"
                          : "Tanpa NPR aktif"}
                      </span>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          </Panel>
        </aside>
      </div>
      <KonfirmasiTutup
        buka={!!konfirmasiTutup}
        judul={`Tutup ${g.number}?`}
        baris={
          konfirmasiTutup
            ? [
                [
                  "Mulai → Kembali Online",
                  `${waktu(g.started_at)} → ${waktu(konfirmasiTutup.online)}`,
                ],
                ["Durasi", lama(g.started_at, konfirmasiTutup.online)],
                ["Site terdampak", `${sites.length} site`],
              ]
            : []
        }
        sibuk={sibuk}
        onKembali={() => setKonfirmasiTutup(null)}
        onTutup={() => konfirmasiTutup && simpan(konfirmasiTutup.form, g)}
        labelTutup="Tutup TT Gamas"
      />
    </>
  );
}
