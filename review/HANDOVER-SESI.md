# Serah terima sesi Claude Code: NPR (Network Problem Report)

Dokumen ini untuk sesi Claude Code berikutnya, supaya bisa melanjutkan tanpa membaca ulang
percakapan lama. Keadaan per 10 Desember 2026 di branch `Rev-NPR-Tyio`. Server menjalankan
commit dokumen 10 Desember yang memuat catatan ini (perbaikan UI/UX fase 1–8, 24 temuan critique
ulang, S1, dan dokumen aplikasi), dipasang otomatis (build ulang) oleh cron pembaruan; lihat bagian 6.

## 0. Mulai di sini (serah terima terakhir: 10 Desember 2026)

Tidak ada pekerjaan yang setengah jalan. Semua sudah di-commit, di-push, dan terpasang di server.
Belum ada permintaan berikutnya; tanyakan pengguna.

**10 Desember 2026: F28, F34, F35 (critique ulang) dan S1 (review 27 November) diperbaiki**
atas permintaan pengguna, commit kode `05e5c15`:
- F28: kartu Dashboard "TT Menunggu Report" membuka daftar TT (`/tt?report=menunggu`), bukan daftar
  NPR.
- F34, F35: dialog Tambah/Ubah Remote dan TT Gamas Baru hanya menggulir isiannya; tombol
  Simpan/Kirim selalu terlihat. Di HP daftar site Gamas tidak punya gulir sendiri.
- S1: NPR yang dibuka dari daftar TT memakai `/npr/<id>?asal=tt`, jadi menu sidebar dan breadcrumb
  tetap Trouble Ticket (juga setelah F5 dan di tab baru).
- Uji browser 216/216 (11 cek baru: gagal pada kode lama, lulus pada kode baru), `test:api` 61/61.
  Rincian di `HANDOVER-PERBAIKAN-UI.md` bagian 1, 5, dan 7.
- ZIP pengiriman dibuat ulang dari commit dokumen yang memuat catatan ini (nama berkas memakai hash
  `git log -1 --format=%h -- monitoring-vsat`) dan dikirim lewat percakapan. ZIP `9522adc` yang
  dikirim 8 Desember sudah usang.

Sebelumnya (7 Desember): **perbaikan (P-3) dan pengiriman source code (P-4) selesai.**

**Perbaikan UI/UX hasil critique (4 Desember 2026) selesai: fase 1–8, 31 langkah.** Critique ulang
pada 7 Desember memberi **28/40** (dari 25/40). Rincian langkah, commit, uji, penyimpangan, temuan
critique yang tersisa, dan pelajarannya ada di `review/HANDOVER-PERBAIKAN-UI.md`; rencananya di
`review/RENCANA-PERBAIKAN-UI.md`. Temuan baru yang paling penting (belum dikerjakan, menunggu
keputusan pengguna) ada di bagian 8 dokumen itu dan di bagian 7 di bawah.

**Arah sekarang (P-3, 7 Desember 2026): hanya perbaikan, tanpa fitur baru; setelah selesai, source
code dikirim ke user.** Semua perbaikan dari critique ulang sudah selesai (21 dari 44 temuan; sisanya
fitur baru atau perlu keputusan pengguna). **ZIP source code sudah dibuat, diuji, dan dikirim**
(P-4): `npr-source-9522adc.zip`, isi `monitoring-vsat/` di folder `npr/`, dikirim ke pengguna
lewat percakapan (tidak di-commit; folder scratch hilang bersama container). Penerima akan
mengunggahnya ke GitHub miliknya dan mungkin memasangnya di server sungguhan. Cara membuat ulang
dan apa yang sengaja tidak ikut ada di bagian 7 "ZIP pengiriman". Bila kode berubah lagi, buat ZIP
baru dari commit terbaru dan perbarui `monitoring-vsat/HASIL-PEMERIKSAAN.md`.

**Langkah pertama sesi baru:**

1. `git fetch origin Rev-NPR-Tyio && git status -sb`. Harus di branch `Rev-NPR-Tyio` dan sama
   dengan `origin` (sesi bisa dimulai di branch bawaan `claude/...`; lihat
   `HANDOVER-PERBAIKAN-UI.md` bagian 3 untuk cara pindah dan push).
2. `curl -s https://kp.helonoia.com/api/health`. Saat serah terima: versi = commit terakhir
   yang mengubah `monitoring-vsat/` (`git log -1 --format=%h -- monitoring-vsat`), yaitu commit
   dokumen sesudah kode `05e5c15`, karena `HASIL-PEMERIKSAAN.md` ada di `monitoring-vsat/`;
   versi adalah HEAD saat build. Commit yang hanya mengubah berkas di luar
   `monitoring-vsat/` dipasang tanpa build, jadi versinya tetap.
3. Cek CI terakhir lewat REST (alat MCP github sering gagal tersambung):
   `gh api "repos/felicidad126/tyio/actions/runs?branch=Rev-NPR-Tyio&per_page=1"`. Semua commit
   fase 1–8 dan 10 Desember hijau.
4. Tanyakan pengguna apa yang ingin dikerjakan.

**Selesai di sesi 5–7 Desember 2026:** perbaikan UI/UX langkah 3.4 sampai 7.4 dan fase 8 (commit
`b20d5b5` sampai `a5c338e`, ditambah commit dokumen). Antara lain: muat ulang otomatis 60 detik, galat di form
dan draf, Gamas Baru dengan saringan, NPR aktif per site di Gamas, SLA "Sementara", "sejak …" di TT,
kolom Status di Remote, istilah ("NPR Dibuat", "Kondisi Remote", "Site Terdampak"), NPR Aktif di atas
grafik, `Penanda` dan `Ringkasan` seragam, Open berongga, huruf 14/13/12 px, Ubah Remote dan Customer
(server dan tampilan), `/npr` dengan saringan Aktif, pintasan "/" dan "N", critique ulang (28/40)
dan perbaikan F1 (cari NPR Closed dari daftar yang tersaring Aktif), lalu F14 dan F26 (satu aturan
warna SLA bulan berjalan, penanda "NPR aktif" di Remote), lalu F6 dan F7 (waktu diperiksa di browser
sebelum dikirim, pesan wajib-isi berbahasa Indonesia di bawah isian), lalu F3 dan F4 (tanda "Gagal
memperbarui" bila muat ulang otomatis gagal, pemberitahuan tindakan baru di detail NPR), lalu F5,
F10, F11 (judul tab dan breadcrumb berisi nomor, waktu dan pelaku tindakan terakhir di daftar NPR,
daftar Aktif berurut seperti Dashboard). Lalu semua perbaikan sisa critique ulang sesuai P-3:
F16, F17, F41 (sesi utama) dan F12, F21, F22, F27, F29, F36, F37, F44 (empat sub-agent paralel,
digabung dengan cherry-pick; catatan caranya di `HANDOVER-PERBAIKAN-UI.md` bagian 3). Uji browser
205/205, `test:api` 61/61, CI hijau, versi kode terakhir terpasang di server. Lalu pengiriman
source code (P-4): dokumen aplikasi diperbarui (`9522adc`: README, PANDUAN-MULAI, PASANG-SERVER
dibuat umum, HASIL-PEMERIKSAAN), ZIP dibuat dari commit itu dan diuji dari salinan bersih (install,
build, setup, data dummy, start, uji browser 205/205, `test:api` 61/61), lalu dikirim.

**Sesi Claude lain juga push ke branch ini** (diagram laporan KP: `review/DIAGRAM-NPR.md`,
`review/gambar/diagram/`). Selalu `git fetch` sebelum mengedit dokumen bersama, terutama berkas
ini. Merge `6a7d070` pernah bentrok di berkas ini.

**Selesai di sesi 1 Desember 2026:** lampiran kode untuk laporan KP (permintaan pengguna:
"capture coding yang penting"). 31 gambar potongan kode di `review/gambar/kode/` (PNG 2x, nomor
baris asli, tanpa ligatur font), `review/LAMPIRAN-KODE-NPR.md`, dan `review/LAMPIRAN-KODE-NPR.docx`
(bagian 1: satu gambar per halaman dengan judul dan sumber, nomor memakai field SEQ Word; bagian 2:
penjelasan tiap gambar). Sumber dan skripnya di `review/kode/` (lihat bagian 8). Tidak mengubah
kode aplikasi. Diperiksa: tiap gambar dilihat, Word dikonversi ke PDF (LibreOffice) lalu diperiksa
per halaman (43 halaman A4, tiap gambar muat satu halaman).

**Selesai di sesi 28 November 2026** (diverifikasi dengan cara yang disebut):

| Commit | Isi | Bukti |
|---|---|---|
| `4369079`, `c29f139` | Panduan penggunaan untuk customer: `review/PANDUAN-PENGGUNAAN-NPR.pdf`, lalu bahasanya diperhalus sesuai kriteria H- di `REVIEW-NPR.md`. Cara memperbaruinya di bagian 7 | Isi dicocokkan dengan kode `a7db2b6`; 31 halaman diperiksa per halaman; teks PDF dipindai (tanpa email, ID akun, atau password). CI #19 dan #20 hijau, dipasang tanpa build |
| `292d819`, `ff36e24` | Skrip pembuat PDF di `review/panduan/` (`tangkap-layar.cjs`, `susun-pdf.cjs`, `diagram-alur.png`), lalu PDF dibuat ulang dengan skrip itu. Ke-23 gambar di dokumen Claude Docs diganti dengan set tangkapan layar yang sama, jadi dokumen dan PDF kini cocok. Contoh lokasi di form TT Gamas kini "Hub Jakarta" tanpa "(simulasi)" | Skrip diuji dari database baru dengan data demo (32 berkas gambar, PDF 31 halaman, folder kerja sementara selalu terhapus); hasil diperiksa per halaman. CI #22 hijau; #23 masih berjalan saat catatan ini ditulis |
| `f7b3ef7` (merge `a7db2b6`) | Batas isian tampilan dan server disamakan lewat `shared/batas.ts`: kode customer tanpa "-", Nama Lokasi ATM 150, Nama Lengkap 100, Nama Teknisi 120, Alamat/Kota/Provinsi/IP LAN/PIC punya batas di layar, lampiran tanpa WebP dan ukurannya dihitung dari berkas asli (500 KB), nama file lampiran maks. 150, TT Gamas maks. 200 site di layar, server menolak password baru yang sama dengan yang lama. Daftar Remote Terdampak di form TT Gamas tidak lagi melebarkan dialog bila nama lokasi panjang | `test:api` 51/51, uji browser 53/53, uji batas lewat API 17/17, uji browser batas 50/50 (laptop dan Pixel 7), 9 halaman tanpa geser horizontal. CI #18 hijau, terpasang otomatis (health `a7db2b6`) |

**Selesai di sesi 26–27 November 2026** (diverifikasi dengan cara yang disebut):

| Commit | Isi | Bukti |
|---|---|---|
| `8818679` dan commit sesudahnya | ZIP untuk penilai: folder database dibuat otomatis, `npm run demo` (`--jika-kosong`), README "Jalankan lokal dengan data demo", `MULAI-WINDOWS.cmd` langsung menyiapkan data demo lengkap | Dari salinan bersih (seperti ZIP GitHub): setup, demo 50 NPR, demo ulang dilewati, start di :3000, login. Uji browser 53/53, `test:api` 51/51. Berkas `.cmd` belum dicoba di Windows |
| `de98db7`, `6f8da70` | Review UI/UX paket C (rapikan kecil): warna durasi seragam dan durasi di kartu HP, Pending kosong untuk NPR Closed (daftar dan detail), "selisih … poin persen" di SLA, judul "TT Gamas", telepon PIC `tel:`, Data Site di antara Riwayat dan form di HP, "(opsional)", `aria-label` dropdown, ring fokus 2 px, angka+satuan durasi tidak terpisah, konfirmasi Batal NPR Baru, tombol × pencarian, filter Status "Aktif (belum Closed)" | Uji browser 53/53, `test:api` 51/51. Terpasang otomatis 03.55 WIB |
| `e60a767` | Bundel dipecah per halaman (`components/halaman.tsx`, chunk React terpisah, penjaga 500 KB di CI); grafik Dashboard di atas NPR Aktif | Uji browser 45/45, `test:api` 50/50. JS awal di server 652 → 420 KB (188 → 132 KB gzip). Terpasang otomatis 03.00 WIB, 3,5 menit setelah CI hijau |
| `d3299dd` | Kategori pending hanya TM dan Customer: "Belum Dikategorikan" dihapus, NPR baru Pending TM, pengingat saat pindah ke Pending Customer, migrasi `0003` | `test:api` 50/50, uji browser 42/42 (laptop dan Pixel 7). Migrasi diuji pada database buatan kode lama: SLA tidak berubah. Server: terpasang lewat agent 02.30 WIB, log "Migrasi dijalankan: 0003_pending_tm.sql", cek h–k lulus |
| `e94efc4` | `review/uji/uji-browser.cjs`; lima pemeriksaan yang tertunda | Lulus lokal, lalu lulus di server (agent, `PROMPT-DATA-DEMO.md` a–h) |
| `2086e8d` | Daftar NPR dari Dashboard: panah di "Mulai ↑"; `useUrut` dengan urutan awal yang bisa berubah | 5 cek baru gagal di kode lama, lulus di kode baru |
| `3630739` | Data demo `server/demo.ts` (isi dan `--hapus`) | Lokal: isi, tolak isi ulang, hapus, Gamas campuran. Server: terisi 00.48 WIB |
| `b00aa54` | Durasi < 1 jam dalam menit; riwayat "jam oleh nama"; Gangguan Terakhir 3 baris | 4 cek baru gagal di kode lama, lulus; dicek agent di server |
| `bc7219d` | Jarak titik "Remote Down · Pending TM" sama di kedua sisi | Diukur per huruf: dulu 8/2 px, sekarang 2/2 px |
| `fe417ad` | CI GitHub (`npr.yml`) dan pembaruan otomatis (`perbarui-otomatis.sh`), versi di `/api/health` | `uji-perbarui-otomatis.sh` 19/19; CI run #1 hijau; terpasang di server lewat agent |

**Belum terverifikasi:**

- Kembali otomatis ke commit lama saat build gagal atau tidak sehat belum pernah terjadi di
  server (hanya diuji `uji-perbarui-otomatis.sh`). Pemasangan otomatis dengan build sudah terbukti
  (`e60a767`). Bila versi di health tidak berganti 10 menit setelah CI hijau: minta agent
  menjalankan `tail -20 /var/log/npr-perbarui.log` dan `cat /var/lib/npr-perbarui/cek-terakhir`.
- Pemasangan commit dokumen di server tidak terlihat dari health (versinya tetap).
- Tampilan di HP sungguhan. Agent memakai bingkai 400 px; lokal dan CI memakai emulasi Pixel 7.

**Menunggu pengguna:**

- Kapan penilaian KP selesai. Data demo di server **dipertahankan sampai penilaian selesai**
  (keputusan pengguna 27 November, lihat P-2); baru sesudahnya dihapus (`PROMPT-DATA-DEMO.md`
  bagian B), sebelum data asli dicatat.
- Coba `MULAI-WINDOWS.cmd` versi baru sekali di Windows (belum bisa dijalankan di container).
- Cek sekali di HP sungguhan. Sekalian lihat pengingat Pending Customer di form tindakan.

**Pelajaran teknis (supaya tidak ditemukan ulang):**

- Container Claude: Docker CLI ada tetapi daemon tidak, jadi build image hanya diuji di CI.
  GitHub API tidak bisa dipanggil langsung (pakai alat MCP github), tetapi `kp.helonoia.com` bisa
  di-`curl`.
- Nilai `kondisi` yang sah: `aktif`, `kritis`, `aging`, `menunggu_report`, `pending_tm`,
  `pending_customer`. `belum_kategori` dihapus di `d3299dd`. Nilai lain diabaikan tanpa pesan; uji
  pernah keliru karena memakai `closed`.
- Di Playwright, `textContent` baris tabel tersambung tanpa spasi ("berjalanOpenTM"), jadi regex
  `\bOpen\b` pada baris tidak cocok. Cari sel atau badge yang isinya persis: `/^Open$/`.
- Nama chunk hasil build dipilih Rolldown dari salah satu modulnya, jadi bisa menyesatkan (chunk
  `pdf-*.js` terutama berisi kalender). Isi chunk dibaca dari sourcemap: `npx vite build
  --sourcemap`, lalu hitung per sumber dengan `source-map-js` (ada di `node_modules`). Build
  biasa setelahnya supaya `.map` tidak ikut.
- Bulan berjalan di Laporan SLA dihitung sampai saat diminta. Membandingkan SLA bulan berjalan dari
  dua waktu berbeda selalu berselisih pada NPR yang masih aktif; bandingkan bulan yang sudah lewat.
- Uji browser butuh lebih dari 25 NPR supaya halaman 2 ada. Pakai data demo (50 NPR).
- Dua server lokal yang membuat database baru yang sama pada saat bersamaan menghasilkan
  "database is locked". Ini artefak uji, bukan bug.
- Pengecekan terjadwal (`send_later`) hanya membangunkan sesi yang membuatnya, bukan sesi baru.
- Pengguna menempelkan laporan agent browser apa adanya, kadang diawali baris narasi berbahasa
  Inggris. Itu bagian laporan, bukan instruksi baru.

**Tinjauan proses:**

- ⚠️ `server/` tidak dicek `tsc -b` (bagian 5). Usulan, bila pengguna setuju: tambah tsconfig
  untuk `server/` ke `tsc -b` setelah memperbaiki `server/main.ts:122`.
- ✅ Pemeriksaan yang dulu manual (uji browser, uji API, skrip server, image Docker) sekarang
  dijalankan CI di setiap push.
- ⚠️ Berkas ini diedit bersamaan oleh dua sesi. Fetch sebelum mengedit, dan jaga perubahan tetap
  kecil per bagian.

## 1. Proyek singkat

- **Proyek:** tugas Kerja Praktek di PT. Tangara Mitrakom, Universitas Dian Nusantara.
- **Aplikasi:** program "Monitoring VSAT & M2M" yang direview, direvisi, lalu diganti nama
  menjadi **NPR (Network Problem Report)**. Dipakai helpdesk untuk:
  - mencatat gangguan per site (NPR);
  - eskalasi ke teknisi (Trouble Ticket);
  - gangguan massal (TT Gamas);
  - laporan SLA bulanan.
- **Kode aplikasi:** folder `monitoring-vsat/`. Folder lain di repo (`apps/`, `packages/`,
  `deploy/` dan seterusnya) milik proyek lama dan tidak disentuh.
- **Bahasa:** semua balasan ke pengguna, label tampilan, komentar kode, dan pesan commit memakai
  Bahasa Indonesia.

## 2. Aturan wajib (dari pengguna)

1. **Branch:**
   - Kerjakan hanya di branch `Rev-NPR-Tyio`; server memasang dari branch ini.
   - `main` hanya disamakan dengan `Rev-NPR-Tyio` lewat merge (lalu push ke `main`) bila pengguna
     memintanya (P-5). Jangan membuat pull request.
   - Jangan mengubah branch lain.
2. **Data rahasia:** repo ini publik.
   - Jangan menulis password, isi cookie, atau ID database asli di kode, dokumen, atau prompt.
     ID D1 di `wrangler.jsonc` sengaja diisi `ISI_ID_DATABASE`.
   - Nama asli tidak ditulis. Nickname "mimin" boleh dipakai.
3. **Server pemilik:**
   - Jangan menyentuh container atau situs lain: `npr-prod-*`, `tyio-staging-*`,
     `mengundang-*`, helonoia.com, invitation.helonoia.com, npr.helonoia.com,
     revnpr.helonoia.com.
   - Jangan pernah menjalankan `docker compose down -v` dan jangan menghapus volume.
4. **Setelah setiap kelompok perubahan:**
   - Jalankan pemeriksaan di bagian 5.
   - Uji di browser pada lebar laptop dan HP.
   - Laporkan hasilnya apa adanya, termasuk yang gagal.
   - Commit dengan pesan berbahasa Indonesia, lalu push ke `Rev-NPR-Tyio`.
5. **Tampilan:**
   - Hindari tampilan "AI slop": tanpa gradien ungu, tanpa banyak teks di tengah, tanpa sudut
     membulat seragam di mana-mana, tanpa font Inter, tanpa tanda pisah panjang (—) di judul.
   - Huruf awal besar, sisanya kecil ("Tanggal mulai", bukan "TANGGAL MULAI").
   - Tata letak harus rapi dan konsisten: kolom tabel tidak bergeser saat filter diganti.
6. **Perubahan tampilan tidak boleh mengubah fitur,** kecuali pengguna memintanya.

## 3. Keputusan yang sudah diambil

| Kode | Keputusan |
|---|---|
| D-1 b | Label akademik hanya di halaman Login |
| D-3 c | Akun per orang (admin dan helpdesk), bukan akun bersama |
| D-4 b | HP didukung: menu ☰ dan daftar berubah menjadi kartu |
| D-7 b | PDF TT dan Gamas memakai kop, tabel, dan tanda tangan |
| D-8 a | Label berbahasa Indonesia |
| T-5 | Tanpa `react-router`; alamat per halaman memakai History API |
| T-6 | Temuan di luar D-1…D-8 tidak dikerjakan |
| K-06 | Awalnya tidak dikerjakan (T-4). Akhirnya dikerjakan atas permintaan pengguna (commit `9741ddc`) |
| UI | Opsi a: Tailwind 3.4 + shadcn/ui, dipindah dari prototipe `redesain-npr/` |
| P-2 | 27 November 2026. Data demo dibutuhkan sampai penilaian KP selesai. Di server: dibiarkan apa adanya (tidak disegarkan, termasuk tindakan percobaan tim) dan tidak dihapus sampai penilaian selesai; data asli belum dicatat selama itu. Konsekuensi yang sudah dijelaskan ke pengguna: grafik "NPR Masuk per Hari" (7 hari) kosong mulai sekitar 4 Desember bila tidak ada NPR baru, dan durasi NPR aktif terus bertambah. Di ZIP: `MULAI-WINDOWS.cmd` langsung menyiapkan mode server Node dengan data demo lengkap (lihat bagian 7) |
| P-1 | 27 November 2026, menggantikan X-02 bagian kategori. Pending hanya **Pending TM** (provider) dan **Pending Customer**. NPR baru langsung Pending TM, karena web ini milik TM. Pending Customer hanya bila penyebabnya di luar jaringan dan ada bukti pengecekan teknisi, mis. arah antena terhalang gedung atau pohon. Bukti cukup diingatkan di form, tidak diwajibkan sistem. Aturan SLA tetap: hanya NPR dengan TT Maintenance. "Reposisi Antena" yang biasa diajukan customer cukup ditulis di catatan, tidak jadi pilihan baru |

| K-1–K-6 | 4 Desember 2026, untuk perbaikan UI/UX hasil critique (`RENCANA-PERBAIKAN-UI.md`). K-1: isian pertama NPR Baru berupa kotak cari site; Customer dan Jarkom terisi dari site. K-2: NPR Aktif di atas grafik di Dashboard (membalik `e60a767`). K-3: ukuran huruf 14/13/12 px. K-4: F6, F25, F36 ikut dikerjakan (Ubah Remote/Customer, daftar NPR dibuka dengan saringan Aktif, pintasan keyboard). K-5: tanpa migrasi; menonaktifkan remote ditunda. K-6: Site ID, customer pemilik remote, dan kode customer tidak bisa diubah |

| P-3 | 7 Desember 2026. Tidak menambah fitur baru; yang dikerjakan hanya perbaikan aplikasi NPR. Setelah perbaikan selesai, source code dikirim ke user. Daftar perbaikan yang tersisa dan persiapan pengiriman ada di `HANDOVER-PERBAIKAN-UI.md` bagian 8 |
| P-5 | 7 Desember 2026, menggantikan aturan "jangan merge ke `main`". Atas permintaan pengguna, `Rev-NPR-Tyio` digabung ke `main` (commit merge, isi `main` sama dengan `Rev-NPR-Tyio`) dan di-push, supaya halaman repo dan "Download ZIP" GitHub memakai versi terbaru. Pengembangan tetap di `Rev-NPR-Tyio`; `main` disamakan lagi hanya bila pengguna meminta. Workflow lama `ci.yml` berjalan di `main` dan gagal di langkah Lint sejak PR #20: `pnpm lint` proyek lama ikut membaca `monitoring-vsat/eslint.config.js` dan tidak menemukan `eslint-plugin-react-hooks`. Tidak diperbaiki (proyek lama, di luar P-3); `npr.yml` hanya untuk `Rev-NPR-Tyio` |
| P-4 | 7 Desember 2026, pengiriman source code. Penerima mengunggahnya ke GitHub miliknya sendiri, butuh ZIP, dan nanti mungkin memasang di server sungguhan. Isi: ZIP dari commit terakhir, isi `monitoring-vsat/` saja (folder `npr/`), tanpa dua skrip pembaruan otomatis server ini; data dummy lewat `npm run demo`. Panduan PDF tidak disertakan. HASIL-PEMERIKSAAN.md, PANDUAN-MULAI.md, dan PASANG-SERVER.md diperbarui (PASANG-SERVER.md dibuat umum) |

Rincian keputusan ada di `review/RENCANA-REVISI.md` (D-, T-, P-) dan `review/RENCANA-PERBAIKAN-UI.md`
(K-). Temuan review ada di `review/REVIEW-NPR.md`.

## 4. Peta kode `monitoring-vsat/`

### Tampilan

| Berkas | Isi |
|---|---|
| `src/App.tsx` | Kerangka aplikasi: cek sesi `/api/me`, sidebar, laci menu HP, breadcrumb, menu akun, judul tab, `go()`, `gantiParam()`, `kirim()`, dan Back/Forward browser |
| `src/lib/alamat.ts` | Pemetaan alamat ↔ halaman (lihat tabel di bawah) |
| `src/lib/app.ts` | `AppCtx` dan `useApp()`: `page`, `param`, `go`, `gantiParam`, `user`, `api`, `versi`, `kirim`, `sibuk`, `galat` |
| `src/lib/tipe.ts` | Tipe data API, helper `keIso`, `sekarangWib`, `unduhCsv` (aman dari formula injection) |
| `src/pages/` | Satu berkas per halaman: `Login`, `GantiPassword`, `Dashboard`, `Npr` (daftar, baru, detail), `Tiket`, `Gamas`, `Sla`, `Master` (Customer, Remote), `Pengguna` |
| `src/components/halaman.tsx` | Halaman yang dimuat terpisah (`React.lazy`), `useUnduhSemuaHalaman` (unduh halaman lain 2 detik setelah login, saat senggang), `MemuatHalaman`, dan `BatasHalaman` (berkas halaman hilang: muat ulang sekali, lalu pesan dengan tombol Muat ulang) |
| `src/components/tabel.tsx` | Pola tabel bersama: `Toolbar`, `BarisRingkasan`, `KepalaUrut`, `useUrut`, `urutkan`, helper tanggal |
| `src/components/tanggal.tsx` | `TanggalInput` (ketik dd/mm/yyyy atau pilih dari kalender) dan `WaktuInput` (tanggal + jam 24 jam, WIB) |
| `src/components/ui/` | Komponen shadcn/ui |
| `src/useMuat.ts` | `useMuat(path, api, versi)`: memuat ulang data saat `versi` naik setelah simpan |

Alamat per halaman (`src/lib/alamat.ts`):

| Halaman | Alamat |
|---|---|
| Dashboard | `/` |
| Daftar NPR | `/npr`, atau `/npr?kondisi=…` dari kartu Dashboard |
| NPR baru, detail NPR | `/npr/baru`, `/npr/:id` |
| Trouble Ticket | `/tt` |
| TT Gamas | `/gamas`, `/gamas/:id` |
| Laporan SLA | `/sla?bulan=YYYY-MM` |
| Customer | `/customer` |
| Remote | `/remote?customer=:id` |
| Pengguna | `/pengguna` |

Filter yang ikut di alamat dibaca langsung dari `param`, tidak disimpan di state terpisah.
Menggantinya memakai `gantiParam()`, yang memakai `replaceState` sehingga tidak menambah
riwayat Back.

### Server

| Berkas | Isi |
|---|---|
| `worker/` | API (Cloudflare Workers + D1): `index.ts` (rute), `baca.ts` (query baca), `domain.ts` (hitung SLA), `pengguna.ts` (akun), `sandi.ts` |
| `server/` | Server Node 22 untuk Docker: `main.ts` memakai `node:sqlite` lewat `d1.ts`. Alamat non-API dikirimi `index.html`. Juga `setup.ts`, `cadangan.ts`, `migrasi.ts`, `demo.ts` (data demo, lihat bagian 7) |
| `shared/` | Dipakai tampilan dan server: `waktu.ts` (tanggal dan bulan WIB) dan `batas.ts` (semua batas isian; ubah angka di sini saja, jangan menulis angka batas langsung di halaman atau di `worker/`) |
| `migrations/` | Migrasi database. `0003_pending_tm.sql` (kategori kosong menjadi TM) adalah yang terbaru |
| `scripts/` | `setup.mjs`, `test-api.mjs`, `perbarui-otomatis.sh` (pembaruan otomatis di server, lihat bagian 6) dan ujinya `uji-perbarui-otomatis.sh` |

Catatan perilaku:
- **Data per halaman:**
  - Daftar NPR dipaging, disaring, dan diurutkan di server (`KOLOM_URUT` di `worker/baca.ts`).
  - TT, Gamas, SLA, data master, dan Pengguna diambil utuh (maksimal 500 baris), lalu
    disaring, diurutkan, dan dipaging di browser.
- **Setiap POST wajib mengirim header `Origin`** (cek CSRF). `curl` tanpa `Origin` akan
  ditolak dengan 403.

## 5. Perintah pemeriksaan

**CI GitHub:** `.github/workflows/npr.yml`, job **"Periksa NPR"**, berjalan di setiap push ke
`Rev-NPR-Tyio`. Isinya: `tsc -b`, lint, Prettier (`src`, `server`, `review/uji`), shellcheck dan
`uji-perbarui-otomatis.sh`, build (gagal bila ada berkas JS tampilan di atas 500 KB), server uji
dengan data demo, `uji-browser.cjs`, `test:api`, lalu build image Docker dan cek `/api/health`. Ringkasan hasil uji ada di halaman run. Setelah push,
cek hasilnya (alat MCP github sering gagal tersambung; `gh api` REST berfungsi, lihat
`HANDOVER-PERBAIKAN-UI.md` bagian 3 untuk loop cek CI dan versi). Server hanya memasang commit
yang job ini lulus, jadi **jangan mengganti nama job** tanpa mengganti `NAMA_CEK` di
`perbarui-otomatis.sh`. Workflow proyek lama `ci.yml` dimatikan untuk branch ini lewat
`branches-ignore`; dulu selalu gagal di branch ini karena memeriksa proyek lama. Run pertama
(commit `fe417ad`, 27 November 2026) lulus dalam 2 menit 40 detik: uji browser 38/38, `test:api`
49/49, image Docker sehat dengan versi commit. Sejak `6f8da70`: uji browser 53/53, `test:api` 51/51.
Sejak `a617a82` (7 Desember 2026, akhir perbaikan UI/UX fase 1–7): uji browser 159/159,
`test:api` 60/60. Sejak `f82c88d` (7 Desember, perbaikan F1 critique ulang): uji browser
161/161, `test:api` 60/60. Sejak `795c605` (F14, F26): 164/164. Sejak `f05db06` (F6, F7): 168/168.
Sejak `bebda6a` (F3, F4): 170/170. Sejak `a5c338e` (F5, F10, F11): 173/173. Sejak `03c7f88`
(kelompok perbaikan P-3: F12–F44): uji browser 205/205, `test:api` 61/61. Sejak `05e5c15`
(10 Desember, F28, F34, F35, S1): uji browser **216/216**, `test:api` **61/61**.

Pemeriksaan yang sama bisa dijalankan lokal dari folder `monitoring-vsat/`:

```bash
npx tsc -b && npm run lint && npx prettier --check src server worker scripts ../review/uji
npm run build && npm run build:server
npm run setup                     # database lokal wrangler
TEST_BASE_URL=http://127.0.0.1:3100 TEST_USERNAME=<admin> TEST_PASSWORD=<sandi> npm run test:api   # harus 61/61
```

Server lokal untuk uji, dengan database uji yang terpisah:

```bash
DB_PATH=<folder-uji>/npr.sqlite NPR_ADMIN_USERNAME=uji-admin NPR_ADMIN_NAMA="Admin Uji" \
  NPR_ADMIN_PASSWORD=<sandi-uji> node dist/server/setup.js
DB_PATH=<folder-uji>/npr.sqlite PORT=3100 HOST=127.0.0.1 node dist/server/main.js
```

**Uji browser** memakai Playwright (Chromium sudah terpasang, `require('playwright')`).
- **Lebar layar:** laptop 1366×820, HP perangkat "Pixel 7".
- **Skrip uji di `review/uji/`** (akun diambil dari variabel lingkungan, sama seperti `test:api`):

  ```bash
  DB_PATH=<folder-uji>/npr.sqlite node dist/server/demo.js   # data demo, sebelum test:api
  TEST_BASE_URL=http://127.0.0.1:3100 TEST_USERNAME=<admin> TEST_PASSWORD=<sandi> \
    UJI_OUT=<folder-hasil> node ../review/uji/uji-browser.cjs   # harus 216/216
  ```

  `uji-browser.cjs` memeriksa urut No. NPR dan Status, filter `kondisi` (termasuk urutan dan
  panah saat dibuka dari Dashboard), link `/npr/<id>` di tab baru dan tanpa sesi, PDF TT dan
  Gamas, `/sla?bulan=…` lalu F5, durasi di bawah 1 jam, riwayat "jam oleh nama", kolom
  Gangguan Terakhir di Remote (1920 px), kategori pending hanya TM atau Customer beserta
  pengingat Pending Customer (laptop dan HP, form tidak dikirim), NPR Aktif di atas grafik
  Dashboard (1366 dan 1920 px, dibalik di langkah 6.1), berkas halaman yang hilang (chunk SLA diblokir: unduhan latar tidak
  memuat ulang, membuka halaman memuat ulang sekali lalu pesan), paket C review UI/UX (warna
  durasi, filter Aktif, tombol × pencarian, konfirmasi Batal, `tel:` PIC, dropdown bernama, Pending
  kosong di NPR Closed, durasi di kartu HP, Data Site di HP), serta kartu di HP. Tangkapan layar
  dan PDF disimpan di `UJI_OUT`. Durasi memakai spasi tak terpisah (`\u00a0`) antara angka dan
  satuan; di regex uji pakai `\s`, bukan spasi biasa.
  Sejak perbaikan UI/UX (5–7 Desember 2026) skrip ini juga memeriksa setiap langkah fase 1–7; daftar
  fungsinya di `HANDOVER-PERBAIKAN-UI.md` bagian 5. **Selalu pakai database baru dengan data demo
  untuk setiap putaran**, jalankan `uji-browser.cjs` dulu baru `test:api`, dan buka daftar NPR yang
  butuh NPR Closed atau halaman 2 dengan `/npr?status=semua` (sejak 7.3 `/npr` menyaring Aktif).
- **Hasil terakhir (10 Desember 2026, `05e5c15`, F28, F34, F35, S1):**
  - `uji-browser.cjs` 216/216 di atas data demo, tanpa galat konsol, lalu `test:api` 61/61.
    CI "Periksa NPR" hijau untuk setiap commit fase 1–7.
  - Uji lengkap dan uji alamat sesi lalu (31/32 dan 21/21) skripnya hilang bersama container.
    Sebagian besar isinya sekarang tercakup di `uji-browser.cjs`.
- **Folder `server/` tidak dicek `tsc -b`** (tidak ada di tsconfig mana pun, hanya di-build
  Vite). Cek manual dengan tsconfig sementara (`types: ["node"]` + `worker-configuration.d.ts`,
  include `server`, `worker`, `shared`). Satu galat lama: `server/main.ts:122` (3 argumen ke
  `worker.fetch`). Tidak mengganggu build.
- **Catatan menulis skrip uji:**
  - Menu sidebar dan breadcrumb sekarang berupa `<a>`, bukan `<button>`.
  - Toast sonner yang terbaru ada di urutan pertama (`.first()`).
  - Galat 401 di konsol saat cek sesi atau saat salah password memang wajar.

## 6. Server produksi

- **Alamat:** https://kp.helonoia.com, lewat reverse proxy aaPanel ke `127.0.0.1:3000`.
- **Container:** `npr-kp-app-1`.
- **Folder:** `/opt/monitoring-vsat`, dengan `docker-compose.yml` di `monitoring-vsat/`.
- **Volume data:** `npr-kp_npr-data`, dipasang di `/data`. Cadangan disimpan di `/data/cadangan/`.
- **Commit yang berjalan:** `071b34a` (kode `03c7f88` ditambah dokumen), sehat, terpasang
  otomatis 7 Desember 2026; sebelumnya `0227d88` (kode `03c7f88`), `a5c338e` (F5, F10, F11),
  `bebda6a` (F3, F4), `f05db06` (F6, F7), `795c605` (F14,
  F26), `f82c88d` (F1). Semua commit perbaikan UI/UX
  5–7 Desember dipasang otomatis oleh cron, sekitar 3–6 menit setelah CI hijau, tanpa migrasi.
  Sebelumnya `6f8da70` dipasang otomatis 27 November 2026 pukul 03.55 WIB. Pemasangan otomatis
  dengan build pertama: `e60a767` pukul 03.00 WIB. Sebelumnya `dc554a4`
  dipasang manual lewat agent pukul 02.30 WIB karena migrasi `0003` (cadangan
  `npr-20261127-0230.sqlite`).
- **Cek dari sesi Claude:** `curl -s https://kp.helonoia.com/api/health` bisa dijalankan dari
  container Claude dan menampilkan `{"ok":true,"versi":"<commit>"}`. Commit yang hanya mengubah
  dokumen dipasang tanpa build, jadi versinya tetap commit build terakhir.
- **Data:** berisi **data demo sementara** sejak 27 November 2026 pukul 00.48 WIB, dicatat atas
  nama akun admin "mimin": 6 customer, 20 remote, 50 NPR, 19 TT, 4 Gamas. Belum ada data asli.
  Cadangan kosong sebelum demo: `npr-20261127-0048-sebelum-demo.sqlite`. Data demo
  **dipertahankan sampai penilaian KP selesai** (P-2), lalu dihapus (`review/PROMPT-DATA-DEMO.md`
  bagian B) sebelum data asli mulai dicatat.
- **Sudah dicoba pengguna lain:** sejak 27 November pukul 01.02 WIB, akun helpdesk lain menambah
  tindakan di NPR demo dan menutup satu NPR demo. Itu wajar untuk masa percobaan. Semua
  NPR di site demo, termasuk tindakan mereka, ikut terhapus oleh `--hapus`. NPR yang dicatat di
  customer asli tidak ikut terhapus, tetapi nomornya akan melanjutkan nomor demo
  (mis. `NPR/2026/11/0027`), bukan mulai dari 0001.
- **Cara pembaruan:** Claude tidak punya akses langsung ke server.
  - **Otomatis** (dipasang sekali lewat `review/PROMPT-PASANG-CD.md`): cron aaPanel menjalankan
    `scripts/perbarui-otomatis.sh` tiap 5 menit. Commit baru yang job "Periksa NPR"-nya lulus
    dipasang: cadangan, `git merge --ff-only`, build dengan `NPR_VERSI`, lalu `/api/health` harus
    menunjukkan commit baru. Bila tidak sehat, server kembali ke commit lama dan commit itu tidak
    dicoba lagi. Log: `/var/log/npr-perbarui.log`; tanda cron hidup:
    `/var/lib/npr-perbarui/cek-terakhir`; jeda: berkas `/var/lib/npr-perbarui/jeda`.
  - **Manual lewat agent browser** (`review/PROMPT-PERBARUI-SERVER.md`) hanya untuk perubahan
    besar: `migrations/`, `schema.sql`, `Dockerfile`, `docker-compose.yml`, atau pesan commit
    berisi `[manual]`. Tambahkan di bawah prompt apa yang berubah dan apa yang dicek.
  - **Pembaruan manual terakhir: `d3299dd`** (migrasi `0003`), selesai 27 November 2026 pukul
    02.30 WIB. Log server mencatat "Commit dc554a4 berisi perubahan besar … Perlu pembaruan lewat
    agent browser", jadi aturan perubahan besar terbukti bekerja. Agent memakai
    `PROMPT-PERBARUI-SERVER.md` ditambah catatan khusus: cek baris "Migrasi dijalankan" di
    `docker compose logs app`, lalu cek tampilan yang berubah. Pola ini bisa dipakai lagi untuk
    migrasi berikutnya.
  - **Status pemasangan otomatis:** terpasang 27 November 2026 sekitar pukul 01.55 WIB. Tugas
    cron aaPanel "NPR pembaruan otomatis" (Shell Script, tiap 5 menit, user root). Cron terbukti
    berjalan (`cek-terakhir` 02.00.01 WIB). Crontab juga berisi tugas lain (aaPanel dan pihak
    lain); jangan diubah.
  - **Jam server memakai UTC+8**, jadi waktu di daftar Cron aaPanel tampil satu jam lebih maju
    daripada WIB. Log skrip, `cek-terakhir`, dan nama cadangan tetap memakai WIB.
- **Reset password akun** (pengguna mengetik sendiri password barunya):

  ```bash
  cd /opt/monitoring-vsat/monitoring-vsat
  docker compose exec app node dist/server/setup.js --reset-password
  ```

## 7. Yang belum selesai atau perlu dicek

**Dari perbaikan UI/UX (5–7 Desember 2026).** Daftar lengkap di `HANDOVER-PERBAIKAN-UI.md` bagian 7
(belum diuji) dan bagian 8 (temuan critique ulang). Yang terpenting:
- Critique ulang (28/40) menemukan 44 temuan; 24 sudah diperbaiki (F1, F3, F4, F5, F6, F7, F10,
  F11, F12, F14, F16, F17, F21, F22, F26, F27, F28, F29, F34, F35, F36, F37, F41, F44). Sisanya
  fitur baru (tidak dikerjakan, P-3), termasuk P1 F2 (site dalam Gamas aktif tidak diberi tanda di
  NPR), perlu keputusan pengguna (F8, F39), bertentangan dengan keputusan (F19, F24, F25, F33), atau
  perbaikan kecil P3 yang belum diminta (F20, F23, F30, F31, F32, F40, F42, F43). Rinciannya di
  `HANDOVER-PERBAIKAN-UI.md` bagian 8 dan 11.
- Panduan PDF (`PANDUAN-PENGGUNAAN-NPR.pdf`) masih versi 28 November dan tidak ikut dikirim (P-4).
- `MULAI-WINDOWS.cmd` belum pernah dijalankan di Windows sungguhan.
- `PROMPT-UJI-BROWSER.md` sudah disesuaikan dengan `03c7f88`, tetapi alur lengkapnya belum dijalankan
  ulang oleh agent browser.
- Tampilan di HP sungguhan belum dilihat (hanya emulasi Pixel 7).

Pemeriksaan berikut dulu tertunda karena data di server masih kosong. Semuanya sudah lulus di
server lokal (`uji-browser.cjs`) dan **di kp.helonoia.com dengan data demo** (laporan agent
browser 27 November 2026, pemeriksaan a–h `PROMPT-DATA-DEMO.md`, tanpa error konsol):
- urutan kolom "No. NPR" (naik, turun, dan halaman 2 melanjutkan urutan);
- Unduh PDF TT dan PDF Gamas (dari daftar, detail, dan kartu HP; isi PDF dicek: kop, tabel,
  tanda tangan);
- kartu NPR di HP;
- link `/npr/<id>` dibuka di tab baru, juga tanpa sesi (setelah login langsung ke NPR itu);
- `/sla?bulan=…` lalu F5.

Sisa: tampilan HP di server dicek agent di bingkai selebar 400 px, bukan HP sungguhan. Di lokal
sudah lulus dengan emulasi Pixel 7. Pengguna disarankan mengecek sekali di HP sungguhan.

Sudah diperbaiki atas permintaan pengguna: daftar NPR dari Dashboard (`/npr?kondisi=…`) tanpa
urutan yang dipilih tetap terlama dulu, tetapi panahnya sekarang di "Mulai ↑" (dulu "No. NPR ↓"),
dan pilihan urutan di HP tertulis "Mulai Gangguan, Terlama". `useUrut` sekarang memakai urutan
awal selama pengguna belum memilih, dan urutan awal itu boleh berubah. Sekalian membereskan bug
lama: dulu "No. NPR terbaru" tidak bisa dipilih selama filter Dashboard aktif. Server masih
menerima `urut=terlama` supaya tab lama yang belum dimuat ulang tidak rusak.

Juga atas permintaan pengguna (tangkapan layar kolom Gangguan Terakhir):
- `lama()` di `components/npr.tsx` menulis durasi di bawah 1 jam dalam menit ("48 menit"),
  bukan "0 jam". Berlaku di Dashboard, daftar dan detail NPR, Gamas, dan Remote.
- Tanda "·" tetap dipakai di antara label pendek, tetapi tidak lagi tepat setelah jam
  ("11.09 ·" terbaca seperti salah ketik; strip terbaca seperti rentang waktu):
  - riwayat NPR dan Gamas: "22 Nov 2026, 21.02 oleh Admin Uji";
  - Gangguan Terakhir di Remote: jam dan "Selesai dalam …" / "Masih aktif" (oranye) di baris
    sendiri.
  - Baris status riwayat NPR "Remote Down · Pending TM" sekarang satu teks, sehingga jarak kiri
    dan kanan titik sama (dulu 8 px dan 2 px karena jarak flex).

**Data demo** (`server/demo.ts`, atas permintaan pengguna, keputusan: di server, sementara,
nama bank fiktif):
- `node dist/server/demo.js` mengisi 6 customer bank fiktif (Swastamita, Lembayung, Pramudita,
  Baskara, Sagara, Jenggala), 20 remote, 50 NPR (40 Closed, 4 Eskalasi, 4 Pending, 2 Open),
  19 TT, dan 4 Gamas sejak awal bulan lalu.
- Data masuk lewat `domain()` yang sama dengan API. `Date.now` dimundurkan ke waktu tiap
  kejadian, jadi nomor mengikuti bulan kejadian (gangguan Oktober = `NPR/2026/10/…`).
- Menolak berjalan bila sudah ada NPR atau Gamas. Mencadangkan database lebih dulu.
  `--jika-kosong` melewatinya tanpa galat (kode keluar 0); dipakai `MULAI-WINDOWS.cmd`.
- `npm run demo` = `node dist/server/demo.js`. Folder database dibuat otomatis oleh
  `DatabaseD1` (`server/d1.ts`, `8818679`); dulu `setup:server` gagal di salinan baru dari ZIP
  karena `data/` belum ada. CI sengaja memakai folder database yang belum ada.
- **ZIP untuk penilai** (`https://github.com/felicidad126/tyio/archive/refs/heads/Rev-NPR-Tyio.zip`,
  repo publik, tanpa login): aplikasi di folder `monitoring-vsat/`. `MULAI-WINDOWS.cmd`
  (CRLF) mengecek Node.js 22.13+, `npm install` dan build bila belum ada, `setup:server` (akun
  admin saat pertama), `npm run demo -- --jika-kosong`, membuka http://127.0.0.1:3000, lalu
  `npm start`. Tiap langkahnya diuji di Linux dari salinan bersih; berkas `.cmd`-nya sendiri
  belum dijalankan di Windows. Mode pengembang (`npm run setup` + `npm run dev`, port 5173)
  memakai database Cloudflare lokal terpisah yang hanya berisi 3 bank dan 6 site.
- **ZIP pengiriman (P-4, 7 Desember 2026):** berbeda dari ZIP penilai di atas, isinya hanya
  aplikasi, siap dijadikan repo sendiri. Dibuat dari commit terakhir (folder teratas `npr/`):

  ```bash
  C=$(git rev-parse --short=7 HEAD); K=<folder-kerja>; mkdir -p $K/isi
  git archive --format=tar --prefix=npr/ HEAD:monitoring-vsat | tar -x -C $K/isi
  rm $K/isi/npr/scripts/perbarui-otomatis.sh $K/isi/npr/scripts/uji-perbarui-otomatis.sh
  (cd $K/isi && zip -qr -X ../npr-source-$C.zip npr)
  ```

  Dua skrip itu dibuang karena terikat ke repo ini (`REPO_DIR/monitoring-vsat`, branch
  `Rev-NPR-Tyio`, job "Periksa NPR"); PASANG-SERVER.md memakai pembaruan manual. `MULAI-WINDOWS.cmd`
  tetap CRLF (tersimpan begitu di git). Diuji dari salinan bersih: `npm install`, build,
  `setup:server`, `npm run demo`, `npm start` di port lain, lalu `uji-browser.cjs` dan `test:api`
  terhadap server itu. `npr-source-9522adc.zip` (400 KB, 89 berkas) dikirim ke pengguna lewat
  percakapan, tidak di-commit.
- `--hapus` menghapus data demo saja (dikenali dari kode + nama customer demo), menyetel ulang
  penghitung nomor, dan membiarkan akun serta data lain. Gamas campuran hanya kehilangan site
  demonya. Dijalankan di server setelah penilaian KP selesai, sebelum data asli dicatat (P-2).
- `review/uji/isi-data-uji.mjs` dihapus karena sudah digantikan `demo.js`.

`REVIEW-NPR.md` (baris 230 dan 628) masih memuat password demo lama dari kode asli, sebagai
bukti temuan. Pengguna sudah memastikan akun di server tidak memakai password itu (27 November
2026), jadi teksnya dibiarkan. Tidak perlu ditanyakan lagi.

Catatan lain yang terbuka (dikerjakan hanya bila diminta):
- Pengguna boleh melihat isi cadangan pukul 14:51 bila ingin memastikan customer dan remote yang
  hilang antara 14:51 dan 18:09. Kemungkinan besar itu data uji yang sengaja dihapus.
- Tanda "—" untuk sel kosong di tabel masih dipakai. Ganti bila pengguna menganggapnya AI slop.
- Di lebar laptop (< 1536 px) panel "Pihak yang Ditunggu" tetap di bawah tabel NPR Aktif. Di
  layar lebar ia sejajar dengan grafik. Pindahkan ke atas bila pengguna meminta.
- Proxy aaPanel untuk kp.helonoia.com menimpa `Cache-Control` berkas `/assets/` menjadi
  `max-age=60` tanpa ETag (aplikasi mengirim `max-age=31536000, immutable`). Browser mengunduh
  ulang JS setiap lewat 60 detik. Perbaikannya di pengaturan situs aaPanel (cache/expires reverse
  proxy), lewat agent, bila pengguna setuju.
- Dokumen diagram laporan KP sudah disesuaikan dengan kategori pending dan pemuatan halaman
  (`9da89d7`). `PROMPT-UJI-BROWSER.md` ditulis ulang sesuai tampilan sekarang (label, kategori
  pending, alamat per halaman, HP); semua langkahnya sudah dicoba di server lokal berisi data demo.
  Kotak Pending di detail NPR Closed sudah diperbaiki (`6f8da70`). Prompt itu belum memuat
  langkah untuk perubahan paket C (filter Aktif, tombol ×, konfirmasi Batal, `tel:`).

**Review UI/UX 27 November 2026** (dari pengguna, akun Admin, desktop ±1500 px dan HP 375 px).
Semua temuan Tinggi sudah dicocokkan dengan kode dan memang ada. Pengguna memilih paket C saja.
Paket A dan B kemudian tercakup oleh perbaikan UI/UX 4–7 Desember (T4 langkah 1.1, T1 langkah
2.2, T2 langkah 3.1–3.2, T3 langkah 3.3), dan S1 diperbaiki 10 Desember (`05e5c15`). Dari
paket D, R2 tercakup langkah 2.1, R7 langkah 6.4, S6 langkah 1.3. Kolom Status di bawah adalah
keadaan 27 November:

| Paket | Temuan | Status |
|---|---|---|
| A. Data benar | T4: tab Close masih menampilkan Status Remote dan "Pending oleh", "Kembali Online" terisi jam sekarang, tombol generik "Simpan Tindakan", catatan info di bawah; tab Eskalasi masih menampilkan pilihan Pending lama (server tetap menyimpan TM). T1: NPR Baru tidak memperingatkan site yang masih punya NPR aktif (`npr_aktif` sudah ada di data remote) | Belum. **Jangan** ikuti saran "setel Status Remote ke normal/online" saat Close: nilai itu menimpa kolom Gangguan NPR. Lebih tepat sembunyikan |
| B. Navigasi | T3: baris tabel `<tr onClick>`, tidak bisa buka tab baru atau dipakai keyboard (pakai pola `<a>` seperti sidebar). T2: filter, cari, urutan, halaman hilang saat Back (hanya `?kondisi=` di alamat; `param` hanya satu nilai). S1: buka TT pindah ke menu NPR | Belum |
| C. Rapikan kecil | S4, S5 sebagian, R3, R4, R5, R6, R8, R9, R10 | Selesai (`de98db7`, `6f8da70`). R8 tooltip site Gamas sudah ada sebelumnya |
| D. Fitur baru | S2 (hubungan NPR–Gamas–Remote), S3 (rincian SLA per site; catatan "belum dihitung SLA" di NPR tanpa TT), S6 (satukan cara menutup NPR dan Gamas), R1 (skeleton), R2 (cari Site ID di NPR Baru), R7 (huruf 12 → 13–14 px) | Belum; bahas satu per satu |

Catatan dari review yang sengaja tidak diikuti: "17,29% di bawah target" salah hitung (selisih
poin persen, bukan persen), jadi ditulis "selisih 17,29 poin persen". Kolom "Pending" tetap
bernama Pending (istilah kerja pengguna, keputusan P-1). Status bahasa Inggris (Open, Pending,
Closed) vs Gamas "Ditangani" belum diubah (D-8: istilah kerja tetap).

**Panduan penggunaan untuk customer** (`review/PANDUAN-PENGGUNAAN-NPR.pdf`, dibuat 28 November
2026 atas permintaan pengguna untuk transfer knowledge):

- **Isi:** 12 bagian dan daftar istilah (login, tampilan, alur kerja, Dashboard, NPR, TT, TT
  Gamas, Laporan SLA, Customer dan Remote, Pengguna, tanya jawab dan perintah pengelola server).
  A4, 31 halaman, 23 tangkapan layar, satu diagram alur. Sesuai kode `a7db2b6`.
- **Sumber teks:** dokumen Claude Docs "Panduan Penggunaan NPR" di akun pengguna (privat; cari
  lewat daftar artifact, edit lewat konektor Claude Docs). Diagram alur adalah widget di dokumen
  itu. Ubah teks di dokumen dulu, lalu buat ulang PDF-nya.
- **Membuat ulang PDF:** jangan pakai ekspor PDF konektor Docs: ke-23 gambar tidak ikut
  ("kept_as_text", aset artifact tidak terbaca dari konektor). Pakai skrip di
  `review/panduan/`, dijalankan dari `monitoring-vsat/` setelah build:
  1. Server lokal dengan database uji baru: setup dengan admin bernama "Admin NPR" (nama ini
     tampil di gambar), lalu `node dist/server/demo.js`.
  2. Tangkapan layar (akun dari variabel lingkungan; dua akun helpdesk contoh dibuat otomatis
     bila belum ada; contoh NPR dan Gamas dipilih otomatis):

     ```bash
     TEST_BASE_URL=http://127.0.0.1:3100 TEST_USERNAME=<admin> TEST_PASSWORD=<sandi> \
       UJI_OUT=<folder-gambar> node ../review/panduan/tangkap-layar.cjs
     ```

  3. Ekspor tab dokumen sebagai HTML lewat konektor Claude Docs, simpan sebagai berkas.
  4. Susun PDF (gambar dikenali dari teks alt-nya; diagram dari `review/panduan/diagram-alur.png`;
     tanggal versi dari baris penulis dokumen):

     ```bash
     node ../review/panduan/susun-pdf.cjs <ekspor.html> <folder-gambar> ../review/PANDUAN-PENGGUNAAN-NPR.pdf
     ```

  Butuh ImageMagick (`convert`, `identify`) dan poppler (`pdftoppm`); keduanya ada di container
  Claude. Diuji 28 November 2026 dari database baru: 32 berkas gambar, PDF 31 halaman. Bila alt
  gambar di dokumen diubah atau gambar ditambah, perbarui daftar `GAMBAR` di `susun-pdf.cjs`. Bila
  diagram di dokumen diubah, ganti `diagram-alur.png` dengan screenshot widget-nya (`read`
  widget dengan `kind: "screenshot"`).
- **Tangkapan layar:** laptop 1366×820 dengan deviceScaleFactor 2, HP "Pixel 7". Gambar dialog
  dan menu dicetak sebanding ukuran aslinya, tidak dilebarkan.
- **Keadaan sekarang (`ff36e24`):** PDF dan ke-23 gambar di dokumen Docs berasal dari satu set
  tangkapan layar (28 November 2026, `tangkap-layar.cjs`). PDF disusun dengan `susun-pdf.cjs` dari
  ekspor dokumen terbaru.
- **Saat memperbarui, ganti juga gambar di dokumen** dengan set yang sama supaya dokumen dan PDF
  tetap cocok:
  1. Kecilkan gambar (lebar maks. 2000 px) ke folder di dalam repo yang tidak di-commit;
     unggah banyak berkas sekaligus hanya bisa dari folder kerja.
  2. Unggah ke artifact dokumen sebagai aset (maks. 25 berkas sekali unggah).
  3. Buat blob dari tiap aset lewat konektor (`create`, `object: "blob"`).
  4. Ganti paragraf gambar dengan `![alt](blob/<id>)`. Alt harus tetap sama, karena
     `susun-pdf.cjs` mengenali gambar dari alt-nya.

  Hapus folder gambar sementara setelah selesai.
- **Gaya bahasa:** sudah diperhalus sesuai kriteria H- (tanpa label tebal "Penting:", tanpa
  titik tengah, keterangan data contoh hanya sekali di bagian 1). Pertahankan saat mengedit.
- **Perlu diperbarui bila:** tampilan atau aturan berubah (termasuk bila paket A atau B review
  UI/UX dikerjakan); data demo di server sudah dihapus (bagian 1 "Sebelum mulai" dan bagian 12
  menyebut data demo); alamat aplikasi berubah (bagian 1 menyebut `kp.helonoia.com`).

## 8. Dokumen lain di `review/`

| Berkas | Isi |
|---|---|
| `REVIEW-NPR.md` | Hasil review lengkap (kode K-, UI U-, UX X-, humanizer H-, ganti nama R-) |
| `PENJELASAN-REVIEW.md` | Penjelasan review untuk pembaca awam |
| `RENCANA-REVISI.md` | Keputusan D-1…D-8, T-1…T-6, dan tahap pengerjaan |
| `RENCANA-PERBAIKAN-UI.md` | Rencana perbaikan hasil critique 4 Desember 2026 (P1, P2, dan fitur F6/F25/F36; fase 1–8). Keputusan K-1…K-6 sudah dijawab, menunggu persetujuan akhir |
| `REDESAIN-NPR.md` | Aturan visual, pola tabel, ringkasan per halaman, catatan pemindahan UI |
| `DIAGRAM-NPR.md` | Diagram perancangan untuk laporan KP (ERD, use case, activity, sequence, class, modul). Sumber draw.io (`.drawio`), PNG, SVG, dan skrip ekspor `render-drawio.mjs` di `gambar/diagram/` |
| `PANDUAN-PENGGUNAAN-NPR.pdf` | Panduan penggunaan untuk customer (helpdesk dan admin). Sumber teks, cara membuat ulang, dan kapan perlu diperbarui ada di bagian 7 |
| `panduan/` | Skrip pembuat PDF panduan: `tangkap-layar.cjs` (tangkapan layar dari server lokal berisi data demo), `susun-pdf.cjs` (HTML ekspor Docs + gambar menjadi PDF), dan `diagram-alur.png` |
| `LAMPIRAN-KODE-NPR.md`, `.docx` | Lampiran kode program untuk laporan KP: 31 tangkapan kode (`gambar/kode/`) dengan judul, sumber (berkas dan baris), dan penjelasan |
| `kode/` | Sumber lampiran kode: `daftar-kode.json` (berkas, rentang baris, judul, penjelasan), `tangkap-kode.mjs` (PNG + Markdown; butuh shiki 3 lewat `SHIKI_DIR`, Playwright, font JetBrains Mono), `susun-docx.py` (Word; juga mengecilkan PNG ke palet 256 warna). Bila kode yang dikutip berubah, cek rentang baris di `daftar-kode.json`, lalu jalankan kedua skrip |
| `PROMPT-*.md` | Prompt untuk agent browser: uji, cek server, pasang server, pasang pembaruan otomatis (`PASANG-CD`), perbarui server manual, data demo |
| `uji/` | Uji browser Playwright `uji-browser.cjs` (lihat bagian 5) |

Prototipe desain ada di `redesain-npr/`. Jalankan `npm run bundel` di sana untuk menghasilkan
`redesain-npr.html`. Prototipe ini sudah dipindahkan ke aplikasi; folder ini disimpan sebagai
rujukan.

## 9. Gaya kerja yang disukai pengguna

- **Bahasa:** Indonesia, santai tetapi jelas. Pengguna sering memberi masukan singkat berupa
  tangkapan layar.
- **Cara bertanya:** untuk pilihan yang berdampak (mis. fitur baru, mengubah keputusan lama),
  jelaskan manfaatnya dengan contoh nyata, beri saran, lalu tanya "Mau saya kerjakan?" sebelum
  mulai.
- **Laporan akhir:** isinya
  - apa yang berubah;
  - hasil pemeriksaan dengan angka (mis. 49/49);
  - commit yang di-push;
  - langkah pembaruan server bila perlu.
- **Pilihan berdampak:** pertanyaan pilihan dengan opsi yang disarankan ("Recommended") diterima
  baik. Pengguna biasanya memilih saran.
- **Server:** perubahan kecil lewat CI dan pembaruan otomatis. Agent browser hanya untuk
  perubahan besar. Setelah push kode, kabari pengguna ketika CI hijau dan versi di `/api/health`
  sudah berganti.
