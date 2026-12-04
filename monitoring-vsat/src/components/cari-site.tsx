import { useId, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { Search, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import {
  Popover,
  PopoverAnchor,
  PopoverContent,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import type { Remote } from "@/lib/tipe";

const BATAS_HASIL = 50;

/**
 * Kotak cari site: menyaring semua remote berdasarkan Site ID, lokasi, kota,
 * dan nama customer. Bisa dipakai dengan keyboard (panah, Enter, Esc).
 * Fokus tetap di kotak ketik; daftar hasil hanya menampung pilihan.
 */
export function CariSite({
  remotes,
  namaCustomer,
  dipilih,
  onPilih,
  memuat,
}: {
  remotes: Remote[];
  /** Nama customer per id, supaya pencarian bisa memakai nama customer. */
  namaCustomer: (id: number) => string;
  dipilih: Remote | null;
  onPilih: (r: Remote | null) => void;
  memuat?: boolean;
}) {
  const id = useId();
  const [q, setQ] = useState("");
  const [buka, setBuka] = useState(false);
  const [aktif, setAktif] = useState(0);
  const pembungkus = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);

  const hasil = useMemo(() => {
    const kata = q.toLowerCase().split(/\s+/).filter(Boolean);
    const cocok = remotes.filter((r) => {
      const teks =
        `${r.site_id} ${r.location} ${r.city} ${namaCustomer(r.customer_id)}`.toLowerCase();
      return kata.every((k) => teks.includes(k));
    });
    return { daftar: cocok.slice(0, BATAS_HASIL), jumlah: cocok.length };
  }, [q, remotes, namaCustomer]);

  const terbuka = buka && !dipilih;
  const idOpsi = (i: number) => `${id}-opsi-${i}`;

  function pilih(r: Remote) {
    onPilih(r);
    setBuka(false);
    setQ("");
  }
  function kosongkan() {
    onPilih(null);
    setQ("");
    setBuka(true);
    input.current?.focus();
  }
  function tombol(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      if (!terbuka) return setBuka(true);
      const n = hasil.daftar.length;
      if (n) setAktif((a) => (a + (e.key === "ArrowDown" ? 1 : n - 1)) % n);
    } else if (e.key === "Enter" && terbuka) {
      // Enter memilih hasil aktif, bukan mengirim form.
      e.preventDefault();
      const r = hasil.daftar[aktif];
      if (r) pilih(r);
    } else if (e.key === "Escape" && terbuka) {
      e.preventDefault();
      e.stopPropagation();
      setBuka(false);
    }
  }

  return (
    <Popover open={terbuka} onOpenChange={setBuka}>
      <PopoverAnchor asChild>
        <div ref={pembungkus} className="relative">
          <Search
            aria-hidden
            className="pointer-events-none absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
          />
          <Input
            ref={input}
            role="combobox"
            aria-label="Site ID atau Lokasi"
            aria-expanded={terbuka}
            aria-controls={`${id}-daftar`}
            aria-autocomplete="list"
            aria-activedescendant={
              terbuka && hasil.daftar.length ? idOpsi(aktif) : undefined
            }
            autoComplete="off"
            className="pl-8 pr-8"
            placeholder={memuat ? "Memuat…" : "Ketik Site ID atau lokasi"}
            disabled={memuat}
            value={dipilih ? `${dipilih.site_id} · ${dipilih.location}` : q}
            onChange={(e) => {
              if (dipilih) onPilih(null);
              setQ(e.target.value);
              setAktif(0);
              setBuka(true);
            }}
            onFocus={() => setBuka(true)}
            onKeyDown={tombol}
          />
          {(dipilih || q) && (
            <button
              type="button"
              aria-label="Hapus pilihan site"
              className="absolute right-1.5 top-1/2 flex size-6 -translate-y-1/2 items-center justify-center rounded text-muted-foreground hover:bg-muted hover:text-foreground"
              onClick={kosongkan}
            >
              <X className="size-4" />
            </button>
          )}
        </div>
      </PopoverAnchor>
      <PopoverContent
        align="start"
        className="max-h-72 w-[--radix-popover-trigger-width] overflow-y-auto p-1"
        onOpenAutoFocus={(e) => e.preventDefault()}
        onCloseAutoFocus={(e) => e.preventDefault()}
        onInteractOutside={(e) => {
          if (pembungkus.current?.contains(e.target as Node))
            e.preventDefault();
        }}
      >
        {hasil.daftar.length ? (
          <>
            <ul id={`${id}-daftar`} role="listbox" aria-label="Hasil site">
              {hasil.daftar.map((r, i) => (
                <li
                  key={r.id}
                  id={idOpsi(i)}
                  role="option"
                  aria-selected={i === aktif}
                  className={cn(
                    "cursor-pointer rounded px-2 py-1.5 text-sm",
                    i === aktif && "bg-accent",
                  )}
                  onMouseEnter={() => setAktif(i)}
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => pilih(r)}
                >
                  <span className="font-medium tabular-nums">{r.site_id}</span>
                  <span className="text-muted-foreground"> · {r.location}</span>
                  <span className="block text-xs text-muted-foreground">
                    {namaCustomer(r.customer_id)} · {r.city} · {r.jarkom}
                  </span>
                </li>
              ))}
            </ul>
            {hasil.jumlah > BATAS_HASIL && (
              <p className="px-2 py-1.5 text-xs text-muted-foreground">
                {hasil.jumlah} hasil. Ketik lebih banyak untuk mempersempit.
              </p>
            )}
          </>
        ) : (
          <p
            id={`${id}-daftar`}
            role="status"
            className="px-2 py-3 text-sm text-muted-foreground"
          >
            Tidak ada site yang cocok.
          </p>
        )}
      </PopoverContent>
    </Popover>
  );
}
