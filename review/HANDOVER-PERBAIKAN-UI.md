# Serah terima: perbaikan UI/UX hasil critique (diperbarui 6 Desember 2026)

Untuk sesi Claude Code berikutnya. Baca dulu `CLAUDE.md` dan `review/HANDOVER-SESI.md` (konteks
proyek NPR), lalu dokumen ini. Rencana lengkap ada di `review/RENCANA-PERBAIKAN-UI.md` (fase 1–8,
keputusan K-1 sampai K-6, daftar "Selalu dan jangan").

## 1. Posisi sekarang

- **Selesai:** langkah 1.1 sampai 4.4 (fase 1, 2, 3 selesai penuh; fase 4 kurang 4.5).
- **Commit terakhir:** `80315ad` (langkah 4.4), CI "Periksa NPR" hijau. Saat dokumen ini ditulis
  `/api/health` menunjukkan `eb95625` (4.3); 4.4 menyusul lewat cron pembaruan otomatis.
- **Berikutnya:** langkah 4.5 (status site di Remote pada layar laptop), lalu fase 5 sampai 8.
- **Tidak ada pekerjaan setengah jalan.** Semua sudah di-commit dan di-push ke `Rev-NPR-Tyio`.
- Cabang lokal sesi ini bernama `Rev-NPR-Tyio` (dibuat dari `origin/Rev-NPR-Tyio`), jadi
  `git push origin HEAD:Rev-NPR-Tyio` tetap cara push yang dipakai.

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

Sesi bisa dimulai di branch lokal bawaan sesi (mis. `claude/lucid-euler-sll1pd` atau
`claude/elegant-pascal-zo4pzm`), sedangkan aturan proyek mengharuskan `Rev-NPR-Tyio`. Keduanya
bertentangan; pengguna memilih `Rev-NPR-Tyio` (konfirmasi eksplisit 5 Desember 2026: "kerja dari
Rev-NPR-Tyio dan push ke sana"). Mulai dengan
`git fetch origin Rev-NPR-Tyio && git checkout -B Rev-NPR-Tyio origin/Rev-NPR-Tyio`. Cara push:

```bash
git push origin HEAD:Rev-NPR-Tyio
```

- Push berupa fast-forward bila lokal sama dengan origin. Selalu `git fetch origin Rev-NPR-Tyio` dan cek `git log HEAD..origin/Rev-NPR-Tyio` dulu, karena sesi
  lain (diagram, dokumen KP) juga push ke branch ini.
- Hook "Stop" bisa meminta push ke branch bawaan sesi ("N unpushed commits"). Push ke branch itu
  **ditolak pemeriksa izin** dan pengguna belum mengizinkannya. Jawab singkat bahwa semua
  pekerjaan sudah ada di `Rev-NPR-Tyio`; jangan mencoba cara lain.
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
- 3.4: pemuatan ulang saat tab kembali aktif dan berhenti saat tab tersembunyi belum diuji
  (hanya jam yang dimajukan). Data baru dari orang lain tanpa F5 belum diuji.
- 3.5: cek galat, draf, dan tautan Lewati hanya di laptop. Galat server pada uji adalah respons
  400 tiruan (`page.route`).
- 4.1: dropdown Customer dan Jarkom di Gamas Baru belum diuji lewat skrip; membuat Gamas sampai
  tersimpan setelah memakai saringan belum diuji ujung ke ujung.
- 4.2: teks "Tanpa NPR aktif" belum terbukti lewat uji (semua site demo di Gamas yang diuji
  punya NPR aktif).
- 4.3 dan 4.4: tampilan kartu HP hanya dicek lewat teks dan warna, tanpa tangkapan layar.
  Warna oranye durasi 24 sampai 48 jam di TT tidak ada contohnya di data demo.
- Uji baru "Gamas: Waktu Perkembangan dan Kembali Online berjam sama" belum dibuktikan gagal
  pada kode lama.
- Versi 4.4 belum dicek di server (menunggu cron).

## 8. Langkah berikutnya

### 4.5 Status site di Remote pada layar laptop (S), langkah berikutnya

Dari `RENCANA-PERBAIKAN-UI.md`: di bawah 1660 px, kolom ringkas "Status" di Remote menampilkan
kotak merah + "NPR aktif" (tautan ke NPR itu) atau kosong. Kolom lengkap di layar lebar tidak
berubah. Data `npr_aktif_id/number/status` sudah ada di `/api/master`. Berkas: `src/pages/Master.tsx`;
pakai `TautanDetail`. Uji baru di 1366 px: kolom Status tampil dan lebar kolom lain tidak
bergeser; cek lama 1920 px (kolom Gangguan Terakhir) harus tetap lulus.

### Fase 5 sampai 8

Lihat `RENCANA-PERBAIKAN-UI.md`. Ringkasnya: 5 (istilah dan teks), 6 (NPR Aktif di atas grafik, penanda status, ukuran huruf), 7
(ubah Remote dan Customer, daftar NPR terbuka dengan saringan Aktif, pintasan "/" dan "N"), 8
(pemeriksaan akhir, `/impeccable critique` ulang, perbarui dokumen serah terima).

Hal yang berubah sejak rencana ditulis dan perlu diperhatikan fase berikutnya:

- Pola tautan: gunakan `TautanDetail` dari `components/tabel.tsx`.
- Uji yang membuka form yang sama (NPR Baru, form tindakan NPR) harus `sessionStorage.clear()`
  dulu: draf disimpan tiap detik dan di CI yang lambat bisa terisi dari uji sebelumnya (pernah
  menggagalkan CI `c49f879`).
- 7.3 (`/npr` terbuka dengan saringan Aktif): daftar NPR sudah memakai `useFilterAlamat`; nilai
  bawaan status ada di sana, dan "semua status" harus ditulis eksplisit di alamat (`?status=semua`).
  Cek lama yang butuh halaman 2 (urut No. NPR) harus memakai `?status=semua`.
- 7.4 (pintasan keyboard): pastikan tidak bentrok dengan kotak cari `CariSite` (combobox) dan dialog.
- 5.2 dan 6.x menyentuh label "Jenis Gangguan"/"Status Remote" dan penanda status: beberapa uji
  baru mencari teks label (`Pending oleh`, `Status Remote`, `Report Teknisi`); sesuaikan bila diganti.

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

## 10. Gaya kerja pengguna

- Bahasa Indonesia, santai tetapi jelas. Pengguna menjawab singkat ("lanjut langkah X").
- Laporan setiap langkah: apa yang berubah, hasil pemeriksaan dengan angka, commit yang di-push,
  status CI dan versi server, hal yang belum diuji atau menyimpang dari rencana, lalu tanya
  lanjut ke langkah berikutnya.
- Perbarui tabel "Kemajuan" di `RENCANA-PERBAIKAN-UI.md` dalam commit yang sama dengan langkahnya.
