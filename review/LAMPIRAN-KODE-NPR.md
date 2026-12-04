# Lampiran Kode Program Aplikasi NPR

Dokumen ini berisi tangkapan kode yang penting dalam pembangunan aplikasi NPR (Network Problem
Report), untuk lampiran laporan Kerja Praktek di PT. Tangara Mitrakom. Setiap gambar diambil
langsung dari kode di folder `monitoring-vsat/` pada branch `Rev-NPR-Tyio` (kode aplikasi commit
`a7db2b6`, versi yang berjalan di server). Nomor baris di gambar sama dengan nomor baris di
berkas aslinya.

Berkas pendukung:

- `gambar/kode/*.png`: gambar untuk ditempel di laporan. Resolusinya dua kali lipat, jadi tetap
  tajam saat dicetak.
- `LAMPIRAN-KODE-NPR.docx`: versi Word (A4, Times New Roman 12). Bagian pertama berisi satu
  gambar per halaman beserta judul dan sumbernya, siap disalin ke bab lampiran. Nomor gambar
  memakai field Word, jadi bisa dibaca fitur Daftar Gambar otomatis. Bagian kedua berisi
  penjelasan setiap gambar, untuk bahan bab implementasi atau persiapan menjawab penguji.
- `kode/daftar-kode.json`: daftar potongan kode (berkas, rentang baris, judul, keterangan).
  Skrip `kode/tangkap-kode.mjs` dan `kode/susun-docx.py` membuat ulang gambar dan dokumen ini
  dari daftar itu.

Nomor gambar memakai awalan L (lampiran). Bila format laporan memakai penomoran lain, cukup ganti
teks judul gambar di Word; nomor tidak tertulis di dalam gambar.

Baris yang dilewati di tengah potongan ditandai dengan baris abu-abu "baris … tidak ditampilkan".
Baris kode yang terlalu panjang dibungkus ke baris berikutnya dan menjorok ke dalam; nomor
barisnya tetap satu.

## Daftar gambar

| No. | Judul | Sumber |
|---|---|---|
| L.1 | Struktur tabel database awal | `monitoring-vsat/schema.sql, baris 1–15` |
| L.2 | Migrasi akun per orang | `monitoring-vsat/migrations/0002_pengguna.sql, baris 1–37` |
| L.3 | Pemeriksaan asal permintaan, sesi, dan pembagian rute API | `monitoring-vsat/worker/index.ts, baris 15–24, 52–61, 210–236` |
| L.4 | Proses login dan pembuatan sesi | `monitoring-vsat/worker/index.ts, baris 118–145, 154–175` |
| L.5 | Cookie sesi dan batas percobaan login | `monitoring-vsat/worker/index.ts, baris 36–50, 87–116` |
| L.6 | Hash password dengan PBKDF2 | `monitoring-vsat/worker/sandi.ts, baris 1–47` |
| L.7 | Nomor dokumen dan pembuatan NPR | `monitoring-vsat/worker/domain.ts, baris 73–90, 179–204` |
| L.8 | Tindakan NPR: pemeriksaan isian dan Eskalasi Service | `monitoring-vsat/worker/domain.ts, baris 205–231, 257–277` |
| L.9 | Close NPR dan perubahan status | `monitoring-vsat/worker/domain.ts, baris 289–310, 324–343` |
| L.10 | Pembuatan TT Gamas | `monitoring-vsat/worker/domain.ts, baris 344–382` |
| L.11 | Laporan SLA (1): periode dan waktu gangguan yang dihitung | `monitoring-vsat/worker/domain.ts, baris 439–448, 469–482, 494–518` |
| L.12 | Laporan SLA (2): TT Gamas, penggabungan rentang, dan persentase | `monitoring-vsat/worker/domain.ts, baris 519–554` |
| L.13 | Daftar NPR: filter, urutan, dan halaman di server | `monitoring-vsat/worker/baca.ts, baris 9–18, 72–106` |
| L.14 | Data untuk Dashboard | `monitoring-vsat/worker/baca.ts, baris 144–192` |
| L.15 | Ganti password dan hak akses admin | `monitoring-vsat/worker/pengguna.ts, baris 71–117` |
| L.16 | Batas isian yang dipakai bersama oleh tampilan dan server | `monitoring-vsat/shared/batas.ts, baris 1–42` |
| L.17 | Adapter database untuk server sendiri | `monitoring-vsat/server/d1.ts, baris 76–123` |
| L.18 | Server HTTP Node.js | `monitoring-vsat/server/main.ts, baris 26–30, 103–128, 140–153` |
| L.19 | Migrasi database otomatis | `monitoring-vsat/server/migrasi.ts, baris 1–43` |
| L.20 | Pemanggilan API dari tampilan | `monitoring-vsat/src/App.tsx, baris 289–308, 369–387` |
| L.21 | Alamat per halaman dengan History API | `monitoring-vsat/src/lib/alamat.ts, baris 33–42; monitoring-vsat/src/App.tsx, baris 329–359` |
| L.22 | Hook pemuatan data | `monitoring-vsat/src/useMuat.ts, baris 1–48` |
| L.23 | Halaman Dashboard (komponen React) | `monitoring-vsat/src/pages/Dashboard.tsx, baris 217–237, 293–322` |
| L.24 | Pemuatan halaman terpisah (code splitting) | `monitoring-vsat/src/components/halaman.tsx, baris 1–19, 51–72` |
| L.25 | Form tindakan NPR dan lampiran | `monitoring-vsat/src/pages/Npr.tsx, baris 1018–1035, 1141–1174` |
| L.26 | Pembuatan PDF Trouble Ticket | `monitoring-vsat/src/pdf.ts, baris 271–321` |
| L.27 | Ekspor CSV yang aman dibuka di Excel | `monitoring-vsat/src/lib/tipe.ts, baris 186–216` |
| L.28 | Image Docker dan docker-compose | `monitoring-vsat/Dockerfile, baris 1–32; monitoring-vsat/docker-compose.yml, baris 10–11, 15–30` |
| L.29 | Pemeriksaan otomatis di GitHub Actions (CI) | `.github/workflows/npr.yml, baris 46–69, 102–125` |
| L.30 | Pembaruan otomatis di server | `monitoring-vsat/scripts/perbarui-otomatis.sh, baris 130–152, 169–189` |
| L.31 | Uji API otomatis | `monitoring-vsat/scripts/test-api.mjs, baris 71–118` |

---

## A. Database

### Gambar L.1 Struktur tabel database awal

![Gambar L.1 Struktur tabel database awal](gambar/kode/L01-struktur-tabel.png)

*Gambar L.1 Struktur tabel database awal. Sumber: `monitoring-vsat/schema.sql, baris 1–15`.*

Berkas schema.sql membuat tabel utama aplikasi: users, sessions, login_attempts, customers, remotes, nprs, tickets, actions, gamas, gamas_sites, dan gamas_actions.

Aturan data dijaga oleh database sendiri. UNIQUE mencegah nomor dokumen dan Site ID kembar, REFERENCES menjaga hubungan antartabel, dan CHECK membatasi nilai tertentu: jarkom hanya VSAT atau M2M, instruksi TT hanya Maintenance atau Preventive Maintenance. Kolom npr_id di tabel tickets bersifat UNIQUE, jadi satu NPR paling banyak punya satu TT.

Kolom created_by di berkas ini kemudian diganti user_id oleh migrasi pada Gambar L.2.

### Gambar L.2 Migrasi akun per orang

![Gambar L.2 Migrasi akun per orang](gambar/kode/L02-migrasi-akun-per-orang.png)

*Gambar L.2 Migrasi akun per orang. Sumber: `monitoring-vsat/migrations/0002_pengguna.sql, baris 1–37`.*

Migrasi ini mengubah akun bersama menjadi akun per orang. Tabel users mendapat kolom peran (admin atau helpdesk) dan aktif.

Nama pencatat lama yang tidak cocok dengan akun mana pun disimpan sebagai akun arsip yang nonaktif. Password akun arsip diisi '!', yang tidak akan pernah cocok dengan hash mana pun, jadi akun itu tidak bisa dipakai login.

Kolom teks created_by lalu diganti user_id yang menunjuk ke tabel users. Sejak itu setiap NPR, tindakan, dan TT Gamas tercatat atas nama akun yang membuatnya.

---

## B. API dan logika aplikasi (folder worker/ dan shared/)

### Gambar L.3 Pemeriksaan asal permintaan, sesi, dan pembagian rute API

![Gambar L.3 Pemeriksaan asal permintaan, sesi, dan pembagian rute API](gambar/kode/L03-rute-api-dan-sesi.png)

*Gambar L.3 Pemeriksaan asal permintaan, sesi, dan pembagian rute API. Sumber: `monitoring-vsat/worker/index.ts, baris 15–24, 52–61, 210–236`.*

Semua permintaan ke /api/ masuk lewat fungsi fetch ini. Permintaan yang mengubah data (selain GET, HEAD, dan OPTIONS) ditolak bila header Origin bukan alamat aplikasi sendiri. Ini mencegah situs lain mengirim perintah atas nama pengguna yang sedang login (CSRF).

Untuk rute selain login, logout, dan cek sesi, cookie npr_session dicocokkan dengan tabel sessions. Sesi yang kedaluwarsa dan akun yang dinonaktifkan dianggap tidak login (kode 401).

Permintaan lalu diteruskan ke modul pengguna (akun dan password) atau domain (NPR, TT, TT Gamas, data master, dan SLA). Galat diubah menjadi pesan berbahasa Indonesia dengan kode HTTP yang sesuai, misalnya 409 bila data kembar.

### Gambar L.4 Proses login dan pembuatan sesi

![Gambar L.4 Proses login dan pembuatan sesi](gambar/kode/L04-proses-login.png)

*Gambar L.4 Proses login dan pembuatan sesi. Sumber: `monitoring-vsat/worker/index.ts, baris 118–145, 154–175`.*

Username dicari dalam huruf kecil. Password yang diketik di-hash dengan salt milik akun itu, lalu dibandingkan dengan hash yang tersimpan. Hashing tetap dijalankan walaupun username tidak ditemukan, supaya lama respons tidak membocorkan username mana yang terdaftar.

Bila cocok dan akun masih aktif, catatan percobaan login dihapus, lalu dibuat sesi baru dengan ID acak (crypto.randomUUID) yang berlaku 8 jam dan disimpan di tabel sessions.

ID sesi dikirim sebagai cookie HttpOnly dan SameSite=Lax, sehingga tidak bisa dibaca oleh JavaScript di halaman.

### Gambar L.5 Cookie sesi dan batas percobaan login

![Gambar L.5 Cookie sesi dan batas percobaan login](gambar/kode/L05-cookie-dan-batas-login.png)

*Gambar L.5 Cookie sesi dan batas percobaan login. Sumber: `monitoring-vsat/worker/index.ts, baris 36–50, 87–116`.*

sessionCookie menyusun cookie sesi. Atribut Secure ditambahkan bila aplikasi dibuka lewat HTTPS. getSessionId membaca ID sesi dari header Cookie.

Sebelum login diperiksa, sesi dan catatan percobaan login yang kedaluwarsa dibersihkan supaya kedua tabel itu tidak terus membesar.

Setiap percobaan login dicatat per alamat IP di tabel login_attempts. Lebih dari 20 percobaan dalam 15 menit ditolak dengan kode 429. Ini memperlambat orang yang mencoba menebak password.

### Gambar L.6 Hash password dengan PBKDF2

![Gambar L.6 Hash password dengan PBKDF2](gambar/kode/L06-hash-password.png)

*Gambar L.6 Hash password dengan PBKDF2. Sumber: `monitoring-vsat/worker/sandi.ts, baris 1–47`.*

Password tidak pernah disimpan apa adanya. hashPassword mengolahnya dengan PBKDF2-SHA-256 sebanyak 100.000 putaran memakai Web Crypto API. Setiap akun punya salt acak 16 byte dari buatSalt, jadi dua akun dengan password yang sama tetap punya hash yang berbeda.

hashesMatch membandingkan dua hash huruf demi huruf tanpa berhenti di perbedaan pertama. Lama proses selalu sama, sehingga tidak memberi petunjuk kepada penyerang.

### Gambar L.7 Nomor dokumen dan pembuatan NPR

![Gambar L.7 Nomor dokumen dan pembuatan NPR](gambar/kode/L07-nomor-dokumen-dan-npr-baru.png)

*Gambar L.7 Nomor dokumen dan pembuatan NPR. Sumber: `monitoring-vsat/worker/domain.ts, baris 73–90, 179–204`.*

nomorBaru membuat nomor berurutan per jenis dokumen dan per bulan WIB, misalnya NPR/2026/11/0001. Penghitung di tabel penghitung_nomor dinaikkan dalam batch yang sama dengan penyimpanan datanya. Batch berjalan sebagai satu transaksi, jadi dua helpdesk yang menyimpan pada saat bersamaan tidak akan mendapat nomor yang sama.

NPR baru langsung berkategori Pending TM, dan catatan pertama "Create NPR" ikut disimpan sebagai awal riwayat NPR itu.

### Gambar L.8 Tindakan NPR: pemeriksaan isian dan Eskalasi Service

![Gambar L.8 Tindakan NPR: pemeriksaan isian dan Eskalasi Service](gambar/kode/L08-tindakan-dan-eskalasi.png)

*Gambar L.8 Tindakan NPR: pemeriksaan isian dan Eskalasi Service. Sumber: `monitoring-vsat/worker/domain.ts, baris 205–231, 257–277`.*

Tindakan yang sah hanya Problem, Eskalasi Service, Report Teknisi, dan Close. NPR yang sudah Closed tidak bisa diubah, kategori pending hanya TM atau Customer, dan waktu tindakan tidak boleh mendahului riwayat terakhir.

Eskalasi Service membuat Trouble Ticket (TT) dengan nomor sendiri dan instruksi Maintenance atau Preventive Maintenance. NPR yang sudah punya TT ditolak dengan kode 409.

### Gambar L.9 Close NPR dan perubahan status

![Gambar L.9 Close NPR dan perubahan status](gambar/kode/L09-close-dan-status-npr.png)

*Gambar L.9 Close NPR dan perubahan status. Sumber: `monitoring-vsat/worker/domain.ts, baris 289–310, 324–343`.*

NPR yang punya TT baru bisa ditutup setelah report teknisi diisi. Waktu kembali online harus berada di antara awal gangguan dan waktu Close.

Status baru ditentukan dari jenis tindakan: Close menjadi CLOSED, Eskalasi Service (atau NPR yang sudah punya TT) menjadi ESKALASI, selain itu PENDING.

Catatan tindakan dan perubahan data NPR disimpan dalam satu batch. Syarat status<>'CLOSED' di setiap perintah mencegah NPR yang baru saja ditutup oleh pengguna lain ikut berubah.

### Gambar L.10 Pembuatan TT Gamas

![Gambar L.10 Pembuatan TT Gamas](gambar/kode/L10-tt-gamas-baru.png)

*Gambar L.10 Pembuatan TT Gamas. Sumber: `monitoring-vsat/worker/domain.ts, baris 344–382`.*

TT Gamas mencatat satu gangguan yang mengenai banyak site sekaligus. Jumlah site dibatasi 1 sampai 200 (BATAS.siteGamas), ID yang kembar dibuang dengan Set, dan setiap site diperiksa keberadaannya.

Nomor GAMAS, data Gamas, daftar site terdampak (gamas_sites), dan catatan perkembangan pertama disimpan dalam satu batch.

### Gambar L.11 Laporan SLA (1): periode dan waktu gangguan yang dihitung

![Gambar L.11 Laporan SLA (1): periode dan waktu gangguan yang dihitung](gambar/kode/L11-sla-waktu-gangguan.png)

*Gambar L.11 Laporan SLA (1): periode dan waktu gangguan yang dihitung. Sumber: `monitoring-vsat/worker/domain.ts, baris 439–448, 469–482, 494–518`.*

SLA dihitung per bulan kalender WIB. Bulan yang sedang berjalan dihitung sampai saat laporan dibuka.

Hanya NPR yang punya TT Maintenance yang dihitung, karena TT itu menandakan gangguan jaringan yang sudah dikonfirmasi. Riwayat tindakan setiap NPR dibaca berurutan: waktu dihitung sebagai gangguan hanya selama NPR berstatus Pending TM, dan berhenti saat NPR dipindah ke Pending Customer.

Fungsi add memotong setiap rentang waktu supaya tidak keluar dari bulan yang dilaporkan, lalu menyimpannya per site (remote).

### Gambar L.12 Laporan SLA (2): TT Gamas, penggabungan rentang, dan persentase

![Gambar L.12 Laporan SLA (2): TT Gamas, penggabungan rentang, dan persentase](gambar/kode/L12-sla-persentase.png)

*Gambar L.12 Laporan SLA (2): TT Gamas, penggabungan rentang, dan persentase. Sumber: `monitoring-vsat/worker/domain.ts, baris 519–554`.*

Gangguan dari TT Gamas dihitung penuh, dari awal gangguan sampai kembali online, untuk setiap site terdampak.

Rentang gangguan pada satu site bisa tumpang tindih, misalnya NPR dan TT Gamas pada jam yang sama. Rentang diurutkan, lalu yang bertumpuk digabung supaya waktu yang sama tidak terhitung dua kali.

SLA = (total menit dalam periode − menit gangguan) ÷ total menit × 100%, dengan target 99,5%.

### Gambar L.13 Daftar NPR: filter, urutan, dan halaman di server

![Gambar L.13 Daftar NPR: filter, urutan, dan halaman di server](gambar/kode/L13-daftar-npr-di-server.png)

*Gambar L.13 Daftar NPR: filter, urutan, dan halaman di server. Sumber: `monitoring-vsat/worker/baca.ts, baris 9–18, 72–106`.*

Kartu di Dashboard membuka daftar NPR dengan filter kondisi: aktif, kritis (aktif lebih dari 2 hari), aging (1 sampai 2 hari), menunggu report teknisi, Pending TM, dan Pending Customer.

Nilai dari pengguna selalu dikirim sebagai parameter (tanda ?), bukan ditempel ke teks SQL. Kolom urutan hanya boleh diambil dari daftar KOLOM_URUT, jadi nilai lain di alamat tidak bisa menyisipkan perintah SQL (SQL injection).

Data diambil per halaman (LIMIT dan OFFSET, maksimal 100 baris) bersama jumlah totalnya dalam satu batch. Ekspor CSV mengambil hingga 5.000 baris sekaligus.

### Gambar L.14 Data untuk Dashboard

![Gambar L.14 Data untuk Dashboard](gambar/kode/L14-data-dashboard.png)

*Gambar L.14 Data untuk Dashboard. Sumber: `monitoring-vsat/worker/baca.ts, baris 144–192`.*

Satu query menghitung semua angka kartu Dashboard sekaligus dengan SUM atas kondisi yang sama dengan filter daftar NPR (Gambar L.13). Karena itu angka di kartu selalu sama dengan jumlah baris di daftar yang dibukanya.

Grafik NPR masuk 7 hari terakhir dikelompokkan per tanggal WIB, dan hari tanpa NPR diisi 0. TT Gamas yang masih aktif dan 10 NPR aktif terlama diambil dalam batch yang sama.

### Gambar L.15 Ganti password dan hak akses admin

![Gambar L.15 Ganti password dan hak akses admin](gambar/kode/L15-ganti-password-dan-hak-admin.png)

*Gambar L.15 Ganti password dan hak akses admin. Sumber: `monitoring-vsat/worker/pengguna.ts, baris 71–117`.*

Pengguna mengganti password sendiri dengan memasukkan password lama. Password baru minimal 12 karakter dan harus berbeda dari yang lama. Password baru disimpan dengan salt baru, dan sesi lain milik akun itu diakhiri dalam batch yang sama.

Baris 117 membatasi semua rute pengguna sesudahnya (daftar, tambah, ubah, dan reset password akun) hanya untuk peran admin. jumlahAdminAktifLain dipakai supaya admin aktif terakhir tidak bisa dinonaktifkan atau diturunkan perannya.

### Gambar L.16 Batas isian yang dipakai bersama oleh tampilan dan server

![Gambar L.16 Batas isian yang dipakai bersama oleh tampilan dan server](gambar/kode/L16-batas-isian-bersama.png)

*Gambar L.16 Batas isian yang dipakai bersama oleh tampilan dan server. Sumber: `monitoring-vsat/shared/batas.ts, baris 1–42`.*

Semua batas isian ditulis di satu berkas yang dipakai oleh tampilan (src/) dan server (worker/). Pesan di layar dan penolakan server selalu memakai angka yang sama, jadi tidak ada isian yang lolos di form tetapi ditolak server, atau sebaliknya.

Contoh: catatan maksimal 4.000 karakter, lampiran maksimal 500 KB (PNG, JPG, atau PDF), password 12 sampai 256 karakter, dan TT Gamas maksimal 200 site.

---

## C. Server Node.js untuk Docker (folder server/)

### Gambar L.17 Adapter database untuk server sendiri

![Gambar L.17 Adapter database untuk server sendiri](gambar/kode/L17-adapter-database.png)

*Gambar L.17 Adapter database untuk server sendiri. Sumber: `monitoring-vsat/server/d1.ts, baris 76–123`.*

Kode API ditulis untuk Cloudflare D1. Kelas DatabaseD1 menyediakan antarmuka yang sama (prepare, bind, first, all, run, dan batch) di atas berkas SQLite memakai modul bawaan Node.js, node:sqlite. Dengan begitu kode API yang sama berjalan di Cloudflare maupun di server Docker.

Foreign key diaktifkan seperti di D1, mode WAL dipakai supaya baca dan tulis bersamaan tetap lancar, dan perintah SQL yang sudah disiapkan disimpan di cache.

batch menjalankan semua perintah dalam satu transaksi. Bila satu perintah gagal, semuanya dibatalkan (ROLLBACK).

### Gambar L.18 Server HTTP Node.js

![Gambar L.18 Server HTTP Node.js](gambar/kode/L18-server-http.png)

*Gambar L.18 Server HTTP Node.js. Sumber: `monitoring-vsat/server/main.ts, baris 26–30, 103–128, 140–153`.*

Saat server mulai, database disiapkan dan migrasi yang belum dijalankan diterapkan. /api/health menjawab status dan versi commit, dipakai untuk memeriksa hasil pembaruan.

Permintaan /api/ diubah menjadi Request standar, lalu diteruskan ke kode API yang sama dengan versi Cloudflare.

Alamat lain melayani berkas tampilan hasil build. Alamat yang bukan berkas dijawab dengan index.html, karena aplikasi ini aplikasi satu halaman (SPA). Berkas di /assets/ boleh disimpan browser selama setahun karena namanya berubah setiap kali build.

### Gambar L.19 Migrasi database otomatis

![Gambar L.19 Migrasi database otomatis](gambar/kode/L19-migrasi-otomatis.png)

*Gambar L.19 Migrasi database otomatis. Sumber: `monitoring-vsat/server/migrasi.ts, baris 1–43`.*

siapkanDatabase menjalankan schema.sql, lalu setiap berkas di folder migrations/ secara berurutan bila belum pernah dijalankan.

Migrasi yang sudah dijalankan dicatat di tabel d1_migrations, tabel yang sama dengan yang dipakai Wrangler (alat Cloudflare). Jadi satu folder migrasi berlaku untuk kedua cara pemasangan.

Setiap migrasi berjalan dalam transaksinya sendiri. Bila gagal, perubahannya dibatalkan dan server tidak dijalankan.

---

## D. Tampilan (folder src/, React)

### Gambar L.20 Pemanggilan API dari tampilan

![Gambar L.20 Pemanggilan API dari tampilan](gambar/kode/L20-pemanggilan-api.png)

*Gambar L.20 Pemanggilan API dari tampilan. Sumber: `monitoring-vsat/src/App.tsx, baris 289–308, 369–387`.*

api adalah satu-satunya jalan tampilan berkomunikasi dengan server: GET bila tidak ada data yang dikirim, POST berisi JSON bila ada. Cookie sesi ikut terkirim karena alamatnya sama (same-origin). Bila server menjawab 401 (sesi habis), pengguna dikembalikan ke halaman login.

kirim dipakai semua form. Fungsi ini mencegah klik ganda selama proses (sibuk), menaikkan versi supaya data di layar dimuat ulang, dan menampilkan pesan berhasil atau gagal (toast).

### Gambar L.21 Alamat per halaman dengan History API

![Gambar L.21 Alamat per halaman dengan History API](gambar/kode/L21-alamat-per-halaman.png)

*Gambar L.21 Alamat per halaman dengan History API. Sumber: `monitoring-vsat/src/lib/alamat.ts, baris 33–42; monitoring-vsat/src/App.tsx, baris 329–359`.*

Setiap halaman punya alamat sendiri, misalnya /npr/12 untuk detail NPR, tanpa pustaka router tambahan. keAlamat menyusun alamat dari nama halaman dan parameternya.

go mengganti alamat dengan pushState, jadi tombol Back browser kembali ke halaman sebelumnya. gantiParam memakai replaceState untuk filter, supaya Back tidak berhenti di setiap perubahan filter. Event popstate menangani tombol Back dan Forward.

### Gambar L.22 Hook pemuatan data

![Gambar L.22 Hook pemuatan data](gambar/kode/L22-hook-pemuatan-data.png)

*Gambar L.22 Hook pemuatan data. Sumber: `monitoring-vsat/src/useMuat.ts, baris 1–48`.*

useMuat mengambil data dari satu alamat API dan memuatnya ulang saat alamat atau versi berubah (versi naik setelah ada data yang disimpan). Jawaban dari permintaan lama yang sudah tidak relevan diabaikan (aktif = false), sehingga data halaman sebelumnya tidak muncul di halaman baru.

useTunda menunda nilai pencarian 300 ms. Permintaan baru dikirim setelah pengguna berhenti mengetik, bukan di setiap ketukan tombol.

### Gambar L.23 Halaman Dashboard (komponen React)

![Gambar L.23 Halaman Dashboard (komponen React)](gambar/kode/L23-halaman-dashboard.png)

*Gambar L.23 Halaman Dashboard (komponen React). Sumber: `monitoring-vsat/src/pages/Dashboard.tsx, baris 217–237, 293–322`.*

Komponen Dashboard mengambil data dari /api/dashboard dengan useMuat (Gambar L.22). Selama data belum ada, tampil teks "Memuat data…" atau pesan galat.

Empat kartu ringkasan menampilkan jumlah NPR aktif, aktif lebih dari 48 jam, aktif 24 sampai 48 jam, dan TT yang menunggu report teknisi. Menekan kartu membuka daftar NPR dengan filter yang sama, misalnya /npr?kondisi=kritis.

### Gambar L.24 Pemuatan halaman terpisah (code splitting)

![Gambar L.24 Pemuatan halaman terpisah (code splitting)](gambar/kode/L24-pemuatan-halaman-terpisah.png)

*Gambar L.24 Pemuatan halaman terpisah (code splitting). Sumber: `monitoring-vsat/src/components/halaman.tsx, baris 1–19, 51–72`.*

Setiap halaman dimuat sebagai berkas JavaScript tersendiri dengan React.lazy dan import(), jadi browser cukup mengunduh kode halaman yang sedang dibuka. Berkas JavaScript awal turun dari 652 KB menjadi 420 KB.

Dua detik setelah login, halaman lain diunduh saat browser senggang (requestIdleCallback), supaya pindah menu tetap terasa instan.

### Gambar L.25 Form tindakan NPR dan lampiran

![Gambar L.25 Form tindakan NPR dan lampiran](gambar/kode/L25-form-tindakan-npr.png)

*Gambar L.25 Form tindakan NPR dan lampiran. Sumber: `monitoring-vsat/src/pages/Npr.tsx, baris 1018–1035, 1141–1174`.*

Sebelum dikirim, lampiran diperiksa di browser: ukuran maksimal 500 KB, jenis PNG, JPG, atau PDF, dan panjang nama file. Batasnya sama dengan yang dipakai server (Gambar L.16). Berkas diubah menjadi data URL base64 dengan FileReader.

simpan mengumpulkan isi form, mengubah waktu WIB yang diketik menjadi format ISO (keIso), lalu mengirimnya ke /api/nprs/:id/actions lewat kirim (Gambar L.20).

### Gambar L.26 Pembuatan PDF Trouble Ticket

![Gambar L.26 Pembuatan PDF Trouble Ticket](gambar/kode/L26-pdf-trouble-ticket.png)

*Gambar L.26 Pembuatan PDF Trouble Ticket. Sumber: `monitoring-vsat/src/pdf.ts, baris 271–321`.*

PDF TT untuk teknisi dibuat langsung di browser dengan pustaka jsPDF, tanpa membebani server. jsPDF baru diunduh saat tombol PDF ditekan (import("jspdf")).

Isinya kop perusahaan, data TT, data site, data gangguan, kotak hasil pekerjaan teknisi, dan tempat tanda tangan. File disimpan dengan nama dari nomor TT, misalnya TT-2026-11-0001.pdf.

### Gambar L.27 Ekspor CSV yang aman dibuka di Excel

![Gambar L.27 Ekspor CSV yang aman dibuka di Excel](gambar/kode/L27-ekspor-csv.png)

*Gambar L.27 Ekspor CSV yang aman dibuka di Excel. Sumber: `monitoring-vsat/src/lib/tipe.ts, baris 186–216`.*

Daftar data bisa diunduh sebagai CSV untuk dibuka di Excel. Setiap sel diapit tanda kutip. Isi yang diawali =, +, -, @, tab, atau carriage return diberi awalan ' supaya Excel tidak menjalankannya sebagai rumus (formula injection).

Karakter BOM (U+FEFF) di awal berkas membuat Excel membaca huruf UTF-8 dengan benar. Karakter ini tidak terlihat di editor, jadi pada gambar ditandai dengan kotak U+FEFF.

---

## E. Pemasangan dan pengujian

### Gambar L.28 Image Docker dan docker-compose

![Gambar L.28 Image Docker dan docker-compose](gambar/kode/L28-docker.png)

*Gambar L.28 Image Docker dan docker-compose. Sumber: `monitoring-vsat/Dockerfile, baris 1–32; monitoring-vsat/docker-compose.yml, baris 10–11, 15–30`.*

Image dibangun dalam dua tahap. Tahap build memasang dependensi lalu membangun tampilan dan server. Tahap akhir hanya berisi hasil build, schema.sql, dan folder migrasi, sehingga image lebih kecil.

Aplikasi berjalan sebagai user node (bukan root). Database disimpan di volume /data supaya tidak hilang saat container dibangun ulang, dan HEALTHCHECK memeriksa /api/health setiap 30 detik.

Di docker-compose, port hanya dibuka di 127.0.0.1:3000. Akses dari internet lewat reverse proxy di depan aplikasi.

### Gambar L.29 Pemeriksaan otomatis di GitHub Actions (CI)

![Gambar L.29 Pemeriksaan otomatis di GitHub Actions (CI)](gambar/kode/L29-ci-github-actions.png)

*Gambar L.29 Pemeriksaan otomatis di GitHub Actions (CI). Sumber: `.github/workflows/npr.yml, baris 46–69, 102–125`.*

Setiap push ke branch Rev-NPR-Tyio menjalankan job "Periksa NPR": cek tipe TypeScript, lint, format, build (gagal bila ada berkas JavaScript di atas 500 KB), uji browser dengan Playwright di lebar laptop, 1920 px, dan HP, lalu uji API.

Terakhir, image Docker dibangun dan dijalankan sampai /api/health menunjukkan commit yang diuji. Server hanya memasang commit yang lulus job ini (Gambar L.30).

### Gambar L.30 Pembaruan otomatis di server

![Gambar L.30 Pembaruan otomatis di server](gambar/kode/L30-pembaruan-otomatis-server.png)

*Gambar L.30 Pembaruan otomatis di server. Sumber: `monitoring-vsat/scripts/perbarui-otomatis.sh, baris 130–152, 169–189`.*

Skrip ini dijalankan cron di server setiap 5 menit. Commit baru dipasang hanya bila hasil job CI untuk commit itu success. Perubahan besar (migrasi, schema.sql, Dockerfile, docker-compose, atau pesan commit berisi [manual]) tidak dipasang otomatis.

Sebelum memasang, database dicadangkan, lalu kode diperbarui dan image dibangun ulang. Bila /api/health tidak sehat atau tidak menunjukkan commit baru, server kembali ke commit sebelumnya, dan commit yang gagal tidak dicoba lagi.

### Gambar L.31 Uji API otomatis

![Gambar L.31 Uji API otomatis](gambar/kode/L31-uji-api.png)

*Gambar L.31 Uji API otomatis. Sumber: `monitoring-vsat/scripts/test-api.mjs, baris 71–118`.*

Uji API memanggil server sungguhan (hanya boleh di localhost) dan memeriksa perilaku penting satu per satu. Contoh pada gambar: bulan dihitung menurut WIB, data tidak bisa dibaca tanpa login (401), password salah ditolak, login yang benar mendapat cookie sesi dan peran admin, sesi tetap berlaku di permintaan berikutnya, dan permintaan tulis dari situs lain ditolak (403).

Seluruh uji API berisi 51 pemeriksaan dan dijalankan di CI pada setiap push.
