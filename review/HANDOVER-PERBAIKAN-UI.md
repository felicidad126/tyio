# Serah terima: perbaikan UI/UX hasil critique (5 Desember 2026)

Untuk sesi Claude Code berikutnya. Baca dulu `CLAUDE.md` dan `review/HANDOVER-SESI.md` (konteks
proyek NPR), lalu dokumen ini. Rencana lengkap ada di `review/RENCANA-PERBAIKAN-UI.md` (fase 1–8,
keputusan K-1 sampai K-6, daftar "Selalu dan jangan").

## 1. Posisi sekarang

- **Selesai:** langkah 1.1 sampai 3.5 dan 4.1 (3.4 di commit dengan pesan "Muat ulang otomatis ... (langkah 3.4)").
- **Berikutnya:** langkah 4.5, lalu fase 5 sampai 8 sampai 8.
- **Tidak ada pekerjaan setengah jalan.** Semua sudah di-commit dan di-push ke `Rev-NPR-Tyio`.

| Langkah | Isi | Commit | Uji browser | `test:api` |
|---|---|---|---|---|
| 1.1 | Close dan Eskalasi: field tak terpakai disembunyikan, Kembali Online kosong, tombol "Tutup NPR" | `7ddee7a` | 59 | 51 |
| 1.2 | Dialog konfirmasi Tutup NPR | `f402ee7` | 64 | 51 |
| 1.3 | Tutup TT Gamas: dialog yang sama, label Report wajib | `860aa4b` | 71 | 51 |
| 1.4 | Konfirmasi Nonaktifkan pengguna | `6425c2e` | 73 | 51 |
| 2.1 | Kotak cari site di NPR Baru | `da5ef72` | 79 | 51 |
| 2.2 | Peringatan site dengan NPR aktif | `fd5a938` | 83 | 52 |
| 3.1 | Filter daftar NPR di alamat | `47a07dc` | 87 | 52 |
| 3.2 | Filter di TT, Gamas, Customer, Remote, SLA, Pengguna | `d6d499c` | 99 | 52 |
| 3.3 | Nomor dokumen dan kartu HP menjadi tautan | `3bdb7d2` | 109 | 52 |
| 3.4 | Muat ulang otomatis 60 detik (Dashboard, NPR, TT, Gamas), "Diperbarui HH.MM" | `b20d5b5` | 114 | 52 |
| 3.5 | Galat di atas tombol simpan, draf form (sessionStorage), tautan Lewati ke konten | `8519bf7` | 117 | 52 |
| 4.1 | Gamas Baru: cari, saring Customer dan Jarkom, Pilih semua hasil, Kosongkan | `a988b54` | 120 | 52 |
| 4.2 | Detail Gamas: NPR aktif per site (tautan dan status, atau "Tanpa NPR aktif"); perbaikan jam bawaan form Gamas | `95864a3`, `c49f879`, `fcbf1c9` | 123 | 53 |
| 4.3 | Laporan SLA bulan berjalan: label "Sementara", capaian netral (abu), CSV "Sementara: ..." | `eb95625` | 127 | 53 |
| 4.4 | Trouble Ticket: "sejak ..." di bawah Menunggu Report (laptop dan kartu HP), warna umur | lihat `git log` | 129 | 53 |

Angka di `CLAUDE.md` dan `HANDOVER-SESI.md` ("51/51", "53/53") sudah usang. Perbarui di fase 8.

## 2. Aturan kerja yang berlaku

- Kerjakan dan push hanya ke **`Rev-NPR-Tyio`**. Jangan menyentuh `main` atau branch lain, jangan
  membuat pull request.
- Repo publik: jangan menulis password, cookie, nama asli, atau ID database asli.
- Bahasa Indonesia untuk balasan, label, komentar kode, dan pesan commit. Huruf awal besar saja,
  tanpa tanda pisah panjang di judul.
- Satu langkah, satu commit, satu push. Setelah push, tunggu job "Periksa NPR" hijau dan versi di
  `/api/health` berganti sebelum lanjut. Server hanya memasang commit yang lulus.
- Laporkan hasil apa adanya, termasuk yang gagal atau belum diuji.
- Jangan menyentuh container atau situs lain di server, jangan `docker compose down -v`.

## 3. Catatan cabang dan push (penting)

Sesi sebelumnya berjalan di branch lokal **`claude/lucid-euler-sll1pd`**, sedangkan aturan proyek
mengharuskan `Rev-NPR-Tyio`. Keduanya bertentangan, dan pengguna memilih `Rev-NPR-Tyio`. Cara push
yang dipakai:

```bash
git push origin HEAD:Rev-NPR-Tyio
```

- Cabang lokal itu sudah di-merge dengan `origin/Rev-NPR-Tyio`, jadi push berupa fast-forward.
  Selalu `git fetch origin Rev-NPR-Tyio` dan cek `git log HEAD..origin/Rev-NPR-Tyio` dulu, karena sesi
  lain (diagram, dokumen KP) juga push ke branch ini.
- Hook "Stop" terus meminta push ke `claude/lucid-euler-sll1pd` ("N unpushed commits"). Push ke
  branch itu **ditolak pemeriksa izin** dan pengguna belum mengizinkannya. Jawab singkat bahwa
  semua pekerjaan sudah ada di `Rev-NPR-Tyio`; jangan mencoba cara lain.
- Cek CI dan versi setelah push (tanpa `sleep` panjang, pakai loop):

```bash
S=$(git rev-parse --short HEAD)
for i in $(seq 1 55); do r=$(gh api "repos/felicidad126/tyio/actions/runs?branch=Rev-NPR-Tyio&per_page=1" \
  --jq '.workflow_runs[0]|[.head_sha[0:7],.status,.conclusion]|@tsv'); case "$r" in $S*completed*) break;; esac; sleep 10; done; echo "$r"
for i in $(seq 1 40); do v=$(curl -s https://kp.helonoia.com/api/health); case "$v" in *$S*) break;; esac; sleep 10; done; echo "$v"
```

`gh api` (REST) berfungsi; GraphQL dan `gh pr` ditolak. Alat MCP github gagal tersambung.

## 4. Cara menjalankan pemeriksaan

Dari `monitoring-vsat/` (pertama kali: `npm ci`):

```bash
npx tsc -b && npm run lint && npx prettier --check src server ../review/uji
npm run build && npm run build:server
```

Server uji dengan **database baru dan data demo** (wajib baru setiap kali; uji browser mengubah
data):

```bash
D=<folder-uji>; rm -rf $D; mkdir -p $D
export DB_PATH=$D/npr.sqlite NPR_ADMIN_USERNAME=uji-admin NPR_ADMIN_NAMA="Admin Uji" NPR_ADMIN_PASSWORD=<sandi-uji>
node dist/server/setup.js; node dist/server/demo.js
PORT=3100 HOST=127.0.0.1 node dist/server/main.js &
TEST_BASE_URL=http://127.0.0.1:3100 TEST_USERNAME=uji-admin TEST_PASSWORD=<sandi-uji> UJI_OUT=$D/hasil node ../review/uji/uji-browser.cjs
TEST_BASE_URL=http://127.0.0.1:3100 TEST_USERNAME=uji-admin TEST_PASSWORD=<sandi-uji> npm run test:api
```

Jalankan `uji-browser.cjs` dulu, baru `test:api`. Hentikan server (`pkill -f dist/server/main.js`)
sebelum membuat database baru. Sandi uji boleh dipilih sendiri (jangan di-commit).

Jebakan yang sudah ditemui:

- **Uji browser pada database bekas jalan gagal.** Uji versi HP menutup satu NPR dan satu Gamas,
  dan membuat akun `uji-nonaktif-*`. Jalankan kedua kali = data berubah = cek lama gagal. Selalu
  database baru.
- Tombol/panel filter daftar tersembunyi di balik tombol "Filter" (`getByRole("button", { name:
  /^Filter/ })`); setelah F5 panelnya tertutup, jadi periksa lewat chip ("Status: Closed").
- Input tanggal dan jam (`WaktuInput`) tidak punya atribut `type`. Pilih lewat
  `input[placeholder]` (indeks 0 dan 1 = waktu tindakan, 2 dan 3 = Kembali Online).
- Kartu HP sekarang `<a>`, bukan `<button>` (langkah 3.3). Pemilih lama `li button` sudah diganti
  `li a`; PDF TT/Gamas di kartu tetap `<button>`.
- Status NPR baru dari API adalah `OPEN`, bukan `PENDING`.

## 5. Peta perubahan (supaya tidak dicari ulang)

Komponen dan hook baru:

| Berkas | Isi |
|---|---|
| `src/components/npr.tsx` | `KonfirmasiTutup` (dialog tutup NPR/Gamas), `labelStatus()` |
| `src/components/cari-site.tsx` | `CariSite`: combobox cari site (Popover, panah/Enter/Esc) |
| `src/components/tabel.tsx` | `TautanDetail`, `ikutiTautan` (dipindah dari `App.tsx`), `useUrutAlamat`; `useUrut` menerima penyimpanan eksternal |
| `src/lib/alamat.ts` | `useFilterAlamat` (banyak nilai, dipakai daftar NPR), `useNilaiAlamat` (satu nilai, seperti `useState`), `useHalamanAlamat` |

Halaman yang berubah: `Npr.tsx` (form tindakan, `NprBaru`, `NprList`, detail), `Gamas.tsx`,
`Pengguna.tsx`, `Tiket.tsx`, `Master.tsx`, `Sla.tsx`, `Dashboard.tsx` (hanya tautan kartu/baris).

Server: satu-satunya perubahan di `worker/baca.ts` (`/api/master` memuat `npr_aktif_id`,
`npr_aktif_number`, `npr_aktif_status`; hanya baca, tanpa migrasi) dan satu cek di
`scripts/test-api.mjs`.

Uji: `review/uji/uji-browser.cjs` punya fungsi per langkah: `cekIsianClose`, `cekTutupGamas`,
`cekNonaktifkanPengguna`, `cekCariSite`, `cekPeringatanSiteAktif`, `cekFilterAlamat`,
`cekFilterHalamanLain`, `cekTautanBaris`. Urutannya di dalam skrip penting: versi HP (yang
benar-benar menutup NPR dan Gamas) dijalankan paling akhir.

Cara filter di alamat bekerja: nilai dibaca dari `window.location.search` setiap render dan ditulis
dengan `replaceState`, jadi Back dan F5 memulihkannya dan riwayat tidak bertambah. Nilai yang sama
dengan bawaan tidak ditulis. `go()` (pushState) ke halaman yang sama mengosongkan filter. `param` di
`AppCtx` dan `gantiParam` masih ada tetapi tidak dipakai lagi oleh halaman daftar.

## 6. Menyimpang dari rencana (sudah disetujui lewat laporan, pengguna tidak keberatan)

- **2.2:** rencana memakai `npr_terakhir_number` dan `npr_terakhir_status`. Diganti kolom khusus
  NPR aktif terbaru (`npr_aktif_*`), karena NPR terakhir bisa sudah Closed padahal ada NPR lain yang
  aktif, dan tautan butuh id NPR. Ini perubahan server kecil (baca saja).
- **1.3:** Kembali Online di Gamas tetap terisi jam sekarang (rencana tidak menyebut perubahan);
  di NPR sudah kosong dan wajib. Boleh ditanyakan ke pengguna bila ingin disamakan.
- **3.2:** TT dan Gamas tidak mengembalikan ke halaman 1 saat filter berubah (perilaku lama:
  halaman dibatasi ke halaman terakhir yang ada).

## 7. Belum diuji atau terbuka

- Teks "Ya (ada TT Maintenance)" di dialog Tutup NPR belum diuji (uji memakai NPR tanpa TT; hanya
  "Tidak" yang tampil). Logikanya `t?.instruction === "Maintenance"`.
- Cek 3.1 (Back/F5 dengan cari + status + urutan + halaman 2) hanya di laptop; HP memakai kartu
  dan skripnya memakai tabel. Cek 3.2 hanya menguji kotak cari, bukan dropdown atau urutan.
- Kartu Dashboard di HP (NPR Aktif dan Gamas) berubah menjadi tautan tanpa cek tersendiri.
- Daftar hasil `CariSite` lebih dari 50 belum diuji (data demo hanya 20 remote).
- Pembuatan NPR lewat form baru sampai tersimpan belum diuji ujung ke ujung.
- Tampilan di HP sungguhan belum dilihat; hanya emulasi Pixel 7.
- Belum ada tangkapan layar yang dibandingkan sebelum/sesudah (diminta di fase 6).

## 8. Langkah berikutnya

### 3.4 Muat ulang otomatis (SELESAI; `useMuat(path, api, versi, segarkan)` mengembalikan `diperbarui`, `PageHeader` punya prop `diperbarui`)

- `useMuat` (`src/useMuat.ts`) mendapat opsi `segarkan` (ms): muat ulang diam-diam, data lama tetap
  tampil, tanda memuat tidak muncul; juga saat tab kembali aktif (`visibilitychange`), berhenti
  selama tab tersembunyi.
- Dipakai di Dashboard, daftar NPR, TT, dan Gamas setiap 60 detik; kepala halaman menampilkan
  "Diperbarui 14.12".
- **Jangan dipakai di halaman detail.** Form tindakan di-`key` dengan jumlah tindakan, jadi muat
  ulang akan menghapus isian yang sedang diketik.
- Daftar NPR kini memuat dengan query dari alamat (langkah 3.1), jadi muat ulang otomatis memakai
  filter yang sedang aktif.
- Uji: jam Playwright dimajukan (`page.clock`); data baru muncul tanpa F5 dan teks "Diperbarui"
  berganti.

### 3.5 Galat di dekat tombol, draf form, tautan lewati (SELESAI)

Catatan hasil: `AppCtx.galatForm` + komponen `GalatForm` (components/npr.tsx), dipasang di NPR Baru dan
form tindakan NPR saja (form Gamas, Master, Pengguna belum). Draf di `src/lib/draf.ts`; form tindakan
hanya menyimpan jenis tindakan dan catatan. Draf bertahan di tab sampai berhasil disimpan, dibatalkan,
atau pengguna keluar. Uji yang membuka form yang sama harus `sessionStorage.clear()` dulu.

Teks rencana asli:

- `kirim()` mengembalikan pesan galat dan form menampilkannya di atas tombol simpan (pola halaman
  Login); toast tetap. Teks cadangan: "Gagal menyimpan. Periksa koneksi lalu coba lagi."
- Draf NPR Baru dan form tindakan di `sessionStorage` per NPR, dipulihkan setelah login ulang,
  dihapus setelah berhasil disimpan; lampiran tidak ikut.
- Tautan "Lewati ke konten" saat difokus, menuju `<main id="konten">`.
- Form yang terkait sekarang: `NprBaru` memakai `CariSite` (draf harus menyimpan id site), dan form
  tindakan punya dialog konfirmasi Close (isian tetap utuh saat "Kembali").

### Fase 4 sampai 8

Lihat `RENCANA-PERBAIKAN-UI.md`. Ringkasnya: 4 (Gamas Baru bisa dicari, status NPR per site di
detail Gamas, SLA bulan berjalan "Sementara", lama menunggu report di TT, status site di Remote
laptop), 5 (istilah dan teks), 6 (NPR Aktif di atas grafik, penanda status, ukuran huruf), 7
(ubah Remote dan Customer, daftar NPR terbuka dengan saringan Aktif, pintasan "/" dan "N"), 8
(pemeriksaan akhir, `/impeccable critique` ulang, perbarui dokumen serah terima).

Hal yang berubah sejak rencana ditulis dan perlu diperhatikan fase berikutnya:

- 4.2 dan 4.5 memakai pola tautan: gunakan `TautanDetail` dari `components/tabel.tsx`.
- 7.3 (`/npr` terbuka dengan saringan Aktif): daftar NPR sudah memakai `useFilterAlamat`; nilai
  bawaan status ada di sana, dan "semua status" harus ditulis eksplisit di alamat (`?status=semua`).
  Cek lama yang butuh halaman 2 (urut No. NPR) harus memakai `?status=semua`.
- 7.4 (pintasan keyboard): pastikan tidak bentrok dengan kotak cari `CariSite` (combobox) dan dialog.
- 5.2 dan 6.x menyentuh label "Jenis Gangguan"/"Status Remote" dan penanda status: beberapa uji
  baru mencari teks label (`Pending oleh`, `Status Remote`, `Report Teknisi`); sesuaikan bila diganti.

## 9. Gaya kerja pengguna

- Bahasa Indonesia, santai tetapi jelas. Pengguna menjawab singkat ("lanjut langkah X").
- Laporan setiap langkah: apa yang berubah, hasil pemeriksaan dengan angka, commit yang di-push,
  status CI dan versi server, hal yang belum diuji atau menyimpang dari rencana, lalu tanya
  lanjut ke langkah berikutnya.
- Perbarui tabel "Kemajuan" di `RENCANA-PERBAIKAN-UI.md` dalam commit yang sama dengan langkahnya.
