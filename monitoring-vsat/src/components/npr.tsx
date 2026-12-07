// Komponen kecil yang dipakai di semua halaman, supaya tampilannya seragam.
import type { ReactNode } from "react";
import { ArrowRight, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { KONDISI_REMOTE, keIso, labelJenis } from "@/lib/tipe";
import { SelectGroup, SelectItem, SelectLabel } from "@/components/ui/select";
import { useApp } from "@/lib/app";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export function waktu(iso?: string | null) {
  if (!iso) return "—";
  return new Date(iso).toLocaleString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Asia/Jakarta",
  });
}

/** Lama gangguan: "48 menit", "5 jam", "1 hari 2 jam". Di bawah 1 jam ditulis
 *  dalam menit supaya gangguan singkat tidak tampil "0 jam". */
/**
 * Pemeriksaan waktu di form tindakan NPR dan perkembangan Gamas sebelum dikirim
 * (critique ulang F6). Aturannya sama dengan server (`worker/domain.ts`):
 * waktu tindakan tidak di masa depan dan tidak mendahului awal gangguan atau
 * tindakan terakhir; Kembali Online di antara awal gangguan dan waktu tindakan.
 * Isian kosong tidak diperiksa di sini (ditangani validasi wajib-isi).
 */
export function cekWaktuForm({
  mulai,
  terakhir,
  tindakan,
  online,
  namaTindakan,
}: {
  /** Awal gangguan (ISO). */
  mulai: string;
  /** Waktu tindakan terakhir di riwayat (ISO), bila ada. */
  terakhir?: string;
  /** Isian waktu tindakan "YYYY-MM-DDTHH:MM" (WIB). */
  tindakan: string;
  /** Isian Kembali Online (WIB), hanya saat menutup. */
  online?: string;
  /** Nama isian waktu tindakan untuk pesan, mis. "Waktu tindakan". */
  namaTindakan: string;
}): { tindakan?: string; online?: string } {
  const hasil: { tindakan?: string; online?: string } = {};
  if (!tindakan) return hasil;
  const t = Date.parse(keIso(tindakan));
  const awal = Date.parse(mulai);
  const batas =
    terakhir && Date.parse(terakhir) > awal ? Date.parse(terakhir) : awal;
  if (t > Date.now() + 60_000)
    hasil.tindakan = `${namaTindakan} tidak boleh di masa depan.`;
  else if (t < batas)
    hasil.tindakan = `${namaTindakan} tidak boleh sebelum ${
      batas === awal ? "awal gangguan" : "riwayat terakhir"
    } (${waktu(new Date(batas).toISOString())}).`;
  if (online) {
    const o = Date.parse(keIso(online));
    if (o < awal || o > t)
      hasil.online = `Kembali Online harus di antara awal gangguan (${waktu(mulai)}) dan ${namaTindakan.toLowerCase()} (${waktu(keIso(tindakan))}).`;
  }
  return hasil;
}

export function lama(iso: string, sampai?: string | null) {
  const menit = Math.max(
    0,
    Math.floor(
      ((sampai ? Date.parse(sampai) : Date.now()) - Date.parse(iso)) / 60_000,
    ),
  );
  // Spasi tak terpisah (\u00a0) antara angka dan satuan, supaya "22 jam"
  // tidak terpecah di akhir baris dan menyisakan "jam" sendirian.
  if (menit < 60) return `${menit}\u00a0menit`;
  const jam = Math.floor(menit / 60);
  const hari = Math.floor(jam / 24);
  if (!hari) return `${jam}\u00a0jam`;
  return jam % 24
    ? `${hari}\u00a0hari ${jam % 24}\u00a0jam`
    : `${hari}\u00a0hari`;
}

/**
 * Warna durasi gangguan yang masih berjalan, sama di semua daftar:
 * merah lebih dari 48 jam, oranye 24–48 jam.
 */
export function warnaDurasi(mulai: string) {
  const jam = (Date.now() - Date.parse(mulai)) / 3_600_000;
  return jam > 48 ? "text-rose-700" : jam >= 24 ? "text-amber-700" : "";
}

// Status ditulis sebagai teks berwarna dengan penanda kotak kecil.
// Sengaja tanpa pil, latar, atau bingkai supaya tabel tetap tenang.
// Open berupa kotak berongga (garis tepi navy), Eskalasi dan Ditangani kotak
// berisi ungu: bentuk membedakan keduanya, bukan hanya rona.
const gayaStatus: Record<
  string,
  { label: string; teks: string; tanda: string }
> = {
  OPEN: {
    label: "Open",
    teks: "text-navy",
    tanda: "border-2 border-navy bg-white",
  },
  PENDING: { label: "Pending", teks: "text-amber-800", tanda: "bg-amber-500" },
  ESKALASI: {
    label: "Eskalasi",
    teks: "text-violet-800",
    tanda: "bg-violet-600",
  },
  "IN PROGRESS": {
    label: "Ditangani",
    teks: "text-violet-800",
    tanda: "bg-violet-600",
  },
  CLOSED: { label: "Closed", teks: "text-slate-500", tanda: "bg-slate-400" },
};

/** Teks status seperti yang tampil di layar ("ESKALASI" → "Eskalasi"). */
export function labelStatus(status: string) {
  return gayaStatus[status]?.label ?? status;
}

export function StatusBadge({ status }: { status: string }) {
  const g = gayaStatus[status] ?? gayaStatus.OPEN;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-2 whitespace-nowrap text-[14px] font-semibold",
        g.teks,
      )}
    >
      <span
        data-testid="tanda-status"
        className={cn("size-2 shrink-0", g.tanda)}
      />
      {g.label}
    </span>
  );
}

const NADA_PENANDA = {
  amber: { teks: "text-amber-700", tanda: "bg-amber-500" },
  rose: { teks: "text-rose-700", tanda: "bg-rose-600" },
  emerald: { teks: "text-emerald-700", tanda: "bg-emerald-600" },
  abu: { teks: "text-muted-foreground", tanda: "bg-slate-400" },
};

type NadaPenanda = keyof typeof NADA_PENANDA;

/**
 * Satu aturan warna capaian SLA untuk Laporan SLA, Customer, dan Remote.
 * Bulan berjalan belum final: di bawah target "berisiko" (kuning), tercapai
 * netral (abu). Bulan yang sudah lewat: di bawah target merah, tercapai hijau.
 */
export function nadaSla(capai: boolean, sementara: boolean): NadaPenanda {
  if (sementara) return capai ? "abu" : "amber";
  return capai ? "emerald" : "rose";
}

/** Kelas warna teks untuk satu nada, mis. angka persen SLA di tabel. */
export const teksNada = (nada: NadaPenanda) => NADA_PENANDA[nada].teks;

/** Penanda status: kotak kecil + teks, sama dengan StatusBadge. Dipakai untuk
 *  "Menunggu Report", capaian SLA, dan keadaan lain yang perlu ditandai. */
export function Penanda({
  nada,
  children,
  className,
}: {
  nada: NadaPenanda;
  children: ReactNode;
  className?: string;
}) {
  const g = NADA_PENANDA[nada];
  return (
    <span
      data-testid="penanda"
      className={cn(
        "inline-flex items-center gap-2 font-semibold",
        g.teks,
        className,
      )}
    >
      <span className={cn("size-2 shrink-0", g.tanda)} />
      {children}
    </span>
  );
}

/** Kotak ringkasan satu strip bersekat (Dashboard dan Laporan SLA). Angka
 *  utama selalu sama besar; diberi warna hanya jika perlu perhatian. Kotak
 *  yang punya onClick menjadi tombol. */
export function Ringkasan({
  items,
  titik = "xl",
}: {
  items: {
    label: string;
    value: ReactNode;
    hint: ReactNode;
    warna?: string;
    onClick?: () => void;
  }[];
  /** Lebar layar tempat semua kotak sebaris. Di bawahnya 2 kolom. */
  titik?: "md" | "xl";
}) {
  const kolom = titik === "md" ? "md:grid-cols-5" : "xl:grid-cols-4";
  // Kotak terakhir selebar 2 kolom hanya di tampilan 2 kolom (jumlah ganjil).
  const akhir =
    titik === "md"
      ? "max-md:last:odd:col-span-2"
      : "max-xl:last:odd:col-span-2";
  return (
    <div
      className={cn(
        "grid grid-cols-2 gap-px overflow-hidden rounded-md border bg-border",
        kolom,
      )}
    >
      {items.map((it) => {
        const isi = (
          <>
            <span className="block text-[13px] font-medium text-muted-foreground">
              {it.label}
            </span>
            <span
              data-testid="angka-utama"
              className={cn(
                "mt-1.5 block break-words text-[24px] font-bold leading-tight tabular-nums",
                it.warna,
              )}
            >
              {it.value}
            </span>
            <span className="mt-2 flex w-full items-center justify-between gap-2 break-words text-xs text-muted-foreground">
              {it.hint}
              {/* Panah selalu tampak samar supaya kotak terlihat bisa
                  diklik; lebih jelas saat disorot atau difokus. */}
              {it.onClick && (
                <ArrowRight className="size-3.5 shrink-0 opacity-50 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100" />
              )}
            </span>
          </>
        );
        const kelas = cn("min-w-0 bg-card px-5 py-4 text-left", akhir);
        return it.onClick ? (
          <button
            key={it.label}
            onClick={it.onClick}
            className={cn(
              kelas,
              "group flex flex-col items-start transition-colors hover:bg-muted/40 focus-visible:bg-muted/60 focus-visible:outline-none",
            )}
          >
            {isi}
          </button>
        ) : (
          <div key={it.label} className={kelas}>
            {isi}
          </div>
        );
      })}
    </div>
  );
}

export function Pill({
  children,
  tone = "slate",
}: {
  children: ReactNode;
  tone?: "slate" | "navy" | "amber" | "emerald" | "rose";
}) {
  const cls = {
    slate: "bg-slate-100 text-slate-700",
    navy: "bg-navy text-white",
    amber: "bg-amber-100 text-amber-900",
    emerald: "bg-emerald-100 text-emerald-900",
    rose: "bg-rose-100 text-rose-900",
  }[tone];
  return (
    <span
      className={cn(
        "inline-flex items-center whitespace-nowrap rounded-[3px] px-1.5 py-px text-[12px] font-semibold tracking-wide",
        cls,
      )}
    >
      {children}
    </span>
  );
}

// Galat simpan di atas tombol simpan form (toast tetap ada, tetapi hilang sendiri).
export function GalatForm() {
  const { galatForm } = useApp();
  if (!galatForm) return null;
  return (
    <p
      role="alert"
      data-testid="galat-form"
      className="rounded-md border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-800"
    >
      {galatForm}
    </p>
  );
}

export function PageHeader({
  title,
  desc,
  actions,
  back,
  diperbarui,
  gagal,
  onMuatUlang,
}: {
  title: ReactNode;
  desc?: ReactNode;
  actions?: ReactNode;
  back?: ReactNode;
  // Waktu data terakhir diterima (ms); 0 atau kosong = tidak ditampilkan.
  diperbarui?: number;
  // Muat ulang otomatis terakhir gagal (useMuat): data yang tampil sudah lama.
  gagal?: boolean;
  onMuatUlang?: () => void;
}) {
  const jam = (ms: number) =>
    new Date(ms).toLocaleTimeString("id-ID", {
      timeZone: "Asia/Jakarta",
      hour: "2-digit",
      minute: "2-digit",
    });
  return (
    <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        {back}
        <h1 className="text-[22px] font-bold leading-tight tracking-[-0.01em] text-foreground">
          {title}
        </h1>
        {desc && <p className="mt-1 text-sm text-muted-foreground">{desc}</p>}
        {!!diperbarui && gagal ? (
          // Critique ulang F3: data tidak diam-diam basi saat koneksi putus.
          <p
            role="status"
            className="mt-0.5 flex flex-wrap items-baseline gap-x-2 text-xs font-medium text-amber-700"
            data-testid="gagal-perbarui"
          >
            Gagal memperbarui sejak {jam(diperbarui)}.
            {onMuatUlang && (
              <button
                type="button"
                onClick={onMuatUlang}
                className="font-semibold underline underline-offset-2 hover:no-underline"
              >
                Muat ulang
              </button>
            )}
          </p>
        ) : (
          !!diperbarui && (
            <p
              className="mt-0.5 text-xs text-muted-foreground"
              data-testid="diperbarui"
            >
              Diperbarui {jam(diperbarui)}
            </p>
          )
        )}
      </div>
      {actions && (
        <div className="flex flex-wrap items-center gap-2">{actions}</div>
      )}
    </div>
  );
}

export function EmptyState({
  icon: Icon,
  title,
  desc,
  action,
  compact,
}: {
  icon: LucideIcon;
  title: string;
  desc?: string;
  action?: ReactNode;
  compact?: boolean;
}) {
  return (
    <div
      className={cn(
        "flex flex-col items-center px-6 text-center",
        compact ? "py-8" : "py-14",
      )}
    >
      <Icon
        className="mb-3 size-6 text-muted-foreground/70"
        strokeWidth={1.6}
      />
      <p className="font-semibold text-foreground">{title}</p>
      {desc && (
        <p className="mt-1 max-w-sm text-sm text-muted-foreground">{desc}</p>
      )}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

// Panel putih berbingkai tipis dengan judul opsional.
export function Panel({
  title,
  desc,
  actions,
  children,
  className,
  flush,
}: {
  title?: ReactNode;
  desc?: ReactNode;
  actions?: ReactNode;
  children: ReactNode;
  className?: string;
  flush?: boolean;
}) {
  return (
    <section
      className={cn(
        "flex min-w-0 flex-col rounded-md border bg-card",
        className,
      )}
    >
      {(title || actions) && (
        <header className="flex min-h-[52px] flex-wrap items-center justify-between gap-x-3 gap-y-1 border-b px-4 py-2.5 sm:px-5">
          <div className="flex min-w-0 flex-wrap items-baseline gap-x-2">
            <h2 className="text-[14px] font-semibold">{title}</h2>
            {desc && (
              <span className="text-xs text-muted-foreground">{desc}</span>
            )}
          </div>
          {actions}
        </header>
      )}
      <div className={cn("flex-1", flush ? "" : "p-4 sm:p-5")}>{children}</div>
    </section>
  );
}

export function InfoList({ items }: { items: [string, ReactNode][] }) {
  return (
    <dl className="divide-y text-sm">
      {items.map(([k, v]) => (
        <div
          key={k}
          className="grid grid-cols-[120px_1fr] gap-3 py-2.5 first:pt-0 last:pb-0"
        >
          <dt className="text-muted-foreground">{k}</dt>
          <dd className="min-w-0 break-words font-medium">{v}</dd>
        </div>
      ))}
    </dl>
  );
}

/**
 * Nomor telepon yang bisa diketuk (di HP langsung membuka panggilan).
 * Klik tidak diteruskan ke baris tabel atau kartu yang juga bisa diklik.
 */
export function Telepon({ nomor }: { nomor: string }) {
  const angka = nomor.replace(/[^\d+]/g, "");
  if (!angka) return <>{nomor}</>;
  return (
    <a
      href={`tel:${angka}`}
      onClick={(e) => e.stopPropagation()}
      className="tabular-nums text-navy underline-offset-2 hover:underline"
    >
      {nomor}
    </a>
  );
}

export function FieldLabel({
  children,
  hint,
  opsional,
}: {
  children: ReactNode;
  hint?: string;
  /** Isian boleh kosong. Hampir semua isian wajib, jadi yang ditandai yang opsional. */
  opsional?: boolean;
}) {
  return (
    <span className="mb-1.5 flex items-baseline justify-between gap-2 text-sm font-medium">
      {opsional ? (
        <span>
          {children}{" "}
          <span className="font-normal text-muted-foreground">(opsional)</span>
        </span>
      ) : (
        children
      )}
      {hint && (
        <span className="text-xs font-normal text-muted-foreground">
          {hint}
        </span>
      )}
    </span>
  );
}

/**
 * Dialog konfirmasi menutup NPR atau TT Gamas. "Kembali" menutup dialog tanpa
 * mengirim apa pun, jadi isian form tetap utuh.
 */
/** Isi dropdown Kondisi Remote: grup Gangguan dan Pekerjaan. */
export function IsiKondisiRemote() {
  return (
    <>
      {KONDISI_REMOTE.map((g) => (
        <SelectGroup key={g.judul}>
          <SelectLabel>{g.judul}</SelectLabel>
          {g.isi.map((j) => (
            <SelectItem key={j} value={j}>
              {labelJenis(j)}
            </SelectItem>
          ))}
        </SelectGroup>
      ))}
    </>
  );
}

export function KonfirmasiTutup({
  buka,
  judul,
  baris,
  sibuk,
  onKembali,
  onTutup,
  labelTutup,
}: {
  buka: boolean;
  judul: string;
  baris: [string, ReactNode][];
  sibuk: boolean;
  onKembali: () => void;
  onTutup: () => void;
  labelTutup: string;
}) {
  return (
    <Dialog open={buka} onOpenChange={(o) => !o && onKembali()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{judul}</DialogTitle>
          <DialogDescription>
            Yang sudah ditutup tidak bisa diubah lagi.
          </DialogDescription>
        </DialogHeader>
        <dl
          className="space-y-2 rounded-md border bg-muted/40 px-3 py-2 text-sm"
          aria-label="Ringkasan penutupan"
        >
          {baris.map(([label, nilai]) => (
            <div key={label}>
              <dt className="text-xs text-muted-foreground">{label}</dt>
              <dd className="font-semibold tabular-nums">{nilai}</dd>
            </div>
          ))}
        </dl>
        <DialogFooter className="gap-2">
          <Button variant="outline" onClick={onKembali}>
            Kembali
          </Button>
          <Button disabled={sibuk} onClick={onTutup}>
            {labelTutup}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
