# Serah terima: perbaikan UI/UX hasil critique (diperbarui 7 Desember 2026: fase 1–8 selesai, 10 temuan critique ulang diperbaiki)

Untuk sesi Claude Code berikutnya. Baca dulu `CLAUDE.md` dan `review/HANDOVER-SESI.md` (konteks
proyek NPR), lalu dokumen ini. Rencana lengkap ada di `review/RENCANA-PERBAIKAN-UI.md` (fase 1–8,
keputusan K-1 sampai K-6, daftar "Selalu dan jangan").

## 1. Posisi sekarang

- **Selesai:** semua langkah 1.1 sampai 7.4, fase 8 (pemeriksaan akhir), lalu dari critique ulang
  F1 (pilihan pengguna setelah fase 8), lalu F14 dan F26, F6 dan F7, F3 dan F4, F5 dan F10 dan F11
  (permintaan pengguna berikutnya, satu commit per kelompok). Lalu, sesuai P-3 (pilihan pengguna
  "c"), **semua baris "perbaikan" di kandidat lanjutan**: perbaikan sedang F16, F17, F41 di sesi
  utama dan perbaikan kecil F21, F29, F22, F44, F12, F27, F36, F37 oleh empat sub-agent paralel
  (bagian 3). Lalu (10 Desember 2026, permintaan pengguna) F28, F34, F35, dan S1 dari review
  27 November. **24 dari 44 temuan critique ulang sudah diperbaiki**; sisanya fitur baru (P-3),
  perlu keputusan pengguna, atau perbaikan kecil yang belum diminta (bagian 8).
- **Commit kode terakhir:** `05e5c15` (F28, F34, F35, S1; 10 Desember 2026). Sebelumnya
  `03c7f88` (placeholder pendek Customer di HP; CI `223054e` gagal karena kurang 1 px di 360 px), `223054e` (placeholder 360 px), `1aab63c` (F36,
  F37), `144ad43` (F12, F27), `e3cc88a` (F22, F44), `c2fe35a` (F21, F29), `e415d8b` dan `dfcf537`
  (F16, F17, F41), `a5c338e` (F5, F10, F11). Status CI dan versi server: lihat `HANDOVER-SESI.md`
  bagian 0. Antara `03c7f88` dan `05e5c15` hanya dokumen yang berubah: `9522adc` (dokumen
  aplikasi untuk pengiriman) dan dokumen di `review/`.
- **Critique ulang (fase 8, 7 Desember 2026): 28/40 (Good, batas bawah)**, dari 25/40 pada 4 Desember.
  Ringkasan dan kandidat pekerjaan berikutnya di bagian 8, tabel 44 temuan di bagian 11. Laporan
  aslinya di `.impeccable/critique/` (lokal, diabaikan git; hilang bersama container), jadi
  bagian 8 dan 11 adalah catatan resminya.
- **Arah (keputusan P-3, 7 Desember 2026): tidak menambah fitur baru, hanya perbaikan. Setelah
  selesai, source code dikirim ke user.** Perbaikan sudah selesai dan source code sudah dikirim
  (P-4, bagian 8). Tidak ada pekerjaan yang dijadwalkan; tanyakan pengguna.
- **Tidak ada pekerjaan setengah jalan.** Semua sudah di-commit dan di-push ke `Rev-NPR-Tyio`.
- Cabang lokal sesi bernama `Rev-NPR-Tyio` (dibuat dari `origin/Rev-NPR-Tyio`), jadi
  `git push origin HEAD:Rev-NPR-Tyio` tetap cara push yang dipakai.

**Langkah pertama sesi baru:**

1. `git fetch origin Rev-NPR-Tyio && git checkout -B Rev-NPR-Tyio origin/Rev-NPR-Tyio` (bagian 3).
2. `curl -s https://kp.helonoia.com/api/health` (saat serah terima `071b34a`; lihat `HANDOVER-SESI.md`
   bagian 0 tentang versi).
3. Cek CI terakhir dengan `gh api` (bagian 3).
4. Di `monitoring-vsat/`: `ls node_modules >/dev/null || npm ci`.
5. Tanyakan pengguna apa yang ingin dikerjakan.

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
| 4.4 | Trouble Ticket: "sejak ..." di bawah Menunggu Report (laptop dan kartu HP), warna umur | `80315ad` | 129 | 53 |
| 4.5 | Remote di bawah 1660 px: kolom ringkas Status, kotak "NPR aktif" bertaut ke NPR itu | `77f6617` | 132 | 53 |
| 5.1 | Label tampilan: "NPR Dibuat", "Gamas Dibuat", "Lainnya" (nilai tersimpan tetap) | `29b1d36` | 135 | 53 |
| 5.2 | Satu label "Kondisi Remote", pilihan dikelompokkan Gangguan dan Pekerjaan, hint Jarkom | `9bb5c7a` | 137 | 53 |
| 5.3 | "Site Terdampak", contoh Site ID mengikuti customer, contoh customer netral | `12d7173` | 140 | 53 |
| 6.1 | Dashboard: NPR Aktif di atas grafik (K-2) | `f79045b` | 141 | 53 |
| 6.2 | `Penanda` (kotak + teks) dan `Ringkasan` bersama Dashboard dan SLA (angka 24 px) | `5ab2693` | 143 | 53 |
| 6.3 | Open kotak berongga navy, Eskalasi/Ditangani kotak berisi ungu | `d8778c7` | 144 | 53 |
| 6.4 | Huruf 14/13/12 px (`text-xs` di tema = 13 px), lebar kolom disesuaikan | `97eb3de` | 146 | 53 |
| 7.1 | Server: `POST /api/remotes/:id` dan `POST /api/customers/:id` (isian terkunci diabaikan) | `bea46b8` | 146 | 60 |
| 7.2 | Tombol pensil "Ubah" dan dialog Ubah Remote/Customer (form sama dengan Tambah) | `9c0c3fb` | 151 | 60 |
| 7.3 | `/npr` terbuka dengan saringan Aktif, "semua status" di alamat (`?status=semua`) | `a7616e9` | 155 | 60 |
| 7.4 | Pintasan "/" (cari) dan "N" (NPR Baru), daftar pintasan di menu akun | `a617a82` | 159 | 60 |
| F1 (critique ulang) | Empty state daftar NPR: "Ada N NPR berstatus lain yang cocok" + "Cari di semua status"; "Hapus Semua Filter" tidak menghapus kata kunci | `f82c88d` | 161 | 60 |
| F14, F26 (critique ulang) | Satu aturan warna SLA (`nadaSla`): bulan berjalan di bawah target kuning, tercapai abu; bulan lewat merah/hijau. Berlaku di Laporan SLA, Customer, kolom SLA Remote. "NPR aktif" di Remote memakai `Penanda` bertaut (tabel dan kartu HP) | `795c605` | 164 | 60 |
| F6, F7 (critique ulang) | Waktu diperiksa di browser sebelum kirim atau sebelum dialog Tutup (`cekWaktuForm`, aturan sama dengan server) di form tindakan NPR dan perkembangan Gamas; pesan di bawah isian waktu (`WaktuInput` prop `galat`). Pesan wajib-isi Indonesia di bawah isian untuk semua form (`lib/validasi.ts`, `data-galat`), bubble browser dibatalkan | `f05db06` | 168 | 60 |
| F3, F4 (critique ulang) | `useMuat` mengembalikan `gagal` dan `muatUlang`; `PageHeader` menampilkan "Gagal memperbarui sejak HH.MM" + Muat ulang (Dashboard, NPR, TT, Gamas). Detail NPR memeriksa riwayat di latar tiap 60 detik dan saat tab aktif lagi; banner "Ada N tindakan baru" + Tampilkan (catatan yang diketik tetap) | `bebda6a` | 170 | 60 |
| F5, F10, F11 (critique ulang) | Judul tab dan breadcrumb detail NPR/Gamas memakai nomornya (`setNamaDetail`). Server: `tindakan_terakhir_at`/`_oleh` dan `urut=tindakan` di daftar NPR; kolom Tindakan Terakhir menulis "3 jam lalu · nama" dan bisa diurutkan. Daftar NPR Aktif bawaan berurut Mulai ↑ seperti Dashboard | `a5c338e` | 173 | 61 |
| F16, F17, F41 (critique ulang) | NPR Baru untuk site dengan NPR aktif: tombol utama "Buka NPR/…" (paling kanan), simpan menjadi "Tetap buat NPR baru". Detail Gamas Closed: "NPR aktif saat ini, bukan saat gangguan". `/tt` terbuka dengan saringan Status NPR: Aktif (`?status=semua` di alamat); kata kunci yang hanya cocok di luar saringan memberi "Cari di semua status" | `dfcf537`, `e415d8b` | 176 | 61 |
| F21, F29 (agen A) | Detail NPR/Gamas yang tidak ada atau gagal dimuat: `EmptyState` dengan "Coba lagi" dan "Kembali ke daftar …". Durasi di ringkasan detail NPR aktif memakai `warnaDurasi` | `c2fe35a` | 179 | 61 |
| F22, F44 (agen C) | Label Report Teknisi Gamas "Diisi saat menutup" (tanpa "(opsional)"). Catatan Cara hitung SLA `max-w-[40em]` (≈80 karakter; `80ch` di huruf ini ≈115) | `e3cc88a` | 183 | 61 |
| F12, F27 (agen B) | Dashboard: panel Gangguan Massal Aktif naik tepat di bawah kotak angka bila ada Gamas aktif (Pihak yang Ditunggu lalu selebar penuh di 1366); panah kotak angka selalu tampak samar | `144ad43` | 187 | 61 |
| F36, F37 (agen D) | HP: `Toolbar` prop `placeholderPendek` (< 640 px; `aria-label` tetap lengkap), pola "Cari NPR, Site", muat di 360 px. Kartu Customer HP: tombol Ubah 44 px dengan garis pemisah | `1aab63c`, `223054e`, `03c7f88` | 205 | 61 |
| F28, F34, F35, S1 (10 Desember) | Kartu Dashboard "TT Menunggu Report" membuka `/tt?report=menunggu` (`NAMA_PARAM.tt`). Dialog Tambah/Ubah Remote dan TT Gamas Baru memakai `DIALOG_PANJANG` (`components/ui/dialog.tsx`): hanya isian yang digulir, tombol selalu terlihat, tinggi `92dvh`; daftar site Gamas tanpa gulir sendiri di bawah 640 px. NPR yang dibuka dari daftar TT memakai `/npr/<id>?asal=tt` (`Lokasi.asal`, `go(page, id, asal)`, `TautanDetail` prop `asal`): menu sidebar dan breadcrumb tetap Trouble Ticket | `05e5c15` | 216 | 61 |

Angka di `CLAUDE.md` dan `HANDOVER-SESI.md` sudah diperbarui (216/216 dan 61/61).

## 2. Aturan kerja yang berlaku

- Kerjakan dan push ke **`Rev-NPR-Tyio`**. `main` hanya disamakan lewat merge bila pengguna
  memintanya (P-5, `HANDOVER-SESI.md`). Jangan menyentuh branch lain, jangan membuat pull request.
- Repo publik: jangan menulis password, cookie, nama asli, atau ID database asli.
- Bahasa Indonesia untuk balasan, label, komentar kode, dan pesan commit. Huruf awal besar saja,
  tanpa tanda pisah panjang di judul.
- Satu langkah, satu commit, satu push. Setelah push, tunggu job "Periksa NPR" hijau dan versi di
  `/api/health` berganti sebelum lanjut. Server hanya memasang commit yang lulus.
- Laporkan hasil apa adanya, termasuk yang gagal atau belum diuji.
- Jangan menyentuh container atau situs lain di server, jangan `docker compose down -v`.

## 3. Catatan cabang dan push (penting)

Sesi bisa dimulai di branch lokal bawaan sesi (mis. `claude/lucid-euler-sll1pd`,
`claude/elegant-pascal-zo4pzm`, atau `claude/inspiring-cray-y76v8r`), dan instruksi sesi bisa
menyuruh push ke branch itu, sedangkan aturan proyek mengharuskan `Rev-NPR-Tyio`. Keduanya
bertentangan; pengguna memilih `Rev-NPR-Tyio` (konfirmasi eksplisit 5 Desember 2026: "kerja dari
Rev-NPR-Tyio dan push ke sana"). Sesi 5–7 Desember bekerja dan push ke `Rev-NPR-Tyio`, dan
push-nya diterima. Mulai dengan
`git fetch origin Rev-NPR-Tyio && git checkout -B Rev-NPR-Tyio origin/Rev-NPR-Tyio`. Cara push:

```bash
git push origin HEAD:Rev-NPR-Tyio
```

- Push berupa fast-forward bila lokal sama dengan origin. Selalu `git fetch origin Rev-NPR-Tyio` dan cek `git log HEAD..origin/Rev-NPR-Tyio` dulu, karena sesi
  lain (diagram, dokumen KP) juga push ke branch ini.
- Hook "Stop" bisa meminta push ke branch bawaan sesi ("N unpushed commits"). Push ke branch itu
  **ditolak pemeriksa izin** dan pengguna belum mengizinkannya. Jawab singkat bahwa semua
  pekerjaan sudah ada di `Rev-NPR-Tyio`; jangan mencoba cara lain.
- Hook "Stop" juga bisa meminta commit bila ada perubahan yang belum di-commit ("There are
  uncommitted changes"). Commit dan push ke `Rev-NPR-Tyio` bila isinya sudah konsisten (pernah
  dipakai untuk memecah fase 8 menjadi dua commit dokumen).
- Tunggu CI dengan `timeout 118 bash -c "while :; do ...; done"` (perintah yang lebih lama dari
  2 menit dipindah ke latar; `sleep` panjang diblokir). CI memakan sekitar 4 sampai 5 menit,
  jadi biasanya perlu 2 sampai 3 kali panggilan. Cron server memasang commit sekitar 5 menit
  sesudah CI hijau.
- Cek CI dan versi setelah push (tanpa `sleep` panjang, pakai loop):

```bash
S=$(git rev-parse --short HEAD)
for i in $(seq 1 55); do r=$(gh api "repos/felicidad126/tyio/actions/runs?branch=Rev-NPR-Tyio&per_page=1" \
  --jq '.workflow_runs[0]|[.head_sha[0:7],.status,.conclusion]|@tsv'); case "$r" in $S*completed*) break;; esac; sleep 10; done; echo "$r"
for i in $(seq 1 40); do v=$(curl -s https://kp.helonoia.com/api/health); case "$v" in *$S*) break;; esac; sleep 10; done; echo "$v"
```

`gh api` (REST) berfungsi; GraphQL dan `gh pr` ditolak. Alat MCP github gagal tersambung.

**Kerja paralel (sudah dicoba 7 Desember 2026 untuk F12, F21, F22, F27, F29, F36, F37, F44).**
Empat sub-agent (`Agent` dengan `isolation: "worktree"`) bekerja sekaligus, masing-masing dua temuan
kecil, sementara sesi utama mengerjakan F16, F17, F41. Hasilnya digabung satu per satu dengan
`git cherry-pick`, lalu satu putaran uji lengkap. Yang perlu diingat:
- **Worktree agen dibuat dari `main`, bukan dari `Rev-NPR-Tyio`** (`main` tertinggal 35 commit).
  Tiga agen menyadarinya dan memindahkan branch worktree-nya sendiri dengan
  `git reset --hard Rev-NPR-Tyio` sebelum mulai; satu agen (C) bekerja di atas `main`, jadi
  harness-nya menguji kode lama. Lain kali tulis di brief: "pertama jalankan
  `git reset --hard Rev-NPR-Tyio` di branch worktree-mu, lalu `git log -1` harus menunjukkan
  commit itu". Saat menggabungkan, cek `git merge-base --is-ancestor Rev-NPR-Tyio <branch>` dan
  cherry-pick hanya commit agen.
- Agen tidak push dan tidak menyentuh `uji-browser.cjs`: cek ujinya ditulis di
  `review/uji/sementara-agen-*.cjs` (ikut commit agen), lalu sesi utama menempelnya ke
  `uji-browser.cjs`, menghapus berkas sementara, dan menerapkan perubahan uji lama yang dilaporkan
  agen (mis. label baru di `cekTutupGamas`).
- Tiap agen memakai server uji sendiri (port 3101–3104, database di folder scratch-nya) dan harness
  kecil; uji browser lengkap hanya dijalankan sesi utama.
- Worktree ada di `.claude/worktrees/` (diabaikan git sejak `d5f1898`). Hapus dengan
  `git worktree remove --force <path>` dan `git branch -D worktree-agent-…` setelah digabung.
- Workflow CI memakai `cancel-in-progress`: push beruntun membatalkan run sebelumnya; yang dinilai
  hanya run commit terakhir.

## 4. Cara menjalankan pemeriksaan

Dari `monitoring-vsat/` (pertama kali: `npm ci`):

```bash
npx tsc -b && npm run lint && npx prettier --check src server worker scripts ../review/uji
npm run build && npm run build:server
```

Harus lulus: uji browser **216/216** dan `test:api` **61/61** (angka yang sama ada di `CLAUDE.md`).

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

Tambahan sejak langkah 3.4:

| Berkas | Isi |
|---|---|
| `src/useMuat.ts` | `useMuat(path, api, versi, segarkan)`: muat ulang diam-diam tiap `segarkan` ms dan saat tab aktif lagi; mengembalikan `diperbarui` (ms). Galat saat muat ulang diam-diam tidak menghapus data lama |
| `src/components/npr.tsx` | `PageHeader` punya prop `diperbarui`; `GalatForm` (galat simpan di atas tombol, `data-testid="galat-form"`) |
| `src/lib/draf.ts` | `bacaDraf`, `simpanDraf`, `hapusSemuaDraf` (sessionStorage, awalan `npr-draf:`; dihapus saat Keluar) |
| `src/App.tsx` | `galatForm` di `AppCtx` (terikat ke halaman tempat galat terjadi), tautan "Lewati ke konten", `<main id="konten">` |
| `src/pages/Gamas.tsx` | Gamas Baru: cari, Customer, Jarkom, Pilih semua hasil; panel Site Terdampak memuat NPR aktif; satu `jamForm` untuk Waktu Perkembangan dan Kembali Online |
| `src/pages/Sla.tsx` | `warnaCapaian`, `labelCapaian`, label "Sementara" untuk bulan berjalan |
| `src/pages/Tiket.tsx` | "sejak ..." (`data-testid="sejak"`) memakai `lama()` dan `warnaDurasi()` |
| `worker/baca.ts` | Query site detail Gamas memuat `npr_aktif_id/number/status` (baca saja) |

Tambahan sejak langkah 4.5:

| Berkas | Isi |
|---|---|
| `src/lib/tipe.ts` | `labelJenis()` (label tampilan nilai tersimpan), `KONDISI_REMOTE` (grup Gangguan/Pekerjaan; menggantikan `JENIS_GANGGUAN`) |
| `src/components/npr.tsx` | `IsiKondisiRemote`, `Penanda` (`data-testid="penanda"`), `Ringkasan` (dipindah dari Dashboard, `titik` md/xl, `data-testid="angka-utama"`), gaya status Open berongga (`data-testid="tanda-status"`) |
| `src/components/tabel.tsx` | `Kbd`; kotak cari `Toolbar` bertanda `data-pintasan-cari` dan petunjuk "/" |
| `src/App.tsx` | Penangan pintasan "/" dan "N"; daftar pintasan di menu akun (`data-testid="daftar-pintasan"`) |
| `src/pages/Master.tsx` | Kolom Status (4.5); `TombolUbah`, `NilaiTerkunci`, satu dialog untuk Tambah dan Ubah Customer/Remote; kolom Remote Site ID 120, Lokasi 215, Jarkom 90, tombol 48 px |
| `src/pages/Npr.tsx` | `statusBawaan` (Aktif, atau semua bila ada `kondisi`); hapus chip kondisi dan "Hapus Semua" menulis `status=semua`; `alamatLuar` (F1: hitung NPR berstatus lain yang cocok, hanya saat daftar kosong) |
| `tailwind.config.cjs` | `fontSize.xs` = 13 px / 18 px (langkah 6.4) |
| `worker/domain.ts` | `isianRemote()` dipakai bersama buat dan ubah remote; rute `/api/remotes/:id` dan `/api/customers/:id` |
| `src/lib/validasi.ts` | F7: `pasangValidasiIsian()` (dipasang di `App.tsx`): membatalkan event `invalid`, menulis pesan Indonesia (`pesanValidasi`) di atribut `data-galat` pembungkus isian (`[data-isian]`, `<label>`, atau induk), fokus ke isian pertama, live region untuk pembaca layar; CSS `[data-galat]::after` di `index.css` |
| `src/components/npr.tsx` | F6: `cekWaktuForm()` (waktu tindakan vs awal/riwayat/masa depan, Kembali Online di antara awal dan waktu tindakan); F14: `nadaSla()`, `teksNada()` |
| `src/components/tanggal.tsx` | `WaktuInput`: pembungkus `data-isian`, prop `galat` dan `onUbah` (pesan `data-testid="galat-waktu"`) |
| `src/useMuat.ts` | F3: `gagal` (muat ulang diam-diam terakhir gagal, data lama tetap) dan `muatUlang()` |
| `src/lib/app.ts`, `src/App.tsx` | F5: `setNamaDetail({ param, tab, jejak })` di `AppCtx`; judul tab dan `Breadcrumb` memakainya bila `param` cocok (detail NPR dan Gamas melapor setelah datanya dimuat) |
| `worker/baca.ts` | F10: `KOLOM_NPR` memuat `tindakan_terakhir_at` dan `tindakan_terakhir_oleh` (join tindakan terbaru per NPR); `KOLOM_URUT.tindakan` |
| `src/components/npr.tsx` | F3: `PageHeader` prop `gagal` dan `onMuatUlang` (`data-testid="gagal-perbarui"`) |
| `src/pages/Npr.tsx` | F4: `NprDetail` memeriksa `/api/nprs/:id` di latar (`diServer`), banner `data-testid="tindakan-baru"`; "Tampilkan" menaikkan `segar` dan menyalin catatan yang sedang diketik ke `catatanAwal` |

Tambahan sejak kelompok perbaikan P-3 (F12–F44):

| Berkas | Isi |
|---|---|
| `src/pages/Npr.tsx` | F16: `nprAktifSite` dan footer NPR Baru (Batal, Tetap buat NPR baru, Buka NPR/… sebaris di ≥640 px). F21: galat detail berupa `EmptyState` + Coba lagi (`muatUlang`) + Kembali ke daftar. F29: elemen ke-4 tuple ringkasan = kelas warna |
| `src/pages/Gamas.tsx` | F17: `desc` panel Site Terdampak dan awalan "NPR aktif saat ini:" bila `g.status === "CLOSED"`. F21 seperti NPR. F22: label Report Teknisi |
| `src/pages/Tiket.tsx` | F41: `status` bawaan `AKTIF`; `useMemo` mengembalikan `{ hasil, jumlahLuar }` (fungsi `lolos(n, pakaiStatus)`); empty state "Cari di semua status" / "Hapus Semua Filter" (kata kunci tetap) / "Hapus pencarian" |
| `src/pages/Dashboard.tsx` | F12: `panelGamas` dibuat sekali; di bawah `Ringkasan` bila `adaGamas`, selain itu di kolom kanan |
| `src/components/npr.tsx` | F27: panah `Ringkasan` `opacity-50`, penuh saat disorot/fokus |
| `src/components/tabel.tsx` | F36: `useLayarSempit()` (`matchMedia` < 640 px), `Toolbar` prop `placeholderPendek`; padding kanan kotak cari hanya bila ada isi (× atau petunjuk "/") |
| `src/pages/Master.tsx` | F37: kartu Customer HP, tombol Ubah `size-11` dalam pembungkus `border-l` |
| `src/pages/Sla.tsx` | F44: catatan Cara hitung dalam `<p className="max-w-[40em]">` |

Halaman yang berubah: semua halaman di `src/pages/` (ukuran huruf 6.4), terutama `Npr.tsx`,
`Gamas.tsx`, `Master.tsx`, `Tiket.tsx`, `Sla.tsx`, `Dashboard.tsx`, `Pengguna.tsx`.

Server: `worker/baca.ts` (`/api/master` memuat `npr_aktif_id`, `npr_aktif_number`,
`npr_aktif_status`; hanya baca) dan `worker/domain.ts` (ubah Remote/Customer, 7.1). Tanpa migrasi.
`scripts/test-api.mjs` punya 9 cek baru (1 di 4.2, 7 di 7.1, 1 untuk F10).

Uji: `review/uji/uji-browser.cjs` punya fungsi per langkah: `cekIsianClose`, `cekTutupGamas`,
`cekNonaktifkanPengguna`, `cekCariSite`, `cekPeringatanSiteAktif`, `cekFilterAlamat`,
`cekFilterHalamanLain`, `cekTautanBaris`, `cekStatusRemote`, `cekLabelJenis`, `cekKondisiNprBaru`,
`cekNamaSiteDanContoh`, `cekPenandaSeragam`, `cekBentukStatus`, `cekTidakTerpotong` (8 halaman
di 1366 px), `cekUbahRemote` (laptop dan HP), `cekUbahCustomer`, `cekNprAktifBawaan`,
`cekCariLuarSaringan` (F1), `cekWarnaSlaDanTandaRemote` dan `cekTandaRemoteHp` (F14, F26),
`cekWaktuDanWajibIsi` (F6, F7; konteks baru dengan jam normal), `cekGagalDanTindakanBaru` (F3, F4;
konteks baru dengan jam Playwright), `cekJudulTindakanUrut` (F5, F10, F11), `cekPintasan`,
`cekTtAktifBawaan` (F41), `cekGamasTutupNprSaatIni` (F17), `cekDetailTidakDitemukanDanDurasi`
(F21, F29), `cekLabelReportDanCatatanSla` (F22, F44), `cekGamasDashboardDanPanah` (F12, F27; tanpa
Gamas diuji dengan `page.route`), `cekPlaceholderDanKartuHp` (F36, F37; bagian HP, termasuk 360 px), `cekKartuTtMenunggu` (F28),
`cekAsalTt` (S1; laptop dan HP, HP membuka menu lewat "Buka menu"), `cekDialogPanjang` (F34, F35;
laptop, HP, dan HP 360×640). Cek 3.4 untuk detail NPR kini memastikan isian
form tetap, bukan nol permintaan (pemeriksaan latar F4 memang meminta data). Urutannya di dalam skrip penting: versi HP (yang benar-benar menutup NPR dan Gamas)
dijalankan paling akhir.

Cara filter di alamat bekerja: nilai dibaca dari `window.location.search` setiap render dan ditulis
dengan `replaceState`, jadi Back dan F5 memulihkannya dan riwayat tidak bertambah. Nilai yang sama
dengan bawaan tidak ditulis. `go()` (pushState) ke halaman yang sama mengosongkan filter. `param` di
`AppCtx` dan `gantiParam` masih ada tetapi tidak dipakai lagi oleh halaman daftar.

Asal halaman detail (review S1, 10 Desember 2026): `Lokasi.asal` di `lib/alamat.ts`. Hanya asal yang
terdaftar di `ASAL_SAH` yang diterima (sekarang `"npr-detail": ["tt"]`); nilai lain diabaikan.
`keAlamat(page, id, asal)` menulis `?asal=…`, `dariAlamat` membacanya, jadi F5, tab baru, dan Back
mempertahankannya. `Navigasi` menandai menu `asal` sebagai aktif dan `Breadcrumb` memakai `asal`
sebagai induk. Untuk daftar lain yang membuka detail milik menu lain, tambahkan ke `ASAL_SAH` lalu
beri `asal` pada `TautanDetail` dan `go()` di daftar itu.

## 6. Menyimpang dari rencana (sudah disetujui lewat laporan, pengguna tidak keberatan)

- **2.2:** rencana memakai `npr_terakhir_number` dan `npr_terakhir_status`. Diganti kolom khusus
  NPR aktif terbaru (`npr_aktif_*`), karena NPR terakhir bisa sudah Closed padahal ada NPR lain yang
  aktif, dan tautan butuh id NPR. Ini perubahan server kecil (baca saja).
- **1.3:** Kembali Online di Gamas tetap terisi jam sekarang (rencana tidak menyebut perubahan);
  di NPR sudah kosong dan wajib. Boleh ditanyakan ke pengguna bila ingin disamakan.
- **3.2:** TT dan Gamas tidak mengembalikan ke halaman 1 saat filter berubah (perilaku lama:
  halaman dibatasi ke halaman terakhir yang ada).

- **3.4:** "Diperbarui" memakai waktu data diterima, bukan waktu muat halaman. Cek dengan
  `page.clock.runFor(61000)`.
- **3.5:** `GalatForm` baru dipasang di NPR Baru dan form tindakan NPR. Form Gamas, Customer/Remote,
  dan Pengguna masih memakai toast saja. Draf form tindakan hanya menyimpan jenis tindakan dan
  catatan (bukan Pending oleh, teknisi, atau Kembali Online).
- **4.2:** ada bug lama yang ikut diperbaiki: di form tindakan Gamas, "Kembali Online" dihitung
  saat kotak Tutup dicentang sedangkan "Waktu Perkembangan" saat form dibuka, sehingga server
  menolak (400) bila menit berganti di antaranya. Kini keduanya memakai `jamForm`.
- **4.3:** label "Sementara: di bawah target" membungkus jadi dua baris di kolom Capaian pada
  1366 px. Percobaan `whitespace-nowrap` membuat tabel terpotong, jadi dibatalkan.
- **5.2:** hint Jarkom ditaruh di label teks (Jarkom di NPR Baru ikut site, bukan dropdown):
  "Jarkom (Jenis jaringan: VSAT atau M2M)". Kolom CSV NPR masih bernama "Jenis Gangguan".
- **5.3:** warna placeholder IP ternyata sudah sama sebelum perubahan; hanya dibuat eksplisit.
- **6.2:** angka utama `Ringkasan` 24 px (Dashboard turun dari 28 px). Di 1366 px "November 2026"
  dan "329 jam 24 menit" di SLA membungkus dua baris. Kotak ringkasan kini `div`/`span`, bukan
  `dl`/`dt`/`dd` (tombol di Dashboard tidak boleh berisi `dt`/`dd`).
- **6.3:** Eskalasi/Ditangani memakai `violet-600` (rencana: "ungu"; sebelumnya `indigo`).
- **6.4:** `text-xs` dinaikkan ke 13 px untuk seluruh aplikasi (bukan hanya tabel). Kolom TT dan
  Gamas "Report Teknisi" dilebarkan supaya "Menunggu Report" satu baris.
- **7.2:** tombol ikon pensil langsung, bukan menu "⋯" seperti Pengguna (hanya satu aksi).
- **F14 (critique ulang):** anggapan 6 di rencana ("SLA bulan berjalan memakai warna netral")
  diubah: bulan berjalan di bawah target kini kuning ("berisiko"), tercapai tetap abu; merah dan
  hijau hanya untuk bulan yang sudah lewat. Alasannya: di Customer 38% dan 100% sebelumnya tampak
  sama, sedangkan merah menyiratkan hasil final.
- **7.3:** label chip dipendekkan menjadi "Status: Aktif" (label panjang terpotong di HP dan
  tombol × tersembunyi). Menghapus chip kondisi Dashboard menulis `status=semua`, supaya menghapus
  chip tidak menambah saringan Aktif.

## 7. Belum diuji atau terbuka

- F28, F34, F35, S1 (10 Desember 2026):
  - S1: empty state "NPR tidak ditemukan" (F21) tetap menawarkan "Kembali ke daftar NPR" walaupun
    dibuka dari daftar TT. Panel Trouble Ticket di detail tidak digulir ke depan.
  - F35: daftar site Gamas di HP tanpa batas tinggi hanya diuji dengan 20 remote data demo; dengan
    ratusan remote isian di atasnya tergulir jauh (tombol Kirim tetap terlihat). Keyboard layar HP
    sungguhan (`dvh`) belum dicoba.
  - F34: dialog Customer tidak diubah (pendek, tidak perlu digulir).
- Teks "Ya (ada TT Maintenance)" di dialog Tutup NPR belum diuji (uji memakai NPR tanpa TT; hanya
  "Tidak" yang tampil). Logikanya `t?.instruction === "Maintenance"`.
- Cek 3.1 (Back/F5 dengan cari + status + urutan + halaman 2) hanya di laptop; HP memakai kartu
  dan skripnya memakai tabel. Cek 3.2 hanya menguji kotak cari, bukan dropdown atau urutan.
- Kartu Dashboard di HP (NPR Aktif dan Gamas) berubah menjadi tautan tanpa cek tersendiri.
- Daftar hasil `CariSite` lebih dari 50 belum diuji (data demo hanya 20 remote).
- Pembuatan NPR lewat form baru sampai tersimpan belum diuji ujung ke ujung.
- Tampilan di HP sungguhan belum dilihat; hanya emulasi Pixel 7.
- Belum ada tangkapan layar yang dibandingkan sebelum/sesudah (diminta di fase 6).
- 3.4: pemuatan ulang saat tab kembali aktif dan berhenti saat tab tersembunyi belum diuji
  (hanya jam yang dimajukan). Data baru dari orang lain tanpa F5 belum diuji.
- 3.5: cek galat, draf, dan tautan Lewati hanya di laptop. Galat server pada uji adalah respons
  400 tiruan (`page.route`).
- 4.1: dropdown Customer dan Jarkom di Gamas Baru belum diuji lewat skrip; membuat Gamas sampai
  tersimpan setelah memakai saringan belum diuji ujung ke ujung.
- 4.2: teks "Tanpa NPR aktif" sekarang muncul di uji HP (laporan "tanpa NPR aktif=1", setelah uji
  laptop menutup satu NPR), tetapi belum ada cek yang mensyaratkannya.
- 4.3 dan 4.4: tampilan kartu HP hanya dicek lewat teks dan warna, tanpa tangkapan layar.
  Warna oranye durasi 24 sampai 48 jam di TT tidak ada contohnya di data demo.
- Uji baru "Gamas: Waktu Perkembangan dan Kembali Online berjam sama" belum dibuktikan gagal
  pada kode lama.
- 4.5: kartu HP Remote tidak punya kolom Status (memang hanya tabel laptop).
- 5.1: "Gamas Dibuat", "Lainnya" di PDF/CSV/Dashboard belum punya cek sendiri. Cek "Lainnya"
  memakai respons tiruan; nilai kirim `"Other"` yang dibuktikan, bukan simpan sungguhan.
- 6.1: "tanpa scroll" diukur dengan 10 NPR aktif data demo.
- 6.2: penanda SLA di bawah target di Customer tidak punya cek (data demo tidak punya contohnya).
- 6.3: status Ditangani (Gamas) tidak diukur terpisah; kontras warna tidak diukur dengan alat.
- 6.4: kenaikan `text-xs` di form, dialog, dan toast hanya tercakup cek lama dan tangkapan layar.
- 7.1: ganti nama customer ke nama yang sudah dipakai dijawab 409 dengan pesan "…Gunakan kode/site
  lain…" (kurang pas). Perubahan data master tidak dicatat di riwayat (siapa dan kapan).
- 7.2: ubah Jarkom/IP/alamat lewat dialog dan ubah nama customer di HP belum diuji di browser;
  PDF TT sesudah perubahan belum dibuka.
- 7.3: Ekspor CSV kini mengikuti saringan Aktif bila chip belum dihapus (konsisten, belum diuji).
- 7.4: "/" hanya diuji di daftar NPR; Ctrl+N tidak diuji langsung (Alt+N yang diuji).
- F1: petunjuk "Ada N NPR berstatus lain yang cocok" hanya diuji dengan saringan Aktif bawaan,
  bukan dengan status lain (mis. Closed) atau bersama saringan Customer/tanggal. Hitungannya tidak
  ikut muat ulang otomatis 60 detik.
- F14: kotak ringkasan Laporan SLA (Rata-rata, Di Bawah Target) yang kini kuning untuk bulan berjalan
  tidak punya cek sendiri (tercakup tangkapan layar). Baris "selisih … poin persen" tetap hanya untuk
  bulan yang sudah lewat. Kolom SLA Remote hanya tampil mulai 1660 px, jadi dicek di 1920 px.
- F6: hanya form tindakan NPR dan perkembangan Gamas. "Mulai Gangguan" di NPR Baru dan TT Gamas Baru
  yang di masa depan masih baru ditolak server (galat tampil di form, isian tetap utuh).
- F7: penangan global berlaku untuk semua form, tetapi yang diuji skrip hanya catatan form tindakan
  NPR; Tambah Remote dilihat lewat tangkapan layar. Login, Tambah Akun ("Minimal 12 karakter."),
  Ganti Password, dan dialog Customer belum diuji. Bila tanggal salah format, pesan `TanggalInput`
  sendiri dan "Format salah." bisa tampil bersamaan. Pengumuman live region belum dicoba dengan
  pembaca layar sungguhan.
- F3: diuji di Dashboard (permintaan diputus lewat `page.route`); NPR, TT, dan Gamas memakai kode
  yang sama tanpa cek sendiri. Kegagalan karena sesi habis (401) tetap membawa ke halaman Masuk.
- F4: hanya detail NPR; detail TT Gamas belum diberi pemeriksaan latar. "Tampilkan" mempertahankan
  jenis tindakan dan catatan; waktu, Pending oleh, Kembali Online, dan lampiran yang sudah dipilih
  kembali ke bawaan karena form dimuat ulang. Banner menyebut pelaku tindakan terbaru saja bila ada
  beberapa. Pemeriksaan latar mengambil seluruh detail NPR tiap 60 detik selama tab aktif.
- F5: tab yang sudah terbuka sebelum versi ini tetap berjudul "Detail NPR" sampai dimuat ulang.
- F10: kartu HP tidak menampilkan waktu dan pelaku tindakan terakhir (hanya tabel laptop); urutan
  "Tindakan Terakhir, Terlama" tersedia di HP lewat pilihan urutan. Pelakunya akun yang menyimpan
  tindakan, bukan teknisi.
- F11: urutan bawaan daftar Aktif berubah dari No. NPR terbaru menjadi Mulai terlama; pengguna yang
  terbiasa dengan urutan lama bisa klik kepala No. NPR (tersimpan di alamat).
- `PROMPT-UJI-BROWSER.md` diperbarui untuk `f82c88d`, tetapi alur lengkapnya belum dijalankan ulang
  oleh agent browser.

## 8. Hasil fase 8 dan kandidat pekerjaan berikutnya

**Critique ulang (Impeccable, dua penilai terpisah, server lokal dengan data demo di `a617a82`,
1366×820 dan Pixel 7): 28/40.** Skor per heuristik: H1 3, H2 3, H3 3, H4 3, H5 3, H6 3, H7 2, H8 3,
H9 3, H10 2. Temuan: 0 P0, 2 P1, 17 P2, 25 P3 (44). Laporan 4 Desember tidak tersedia, jadi tidak
ada perbandingan per heuristik; penilai dan lingkungannya juga berbeda (lokal vs live).

Detektor: sumber 0 temuan (regex). Browser 3: line-length catatan "Cara hitung" SLA (benar, P3),
side-tab menu sidebar aktif dan nested-cards kolom "Pilih File" (keduanya positif palsu).

Pilihan pengguna setelah critique (7 Desember): kerjakan **F1 saja**, satu langkah, lalu berhenti;
keputusan D-8 dan K-6 tetap berlaku.

- **F1 (P1), sudah diperbaiki:** mencari NPR yang sudah Closed di `/npr` memberi 0 hasil karena
  saringan Aktif (akibat 7.3), dan tombol "Hapus Semua Filter" di empty state ikut menghapus kata
  kunci. Kini empty state menulis "Tidak ada NPR aktif yang cocok dengan "…". Ada N NPR berstatus
  lain yang cocok." dengan tombol "Cari di semua status" (kata kunci tetap); hitungannya dari
  `/api/nprs` tanpa saringan status, hanya dimuat saat dibutuhkan (`alamatLuar` di `NprList`).
  "Hapus Semua Filter" menghapus chip saja; tanpa chip tombolnya "Hapus pencarian". Uji:
  `cekCariLuarSaringan` (2 cek).

Sesudah F1, pengguna meminta kandidat 1, 2, 3, dan 5 di bawah satu per satu (satu commit per
kelompok). Lalu semua baris "perbaikan" di kandidat lanjutan (P-3, pilihan pengguna "c").
**Status temuan critique ulang: 24 dari 44 diperbaiki** (F1, F3, F4, F5, F6, F7, F10, F11, F12,
F14, F16, F17, F21, F22, F26, F27, F28, F29, F34, F35, F36, F37, F41, F44); F28, F34, F35 dikerjakan
10 Desember atas permintaan pengguna, bersama S1 dari review 27 November. Temuan P3 yang belum
digolongkan dan belum diminta: F20, F23, F30, F31, F32, F40, F42, F43. P1 yang tersisa hanya F2 (fitur baru,
tidak dikerjakan). Critique ulang berikutnya bisa dijalankan untuk mengukur
hasilnya (cara di bawah).

**Kandidat pekerjaan berikutnya.** Urutan saran: dari yang paling kecil dan paling berdampak. Semua
tanpa migrasi kecuali disebut.

| Urutan | Temuan | Isi | Ukuran | Berkas |
|---|---|---|---|---|
| ~~1~~ | F14, F26 (P2/P3), **selesai** | Satu aturan warna SLA bulan berjalan untuk Customer dan Laporan SLA (mis. amber "berisiko"); "NPR aktif" di Remote memakai `Penanda` rose, juga di kartu HP. Keduanya tertinggal dari fase 4–6 | XS | `Master.tsx`, `Sla.tsx` |
| ~~2~~ | F6, F7 (P2), **selesai** | Kembali Online sebelum Mulai (atau sesudah Waktu Tindakan) ditolak di browser sebelum dialog dibuka, dengan pesan di bawah isian; durasi 0 menit tidak pernah ditampilkan. Pesan wajib-isi berbahasa Indonesia (`noValidate` + pesan inline) | S | `Npr.tsx`, `Gamas.tsx`, `components/tanggal.tsx` |
| ~~3~~ | F3, F4 (P2), **selesai** | "Gagal memperbarui sejak HH.MM" + Muat ulang bila muat ulang latar gagal (`useMuat` sudah menyimpan galat tanpa membuang data); banner "Ada tindakan baru" di detail NPR tanpa membuang draf | S–M | `useMuat.ts`, `components/npr.tsx` (`PageHeader`), `Npr.tsx` |
| ~~4~~ | F2, F13 (P1/P2), **tidak dikerjakan (P-3: fitur baru)** | Gamas terlihat dari NPR (banner, penanda, peringatan) dan tutup NPR terkait saat menutup Gamas menambah fungsi baru. F12 (urutan kartu Dashboard) dipindah ke kandidat lanjutan sebagai perbaikan tata letak | M–L | — |
| ~~5~~ | F5, F10, F11 (P2), **selesai** | Judul tab berisi nomor NPR; Tindakan Terakhir dengan waktu dan pelaku; urutan daftar Aktif sama dengan Dashboard (terlama dulu) | S | `App.tsx`, `Npr.tsx` |

**Kandidat lanjutan** (dipilah dari lampiran bagian 11). Sesuai P-3, hanya baris "perbaikan" yang
dikerjakan, dan **semuanya sudah selesai**; baris "fitur baru" tidak dikerjakan kecuali pengguna
mengubah keputusannya.

| Kelompok | Temuan | Isi | Ukuran | Berkas |
|---|---|---|---|---|
| Perbaikan kecil | F12 (P2), **selesai** | Kartu "Gangguan Massal Aktif" di Dashboard dinaikkan bila ada Gamas aktif (kini paling bawah, di HP sekitar tiga layar ke bawah) | XS–S | `Dashboard.tsx` |
| Perbaikan kecil | F21 (P3), **selesai** | `/npr/<id>` yang tidak ada: empty state dengan "Kembali ke daftar NPR", galat muat dengan "Coba lagi" | XS | `Npr.tsx` (`NprDetail`) |
| Perbaikan kecil | F29 (P3), **selesai** | Sel Durasi di ringkasan detail NPR memakai `warnaDurasi` seperti daftar | XS | `Npr.tsx` |
| Perbaikan kecil | F22 (P3), **selesai** | Label Report Teknisi di form Gamas: "Diisi saat menutup", bukan "(opsional)" + "Wajib sebelum menutup" | XS | `Gamas.tsx` |
| Perbaikan kecil | F27 (P3), **selesai** | Panah di kartu angka Dashboard selalu tampak (kini hanya saat disorot) | XS | `components/npr.tsx` (`Ringkasan`) |
| Perbaikan kecil | F36, F37 (P3), **selesai** | HP: placeholder cari lebih pendek; jarak chevron dan pensil di kartu Customer | XS | halaman daftar, `Master.tsx` |
| Perbaikan kecil | F44 (P3), **selesai** | Catatan "Cara hitung" di Laporan SLA dibatasi sekitar 80 karakter per baris | XS | `Sla.tsx` |
| Perbaikan sedang | F16 (P2), **selesai** | Site dengan NPR aktif di NPR Baru: "Buka NPR/…" jadi tombol utama, simpan jadi sekunder | S | `Npr.tsx` (`NprBaru`) |
| Perbaikan sedang | F17 (P2), **selesai** | Gamas yang sudah ditutup: label "NPR aktif saat ini" (atau NPR selama jendela Gamas) | S | `Gamas.tsx`, mungkin `worker/baca.ts` |
| Perbaikan sedang | F41 (P3), **selesai** | Daftar TT dibuka dengan saringan "Belum selesai", pola sama dengan 7.3 | S | `Tiket.tsx` |
| Fitur baru (tidak dikerjakan, P-3) | F15 (P2) | Riwayat gangguan site di detail NPR ("3 NPR dalam 30 hari" + tautan) | S–M | `worker/baca.ts`, `Npr.tsx` |
| Fitur baru (tidak dikerjakan, P-3) | F9 (P2) | Mode ringkas tabel NPR (lebih banyak baris per layar) | M | `Npr.tsx`, `components/tabel.tsx` |
| Perlu keputusan | F8 (P2), F39 (P3) | Satu nama untuk "Pending"/"Pihak yang Ditunggu"; pisahkan jenis gangguan dan pekerjaan. Menyentuh istilah kerja (D-8); tidak dikerjakan tanpa keputusan pengguna | — | — |
| Fitur baru (tidak dikerjakan, P-3) | F13, F18, F38 | Tutup massal NPR saat menutup Gamas; koreksi tindakan; mode gelap | — | — |

**Pengiriman source code** (P-3 dan P-4; dikerjakan 7 Desember 2026, rincian di `HANDOVER-SESI.md`
bagian 7 "ZIP pengiriman"):

1. **Isi kiriman (P-4):** ZIP dari commit terakhir berisi isi `monitoring-vsat/` saja, dengan folder
   teratas `npr/`, tanpa `scripts/perbarui-otomatis.sh` dan `scripts/uji-perbarui-otomatis.sh`
   (terikat ke repo, branch, CI, dan server ini). Penerima mengunggahnya ke GitHub miliknya sendiri
   dan nanti mungkin memasangnya di server sungguhan. Data dummy lewat `npm run demo` (dibuat
   relatif terhadap tanggal saat dijalankan, jadi tidak usang).
2. **Panduan PDF tidak disertakan** (pilihan pengguna). `review/PANDUAN-PENGGUNAAN-NPR.pdf` tetap
   versi `a7db2b6` (28 November); bila suatu saat diperbarui, caranya di `HANDOVER-SESI.md` bagian 7.
3. **Dokumen aplikasi diperbarui** (`9522adc`): README (data dummy, unggah ke GitHub sendiri,
   validasi), PANDUAN-MULAI.md (nama menu dan tombol sekarang), PASANG-SERVER.md (umum, contoh
   `/opt/npr`, Nginx atau aaPanel, pembaruan manual), HASIL-PEMERIKSAAN.md (hasil 7 Desember).
4. **Pemeriksaan akhir:** ZIP diuji dari salinan bersih mengikuti README (install, build, setup, data
   dummy, start), lalu uji browser lengkap dan `test:api` terhadap server dari ZIP itu; CI hijau.
   `MULAI-WINDOWS.cmd` masih belum pernah dicoba di Windows.

Temuan yang bertentangan dengan keputusan pengguna (jangan dikerjakan tanpa keputusan baru): F24 dan
F25 (status Open/Pending/Closed dan tab "Problem", D-8), F19 (Site ID terkunci, K-6), F33 (teks login
disengaja). F38 (mode gelap) dan F18 (koreksi tindakan) adalah fitur baru.

**Menjalankan critique ulang** (bila diminta lagi, mis. setelah kandidat di atas):

- Skill `impeccable` dengan argumen `critique …`. Launcher-nya
  `/root/.claude/skills/impeccable/scripts/impeccable` (jalankan `context` sekali dari root repo).
  Tidak ada PRODUCT.md/DESIGN.md; implementasi yang ada menjadi acuan.
- Wajib dua sub-agent terpisah dan paralel: A (penilaian desain, baca
  `/root/.claude/skills/impeccable/reference/critique-rubric.md`) dan B (detektor). Jangan beri A
  temuan lama supaya penilaiannya tidak terarah. Brief harus mandiri: alamat server lokal, akun uji
  lokal, larangan mengirim form yang mengubah data (penilai berjalan bersamaan), ukuran 1366×820
  dan Pixel 7, folder scratch masing-masing.
- Server lokal dengan database baru dan data demo (bagian 4); situs live butuh akun sungguhan.
- B: `impeccable detect --json src` dari `monitoring-vsat/` (regex, biasanya 0), lalu overlay:
  `impeccable live-server --background`, sisipkan `http://localhost:PORT/detect.js` lewat
  `page.addScriptTag` setelah login, baca konsol `impeccable`, lalu hentikan dengan
  `live-server stop --keep-inject` (stop biasa menyunting HTML proyek). Sisa folder
  `monitoring-vsat/.impeccable/live/` boleh dihapus bila kosong.
- Laporan disimpan dengan `impeccable critique-storage write <target> <badan> --meta <meta>` ke
  `/home/user/tyio/.impeccable/critique/` (diabaikan git). Laporan gabungan ditulis di chat dulu,
  lalu pertanyaan ke pengguna (AskUserQuestion) di bagian paling akhir.
- `impeccable context` melaporkan hook desain belum terpasang dan meminta kalimat penutup tentang
  `/impeccable doctor`. Itu tidak diperbaiki karena pengguna tidak memintanya.

Pola yang tetap berlaku untuk pekerjaan berikutnya:

- Pola tautan: `TautanDetail` dari `components/tabel.tsx`; penanda status: `Penanda` dan
  `StatusBadge` dari `components/npr.tsx`.
- Uji yang membuka form yang sama (NPR Baru, form tindakan NPR) harus `sessionStorage.clear()` dulu.
- Uji yang butuh NPR Closed atau halaman 2 membuka `/npr?status=semua`.
- Setiap cacat tata letak yang ditemukan lewat tangkapan layar diberi cek sendiri di
  `uji-browser.cjs` (lihat bagian 9).

## 9. Pelajaran dari sesi ini (supaya tidak ditemukan ulang)

- CI pernah gagal dua kali berturut-turut bukan karena fitur: (1) bug jam bawaan form Gamas
  (lihat bagian 6), (2) draf NPR Baru bocor antar uji. Bila uji gagal di CI tetapi lulus lokal,
  periksa dulu soal waktu (pergantian menit, tengah malam WIB) dan keadaan `sessionStorage`.
- Log CI: `gh api repos/felicidad126/tyio/actions/jobs/<id>/logs`; `<id>` dari
  `.../actions/runs/<run>/jobs`. Cari baris `GAGAL`.
- `page.clock.install` pada `page` laptop tetap aktif sampai akhir skrip; uji yang butuh jam
  normal atau jam maju sendiri memakai konteks baru dengan `storageState` (lihat
  `cekJamGamasSama`).
- Server uji lokal: hentikan dengan `pkill -f dist/server/main.js`, database baru tiap putaran.
  Satu putaran uji browser memakan sekitar 4 menit; jalankan di latar dan tunggu dengan loop
  `timeout`.
- Tangkapan layar cepat: skrip Playwright kecil di scratchpad (login, `goto`, `screenshot`),
  lalu dilihat dengan Read. Berguna untuk memergoki tata letak yang terjepit atau terpotong.
  Tiga cacat fase 6–7 (kotak SLA kelima jatuh ke baris kedua, "Menunggu Report" dua baris, chip
  Aktif terpotong di HP) lolos uji dan baru terlihat di tangkapan layar; setelah itu tiap cacat
  diberi cek sendiri.
- Tailwind: `last:odd:col-span-2` lebih spesifik daripada `md:last:col-span-1`, jadi varian
  layar lebar kalah. Pakai `max-md:last:odd:…` untuk membatasi ke layar kecil.
- Playwright: `getByRole` mengabaikan elemen tersembunyi, tetapi `locator(...).first()` tidak
  (di HP memilih `<li>` tersembunyi). Pakai `.filter({ visible: true })`. Tangkapan layar dialog
  yang diambil langsung setelah dibuka tampak pudar karena animasi; tunggu sekitar 400 ms.
- TypeScript tidak memeriksa atribut bertanda hubung (`aria-hidden`, `data-*`) pada komponen
  buatan sendiri; komponen harus meneruskan `...props` supaya atributnya sampai ke elemen.
- `gh api .../actions/runs` kadang mengembalikan kosong sesaat; tambahkan `2>&1` dan ulangi.
- Validasi form (F7): jangan menyisipkan elemen pesan ke DOM yang dikelola React. Batalkan event
  `invalid` di fase capture (`document`), tulis pesan di atribut `data-galat` pembungkus, tampilkan
  lewat CSS `::after` (`lib/validasi.ts`). Uji bisa membuktikan bubble batal dengan listener capture
  yang dipasang **sesudah** aplikasi (membaca `defaultPrevented`).
- Halaman berisi form (detail NPR) tidak boleh dimuat ulang otomatis; pakai pemeriksaan latar yang
  hanya memberi tahu (F4), dan data baru dipakai setelah pengguna memilih.
- Jam di uji: halaman laptop memakai `page.clock` sejak cek 3.4. Cek yang butuh jam normal (F6)
  memakai konteks baru tanpa `clock`; cek yang butuh memajukan waktu (F3, F4) memakai konteks baru
  dengan `clock.install`. Data yang dikirim dari uji memakai waktu Node (`Date.now()` di skrip),
  bukan jam halaman yang sudah dimajukan, supaya server tidak menolak "masa depan".
- Mengirim tindakan dari uji tanpa UI: `ctx.request.post(url, { headers: { Origin: BASE }, data })`
  (server menolak POST tanpa header `Origin` yang cocok).
- Teks durasi panjang di kolom sempit (`lama()`: "26 hari 20 jam") memotong informasi sesudahnya;
  untuk "kapan terakhir" cukup satu satuan (`laluSingkat()` di `Npr.tsx`).
- Bila pengguna menyebut langkah yang sudah selesai (pernah: "lanjut langkah 6.3"), tanyakan lewat
  AskUserQuestion dengan pilihan yang masuk akal, jangan menebak.
- Mesin container bisa berganti di antara giliran (versi kernel berubah). Cek `git status`,
  cabang, dan `node_modules` di awal giliran.
- Sub-agent worktree dibuat dari `main`, bukan dari `Rev-NPR-Tyio` (rincian di bagian 3). Periksa
  dasar commit tiap agen sebelum menggabungkan.
- Hook Stop di lingkungan ini meminta setiap commit di-push sebelum giliran selesai. Push saat CI
  berjalan membatalkan run itu (`cancel-in-progress`), dan server memasang commit terbaru yang lulus
  dengan versi = HEAD saat build, walaupun commit itu hanya dokumen. Urutan yang rapi: push kode,
  tunggu CI dan `/api/health` berganti, baru commit dan push dokumen yang menyebut versi itu
  (dokumen di luar `monitoring-vsat/` dipasang tanpa build). Bila terpaksa push lebih dulu, catat
  versi yang benar-benar terpasang.
- Server memeriksa commit terbaru branch saja. Bila commit terbaru masih menunggu CI, commit lulus
  sebelumnya tidak dipasang dulu; jangan push dokumen sebelum kode terpasang.
- `ch` bukan "satu karakter rata-rata": di Plus Jakarta Sans 1ch (lebar angka 0) jauh di atas lebar
  huruf rata-rata, jadi `max-w-[80ch]` ≈ 115 karakter. Untuk ≈80 karakter pakai `40em` (F44).
- Lebar placeholder tidak terbaca dari `scrollWidth`/`clientWidth` di Chrome; ukur dengan canvas
  (`measureText`, huruf isian itu sendiri) dibanding lebar isi kotak (F36). Lebar HP yang perlu
  dicek bukan hanya Pixel 7 (412 px): banyak HP Android memakai 360 px.
- Ukuran teks di CI bisa berbeda 1 px dari lokal (render huruf). Cek lebar yang lulus tipis di
  lokal bisa gagal di CI (pernah: placeholder Customer 238/237 px di 360 px); beri ruang cadangan.
- Jangan build ulang (`npm run build`) selama uji browser berjalan: server uji menyajikan
  `dist/client`, jadi isi aplikasi berubah di tengah uji. Mengubah `src` atau commit tidak apa-apa.

## 10. Gaya kerja pengguna

- Bahasa Indonesia, santai tetapi jelas. Pengguna menjawab singkat ("lanjut langkah X").
- Laporan setiap langkah: apa yang berubah, hasil pemeriksaan dengan angka, commit yang di-push,
  status CI dan versi server, hal yang belum diuji atau menyimpang dari rencana, lalu tanya
  lanjut ke langkah berikutnya.
- Perbarui tabel "Kemajuan" di `RENCANA-PERBAIKAN-UI.md` dalam commit yang sama dengan langkahnya.

## 11. Lampiran: semua temuan critique ulang (7 Desember 2026)

Disalin dari laporan Impeccable (`a617a82`, server lokal dengan data demo). H = nomor heuristik
Nielsen. Temuan F44 berasal dari detektor; sisanya dari penilai A. Nomor F di sini **tidak sama**
dengan nomor F di critique 4 Desember yang dipakai `RENCANA-PERBAIKAN-UI.md`.

| ID | P | H | Lokasi | Apa yang salah | Perbaikan |
|---|---|---|---|---|---|
| F1 | P1 (diperbaiki `f82c88d`) | H3 | `/npr`, `Npr.tsx` NprList, empty state ~710 | Cari NPR Closed memberi 0 hasil karena saringan Aktif; "Hapus Semua Filter" menghapus kata kunci | Pertahankan kata kunci; tawarkan hasil di luar saringan |
| F2 | P1 | H1 | Detail/daftar NPR, Dashboard, NPR Baru | Site dalam Gamas aktif tidak diberi tanda | Banner, penanda daftar, peringatan NPR Baru |
| F3 | P2 (diperbaiki) | H1 | Daftar dan Dashboard, `useMuat.ts` | Muat ulang latar gagal tanpa tanda | "Gagal memperbarui sejak HH.MM" + Muat ulang |
| F4 | P2 (diperbaiki) | H1 | `/npr/<id>` | Tindakan rekan tidak terlihat | Cek latar + banner tanpa membuang draf |
| F5 | P2 (diperbaiki) | H6 | `App.tsx` judulTab, Breadcrumb | Tab detail semua "Detail NPR" | Judul berisi nomor NPR dan site |
| F6 | P2 (diperbaiki) | H5 | Form Close NPR, `ajukan` | Online sebelum mulai lolos ke dialog, "Durasi 0 menit" | Validasi rentang sebelum dialog |
| F7 | P2 (diperbaiki) | H9 | Form dengan `required` | Bubble validasi browser berbahasa Inggris | `noValidate` + pesan inline Indonesia |
| F8 | P2 | H2 | Kolom Pending, ringkasan detail | "Pending" status sekaligus pihak; "Pending: Pending TM" | Satu nama, mis. "Menunggu: TM/Customer" |
| F9 | P2 | H8 | `/npr` 1366×820 | Sekitar 6 baris per layar | Mode ringkas |
| F10 | P2 (diperbaiki) | H6 | Kolom Tindakan Terakhir | Tanpa waktu dan pelaku | "3 jam lalu · nama", urut terakhir disentuh |
| F11 | P2 (diperbaiki) | H4 | Dashboard vs `/npr` | Urutan berbeda | Urutan sama (terlama dulu untuk Aktif) |
| F12 | P2 (diperbaiki) | H8 | `Dashboard.tsx` | Gamas aktif paling bawah | Strip Gamas di bawah kartu |
| F13 | P2 | H7 | Detail Gamas, daftar NPR | Tanpa aksi massal | Tutup NPR terkait saat menutup Gamas |
| F14 | P2 (diperbaiki) | H4 | `/customer` vs `/sla` | SLA bulan berjalan merah vs abu | Satu aturan warna |
| F15 | P2 | H7 | Data Site detail NPR | Riwayat gangguan site tidak tampil | "3 NPR dalam 30 hari" + tautan |
| F16 | P2 (diperbaiki) | H5 | NPR Baru | NPR ganda hanya peringatan | "Buka NPR/…" sebagai tombol utama |
| F17 | P2 (diperbaiki) | H2 | `/gamas/1` (Closed) | Menampilkan NPR aktif hari ini | NPR selama jendela Gamas, atau label "saat ini" |
| F18 | P2 | H3 | Detail NPR dan Gamas | Riwayat tidak bisa dikoreksi | Tindakan "Koreksi" dengan alasan |
| F19 | P2 | H5 | Tambah Remote | Site ID bebas format, terkunci permanen | Awalan otomatis, validasi pola |
| F20 | P3 | H6 | Menu akun | Pintasan hanya di menu akun | Tombol "?" daftar pintasan |
| F21 | P3 (diperbaiki) | H9 | `/npr/99999` | "NPR tidak ditemukan" buntu | Empty state dengan tautan kembali |
| F22 | P3 (diperbaiki) | H2 | Report Teknisi Gamas | "(opsional)" + "Wajib sebelum menutup" | "Diisi saat menutup" |
| F23 | P3 | H4 | Close NPR vs Gamas | Pola dan kosakata menutup berbeda | Satu pola dan satu kata kerja |
| F24 | P3 | H4 | `gayaStatus` | Status campur Inggris/Indonesia | (Keputusan D-8: istilah kerja) |
| F25 | P3 | H2 | Segmen Tindakan | "Problem" ambigu | (Keputusan D-8: istilah kerja) |
| F26 | P3 (diperbaiki) | H4 | `/remote` | "NPR aktif" berupa pil, kartu HP tanpa penanda | `Penanda` rose di kedua tampilan |
| F27 | P3 (diperbaiki) | H6 | Kartu angka Dashboard | Panah hanya saat disorot | Tanda klik selalu tampak |
| F28 | P3 (diperbaiki) | H4 | Kartu "TT Menunggu Report" | Membuka daftar NPR, bukan TT | Arahkan ke `/tt` atau ganti label |
| F29 | P3 (diperbaiki) | H1 | Ringkasan detail NPR | Durasi tidak berwarna | `warnaDurasi` di sel Durasi |
| F30 | P3 | H8 | `/sla` | Kotak Periode mengulang pemilih; "Sementara:" di tiap baris | Pindahkan ke subjudul / judul kolom |
| F31 | P3 | H8 | NPR Baru | Customer dan Jarkom tampil dua kali | Tampilkan sekali |
| F32 | P3 | H7 | Kembali Online (Close) | Tanpa pengisian cepat | Chip "Sama dengan waktu tindakan" |
| F33 | P3 | H2 | Login | "Chat mimin yaa" | (Disengaja) |
| F34 | P3 (diperbaiki) | H8 | Dialog Ubah Remote 1366×820 | Simpan di bawah lipatan modal | Footer sticky |
| F35 | P3 (diperbaiki) | H8 | HP: TT Gamas Baru | Scroll di dalam scroll, Kirim tersembunyi | Halaman penuh / footer sticky |
| F36 | P3 (diperbaiki) | H8 | HP: kotak cari | Placeholder terpotong | Placeholder lebih pendek |
| F37 | P3 (diperbaiki) | H5 | HP: kartu Customer | Chevron dan pensil berdempetan | Beri jarak / pindahkan Ubah |
| F38 | P3 | H7 | Seluruh aplikasi | Tanpa mode redup untuk shift malam | Tema gelap |
| F39 | P3 | H2 | `KONDISI_REMOTE` | Gangguan dan pekerjaan dicampur | Pisahkan jenis dan kondisi |
| F40 | P3 | H6 | `/customer` laptop | Baris bisa diklik hanya dijelaskan di catatan kaki | Chevron atau tautan selalu tampak |
| F41 | P3 (diperbaiki) | H4 | `/tt` | Bawaan semua status, NPR bawaan Aktif | Bawaan "Belum selesai" |
| F42 | P3 | H10 | Seluruh aplikasi | Tanpa glosarium atau bantuan terpusat | "?" per panel + halaman Panduan |
| F43 | P3 | H4 | HP: detail Gamas | Site Terdampak setelah form | Konteks site sebelum form |
| F44 | P3 (diperbaiki) | H8 | `/sla`, `Sla.tsx` ~580 | Catatan "Cara hitung" ~160 karakter per baris (detektor) | Batasi lebar teks ~80 karakter |
