# NPR — Network Problem Report: Panduan Mulai

Proyek Kerja Praktek: Perancangan Sistem Monitoring dan Pelaporan Gangguan Jaringan VSAT Berbasis Web pada PT. Tangara Mitrakom.

Ada tiga cara menjalankan aplikasi ini:

| Cara | Untuk | Database |
| --- | --- | --- |
| Cara cepat di Windows (`MULAI-WINDOWS.cmd`) atau perintah terminal di README.md | Mencoba aplikasi lengkap dengan data dummy | `data/npr.sqlite` |
| Server sendiri dengan Docker (PASANG-SERVER.md) | Pemakaian sungguhan | volume Docker |
| Mode pengembang (bagian A) | Mengubah kode dengan tampilan yang langsung diperbarui | database lokal Cloudflare, terpisah |

## Cara cepat di Windows

Pasang Node.js 22.13 atau lebih baru. Ekstrak ZIP ke folder baru, lalu klik dua kali `MULAI-WINDOWS.cmd`. Saat pertama, skrip memasang dependensi dan menyiapkan aplikasi (beberapa menit), meminta akun admin, lalu mengisi data dummy: 6 bank, 20 site, 50 NPR, 19 TT, dan 4 TT Gamas, semuanya fiktif. Browser terbuka di http://127.0.0.1:3000 (tekan F5 bila belum tampil). Biarkan jendela skrip terbuka selama aplikasi dipakai; berikutnya cukup klik dua kali lagi, data yang sudah ada tidak ditimpa. Cara lewat terminal ada di README.md, bagian "Jalankan lokal dengan data dummy".

## A. Mode pengembang

1. Ekstrak ZIP ke folder baru (atau clone repo Anda).
2. Di VS Code pilih File > Open Folder, lalu pilih folder yang berisi package.json.
3. Pilih Terminal > New Terminal.
4. Jalankan perintah ini satu per satu; tunggu tiap perintah selesai:

```powershell
npm install
npm run setup
npm run dev
```

5. Buka alamat Local yang muncul, biasanya http://localhost:5173/.
6. Saat `npm run setup` pertama kali, isi username, nama lengkap, dan password (minimal 12 karakter) untuk akun admin. Login dengan akun itu. Akun helpdesk lain dibuat lewat menu Pengguna.

`npm run setup` membuat tabel, menjalankan migrasi database, mengisi 3 bank dan 6 site fiktif (tanpa NPR), dan meminta data akun admin jika belum ada admin. Perintah ini aman diulang: tidak menghapus data dan tidak menimpa akun yang sudah ada. Tidak perlu Laragon atau phpMyAdmin. Database mode ini terpisah dari `data/npr.sqlite`.

## B. Coba alur dari awal sampai selesai

Menu di sebelah kiri: Dashboard, NPR, Trouble Ticket, TT Gamas, Laporan SLA, Customer, Remote, dan Pengguna (khusus admin). Di HP, menu dibuka dari tombol ☰.

1. **Customer dan Remote.** Buka menu Customer, klik Tambah Customer: isi kode (menjadi awalan Site ID) dan nama bank. Buka menu Remote, klik Tambah Remote: pilih customer dan Jarkom (VSAT atau M2M), isi Site ID, nama lokasi ATM, alamat, kota, provinsi, IP LAN, serta nama dan telepon PIC. Data yang salah ketik bisa diperbaiki dengan tombol pensil (Ubah).
2. **NPR Baru.** Buka menu NPR, klik NPR Baru (atau tekan N). Ketik Site ID atau nama lokasi di kotak cari, lalu pilih site; customer, Jarkom, dan Data Site terisi otomatis. Pilih Kondisi Remote, Mulai Gangguan, dan isi Catatan Awal, lalu klik Simpan NPR. Nomor NPR dibuat server saat disimpan supaya tidak bertabrakan. Bila site itu masih punya NPR aktif, aplikasi menampilkan peringatan dan tombol Buka NPR/…; NPR baru tetap bisa dibuat dengan Tetap buat NPR baru.
3. **Tindakan.** Di detail NPR, panel Tambah Tindakan. Pilih Problem untuk mencatat follow-up, lalu Pending oleh: Pending TM atau Pending Customer, sesuai pihak yang ditunggu.
4. **Eskalasi Service** (gangguan yang perlu kunjungan teknisi): pilih instruksi Maintenance atau Preventive Maintenance, isi Catatan Problem dari NOC, lalu Kirim TT. Unduh PDF TT dan serahkan ke tim service secara manual; aplikasi tidak mengirim email atau WhatsApp.
5. **Report Teknisi.** Setelah teknisi selesai, pilih Report Teknisi dan isi Nama Teknisi serta report-nya.
6. **Close.** Setelah site kembali online, pilih Close, isi Kembali Online dengan waktu pulih yang sebenarnya, lalu Tutup NPR dan periksa ringkasan di dialog. NPR yang memiliki TT harus sudah punya report teknisi; NPR tanpa TT bisa ditutup tanpa report.
7. **TT Gamas** (gangguan massal di banyak site): buka TT Gamas, klik TT Gamas Baru. Cari dan centang site terdampak, isi Lokasi Penanganan dan Catatan Problem, lalu Kirim TT Gamas. Di detail, panel Perbarui Penanganan untuk perkembangan; untuk menutup, centang Tutup TT Gamas, isi Kembali Online dan Report Teknisi. PDF TT Gamas diunduh dari detail.
8. **Daftar dan ekspor.** Daftar NPR dan Trouble Ticket dibuka dengan saringan Aktif (yang belum Closed); hapus penanda status Aktif (tanda ×) untuk melihat semua. Gunakan kotak cari (tekan /) dan tombol Filter. Ekspor CSV ada di daftar NPR dan Laporan SLA; CSV dibuka dengan Excel.
9. **Laporan SLA.** Pilih bulan; bulan berjalan diberi label Sementara. Aturannya di bagian D dan ATURAN-SLA.md.

## C. Hosting di Cloudflare (pilihan lain)

Aplikasi juga bisa dijalankan di Cloudflare Workers dengan database D1 (tanpa server sendiri). Buat database D1 bernama `monitoring-vsat-db` di akun Cloudflare (`npx wrangler d1 create monitoring-vsat-db`), lalu isi `database_id` di wrangler.jsonc dengan ID yang dicetak.

1. Login Cloudflare:

```powershell
npx wrangler login
```

2. Siapkan database Cloudflare:

```powershell
npm run setup:remote
```

Jika belum ada admin di database Cloudflare, isi username, nama, dan password admin (minimal 12 karakter, input terlihat di terminal). Data bank dan site contoh diisi. Akun yang sudah ada tidak ditimpa. Untuk mengganti password satu akun, jalankan `npm run password:remote`; semua sesi akun itu akan diakhiri.

3. Build lalu deploy:

```powershell
npm run build
npm run deploy
```

4. Buka URL workers.dev yang muncul dan login dengan akun admin database remote.

Subdomain workers.dev tidak memerlukan domain berbayar. Kuota mengikuti ketentuan akun Cloudflare. Data dummy (`npm run demo`) hanya tersedia untuk database SQLite (cara cepat dan Docker), tidak untuk D1. Dokumen teknis: https://developers.cloudflare.com/workers/framework-guides/web-apps/react/ dan https://developers.cloudflare.com/d1/get-started/.

## D. Batas lingkup dan aturan laporan

- Dua peran: admin (semua menu, termasuk mengelola akun) dan helpdesk (semua menu kecuali Pengguna). NOC dan teknisi memberi informasi di luar aplikasi; helpdesk yang menginput hasilnya.
- Semua customer, site, dan PIC contoh fiktif. Monitoring perangkat dilakukan di luar aplikasi. Aplikasi tidak melakukan ping, SNMP, atau mendeteksi downtime otomatis.
- Kondisi Remote adalah jenis gangguan atau pekerjaan (mis. Remote Down, Relokasi), berbeda dari status proses NPR (Open, Pending, Eskalasi, Closed).
- Maintenance berarti gangguan jaringan. Preventive Maintenance (PM) berarti perawatan tanpa downtime SLA.
- SLA adalah simulasi akademik ketersediaan per site per bulan, bukan kontrak resmi perusahaan. Target 99,5% adalah parameter demonstrasi.
- Rumus: (menit layanan periode - menit downtime yang dihitung) / menit layanan periode x 100%. Waktu layanan diasumsikan 24 jam setiap hari. Bulan berjalan dihitung sampai saat laporan diminta; bulan lampau memakai seluruh bulan.
- Gunakan waktu gangguan dan pulih sebenarnya, bukan waktu pengetikan. Waktu menunggu customer tidak dihitung. Perhitungan rinci di ATURAN-SLA.md.
- Gamas dihitung per site. Waktu yang bertumpuk dihitung sekali.
- Waktu input dan tampilan memakai WIB (UTC+7), termasuk periode SLA. Waktu disimpan dalam UTC.
- PDF dibuat di browser. Dokumen yang dibuat tidak dikirim ke orang lain secara otomatis.
- Lampiran dibatasi ukuran dan jenisnya. Jangan unggah data rahasia kantor saat mencoba dengan data dummy.

## E. Jika ada kendala

- `npm` tidak dikenal: instal Node.js LTS, lalu tutup dan buka VS Code kembali.
- PowerShell menolak npm.ps1: ganti profil terminal menjadi Command Prompt, atau gunakan `npm.cmd` menggantikan `npm`.
- Port 5173 atau 3000 dipakai: hentikan aplikasi lain yang memakainya; pada mode pengembang, gunakan alamat Local lain yang dicetak Vite.
- Login gagal: pastikan akun dibuat di database yang sedang dipakai (cara cepat dan mode pengembang memakai database berbeda).
- Ganti password: `npm run setup:server -- --reset-password` (cara cepat) atau `npm run password:local` (mode pengembang).
- Tabel tidak ditemukan pada mode pengembang: hentikan server, jalankan `npm run setup`, lalu `npm run dev`.
- Memeriksa kode: `npm run build` dan `npm run lint`.
- Uji otomatis API (membuat data uji, jadi pakai database percobaan): jalankan aplikasi di satu terminal, lalu `npm run test:api` di terminal lain dan masukkan username dan password admin saat diminta. Bawaannya menguji mode pengembang (http://localhost:5173); untuk cara cepat (port 3000) jalankan dengan `TEST_BASE_URL=http://127.0.0.1:3000`.

## F. Struktur singkat

- `src/`: tampilan React (halaman di `src/pages/`, komponen bersama di `src/components/`).
- `worker/`: API dan aturan bisnis, dipakai bersama oleh Cloudflare Workers dan server Node.
- `server/`: server Node.js dengan SQLite (`main.ts`), persiapan akun (`setup.ts`), cadangan (`cadangan.ts`), dan data dummy (`demo.ts`).
- `shared/`: batas isian dan fungsi waktu WIB yang dipakai tampilan dan server.
- `schema.sql` dan `migrations/`: tabel aplikasi dan perubahannya.
- `seed-data.sql`: bank dan remote contoh untuk mode pengembang.
- `scripts/setup.mjs`: persiapan database Cloudflare dan akun; `scripts/test-api.mjs`: uji API.
- `Dockerfile` dan `docker-compose.yml`: server sendiri; `wrangler.jsonc`: Cloudflare.

Jangan unggah `node_modules`, `dist`, `data`, `.wrangler`, `.env`, `.dev.vars`, atau berkas token dan kredensial ke repository; semuanya sudah ada di `.gitignore`.
