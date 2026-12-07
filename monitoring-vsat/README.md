# NPR — Network Problem Report

Aplikasi tugas Kerja Praktek, Universitas Dian Nusantara: pencatatan gangguan site ATM (VSAT dan M2M), Trouble Ticket untuk teknisi, TT Gamas untuk gangguan massal, dan laporan simulasi SLA.

Baca **PANDUAN-MULAI.md** untuk panduan lengkap, **ATURAN-SLA.md** untuk aturan perhitungan simulasi SLA, **PASANG-SERVER.md** untuk memasang di server sendiri, dan **HASIL-PEMERIKSAAN.md** untuk hasil pemeriksaan terakhir.

## Jalankan lokal dengan data dummy

Source code tidak membawa database. Cara di bawah menyiapkan database lokal berisi data dummy lengkap: 6 bank, 20 site, 50 NPR, 19 TT, dan 4 TT Gamas, semuanya fiktif, dengan tanggal dari awal bulan lalu sampai hari ini. Butuh Node.js 22.13 atau lebih baru.

**Windows:** ekstrak ZIP ke folder baru, lalu klik dua kali **MULAI-WINDOWS.cmd**. Saat pertama, skrip memasang dependensi dan menyiapkan aplikasi (beberapa menit), meminta akun admin (username, nama lengkap, dan password minimal 12 karakter), lalu mengisi data dummy. Browser terbuka di http://127.0.0.1:3000; bila halaman belum tampil, tekan F5. Biarkan jendela skrip terbuka selama aplikasi dipakai. Berikutnya cukup klik dua kali lagi; data yang sudah ada tidak ditimpa.

**Terminal:** jalankan satu per satu di folder ini, lalu buka http://127.0.0.1:3000.

```sh
npm install
npm run build
npm run build:server
npm run setup:server
npm run demo
npm start
```

Database tersimpan di `data/npr.sqlite` (folder dibuat otomatis). Akun lain dibuat oleh admin lewat menu Pengguna.

## Data dummy

`npm run demo` mengisi data dummy ke database SQLite (`data/npr.sqlite`, atau `DB_PATH` bila diisi):

- Hanya berjalan bila database belum berisi NPR atau TT Gamas, supaya tidak tercampur dengan data asli. `npm run demo -- --jika-kosong` melewatinya tanpa galat (dipakai skrip Windows).
- Data dicatat atas nama akun admin pertama, jadi jalankan `npm run setup:server` dulu.
- `npm run demo -- --hapus` menghapus data dummy saja (customer demo beserta remote, NPR, TT, dan Gamas-nya); akun dan data lain tidak ikut terhapus, nomor dokumen kembali mulai dari 0001.
- Sebelum mengisi atau menghapus, database dicadangkan ke `data/cadangan/`.

Di server Docker perintahnya `docker compose exec -T app node dist/server/demo.js` (lihat PASANG-SERVER.md).

## Unggah ke GitHub sendiri

Folder ini bisa langsung menjadi repository. `.gitignore` sudah mengecualikan `node_modules`, `dist`, `data` (database), `.env`, dan `.wrangler`. Buat repository kosong di GitHub (tanpa README), lalu di folder ini:

```sh
git init -b main
git add .
git commit -m "Source code NPR"
git remote add origin https://github.com/<akun-anda>/<nama-repo>.git
git push -u origin main
```

Repository itu yang nanti di-clone di server (PASANG-SERVER.md bagian 1).

## Mode pengembang

Untuk mengubah kode dengan tampilan yang langsung diperbarui (http://localhost:5173):

```sh
npm install
npm run setup
npm run dev
```

Mode ini memakai database lokal Cloudflare yang terpisah dari `data/npr.sqlite`, dan hanya berisi 3 bank dan 6 site fiktif; NPR, TT, dan Gamas dibuat melalui aplikasi. Saat `npm run setup` pertama kali, Anda diminta membuat akun admin.

## Server sendiri (Docker)

Untuk server Linux dengan Docker (misalnya dengan aaPanel atau Nginx), aplikasi berjalan sebagai server Node.js dengan database SQLite, tanpa Cloudflare. Langkah lengkapnya di **PASANG-SERVER.md**:

```sh
echo "ALAMAT_PUBLIK=https://npr.contoh.id" > .env
docker compose up -d --build
docker compose exec app node dist/server/setup.js
```

Tanpa Docker: `npm run build && npm run build:server`, lalu `npm run setup:server` dan `npm start` (Node.js 22.13 atau lebih baru).

## Deployment Cloudflare

```sh
npx wrangler login
npm run setup:remote
npm run deploy
```

Isi `database_id` di wrangler.jsonc dengan ID database D1 Anda sebelum deploy. Setup remote meminta data akun admin jika belum ada admin. Setup aman diulang, tidak menghapus data, dan tidak menimpa akun yang sudah ada. Untuk mengganti password satu akun gunakan `npm run password:remote`.

## Validasi

```sh
npx tsc -b
npm run lint
npm run format:check
npm run build
npm run build:server
```

Uji API (61 pemeriksaan) dengan server lokal berjalan. Uji ini membuat data QA, jadi pakai database percobaan. Akun admin diisi lewat variabel lingkungan atau diketik saat diminta; bawaannya menguji mode pengembang, untuk server lokal port 3000 isi `TEST_BASE_URL`:

```sh
TEST_BASE_URL=http://127.0.0.1:3000 TEST_USERNAME=admin TEST_PASSWORD=... npm run test:api
```

Frontend React + TypeScript + Vite; backend dengan logika yang sama untuk Cloudflare Workers (D1) dan server Node.js (SQLite); PDF dibuat di browser dengan jsPDF. Dua peran: admin (termasuk mengelola akun) dan helpdesk. Monitoring awal manual; tidak ada ping atau konfigurasi perangkat.
