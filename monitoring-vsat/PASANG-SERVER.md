# Memasang NPR di server sendiri (Docker)

Panduan ini untuk server Linux dengan Docker. Aplikasi berjalan di dalam
container, hanya terbuka di `127.0.0.1:3000`, lalu dibuka dari luar lewat
reverse proxy (misalnya Nginx, atau situs reverse proxy di aaPanel). Node.js
tidak perlu dipasang di server.

Isi container:

- tampilan (React) dan server Node.js dalam satu image `npr-kp`;
- database SQLite di volume Docker `npr-kp_npr-data` (`/data/npr.sqlite` di
  dalam container);
- zona waktu WIB.

Contoh di bawah memakai folder `/opt/npr`. **Folder aplikasi** adalah folder
yang berisi `docker-compose.yml` dan `package.json`. Bila aplikasi ada di
subfolder repo Anda, masuk ke subfolder itu.

## 1. Ambil kode

Dari repo Git Anda (ganti alamatnya):

```sh
git clone https://github.com/<akun-anda>/<nama-repo>.git /opt/npr
cd /opt/npr
```

Tanpa Git: salin isi ZIP ke `/opt/npr` (misalnya dengan `scp` lalu `unzip`).

## 2. Isi alamat publik

Buat berkas `.env` di folder aplikasi, berisi alamat yang akan dibuka pengguna
(tanpa garis miring di akhir):

```sh
echo "ALAMAT_PUBLIK=https://npr.contoh.id" > .env
```

Alamat ini dipakai untuk memeriksa asal permintaan dan cookie login. Jika
salah, tombol Simpan akan ditolak dengan pesan "Asal permintaan tidak
diizinkan." Berkas `.env` tidak ikut di-commit (sudah ada di `.gitignore`).

## 3. Build dan jalankan

```sh
docker compose up -d --build
docker compose ps          # tunggu sampai status "healthy"
curl -s http://127.0.0.1:3000/api/health   # hasil: {"ok":true,...}
```

Build pertama memerlukan beberapa menit dan akses internet ke registry npm.

## 4. Buat akun admin pertama

```sh
docker compose exec app node dist/server/setup.js
```

Isi username, nama lengkap, dan password (minimal 12 karakter). Password
tidak tampil di layar dan diminta dua kali. Akun lain dibuat lewat menu
Pengguna di aplikasi. Tambahkan `--contoh` jika ingin data bank dan site contoh
(tanpa NPR) untuk percobaan.

Ganti password satu akun dari terminal (misalnya admin lupa password):

```sh
docker compose exec app node dist/server/setup.js --reset-password
```

### Data dummy (demo)

Untuk mencoba aplikasi sebelum data asli masuk: 6 customer bank fiktif,
20 remote, 50 NPR (Open, Pending, Eskalasi, Closed) dengan kasus gangguan yang
umum, 19 TT, dan 4 TT Gamas. Tanggalnya dibuat dari awal bulan lalu sampai
saat perintah dijalankan, jadi Dashboard dan Laporan SLA langsung berisi.

```sh
docker compose exec -T app node dist/server/demo.js          # isi
docker compose exec -T app node dist/server/demo.js --hapus  # hapus
```

- Pengisian hanya berjalan bila database belum berisi NPR atau TT Gamas.
- Data dicatat atas nama akun admin pertama, jadi buat akun admin dulu.
- `--hapus` menghapus customer demo beserta remote, NPR, TT, dan Gamas-nya,
  lalu nomor dokumen kembali mulai dari 0001. Akun pengguna dan data lain
  tidak ikut terhapus. Jalankan sebelum data asli mulai dicatat.
- Kedua perintah membuat cadangan lebih dulu di `/data/cadangan/`.

## 5. Domain, reverse proxy, dan HTTPS

1. DNS: buat A record untuk subdomain, mengarah ke IP server.
2. Reverse proxy ke `http://127.0.0.1:3000` dengan header `Host` diteruskan.
   - **aaPanel:** menu **Website**, tambah situs dengan domain tersebut (tanpa
     database dan FTP, PHP "Static"). Di pengaturan situs, **Reverse proxy**:
     target `http://127.0.0.1:3000`, kirim domain `$host`.
   - **Nginx biasa:** di blok `server` untuk domain itu:

     ```nginx
     location / {
       proxy_pass http://127.0.0.1:3000;
       proxy_set_header Host $host;
       proxy_set_header X-Forwarded-Proto $scheme;
     }
     ```

3. HTTPS: pasang sertifikat (misalnya Let's Encrypt) dan alihkan HTTP ke
   HTTPS. Alamat di `.env` harus sama dengan alamat yang dibuka pengguna.
4. Buka alamatnya di browser dan login dengan akun admin.

## 6. Cadangan database

```sh
docker compose exec -T app node dist/server/cadangan.js
```

Cadangan disimpan di `/data/cadangan/` di dalam container (30 terakhir).
Untuk menyalin ke folder server:

```sh
docker compose cp app:/data/cadangan ./cadangan
```

Agar berjalan otomatis setiap hari, jadwalkan lewat cron (atau menu **Cron**
aaPanel, jenis Shell Script), misalnya pukul 01.00:

```sh
0 1 * * * cd /opt/npr && docker compose exec -T app node dist/server/cadangan.js
```

## 7. Memperbarui aplikasi

Setelah kode baru ada di repo Anda:

```sh
cd /opt/npr
docker compose exec -T app node dist/server/cadangan.js   # cadangan dulu
git pull --ff-only
NPR_VERSI=$(git rev-parse --short=7 HEAD) docker compose up -d --build
curl -s http://127.0.0.1:3000/api/health   # "versi" menunjukkan commit baru
```

`NPR_VERSI` hanya label versi di `/api/health`; boleh dilewati. Perubahan
struktur database (folder `migrations/`) dijalankan otomatis saat container
mulai. Data tetap ada di volume.

## Perintah lain

| Keperluan | Perintah |
| --- | --- |
| Lihat log | `docker compose logs -f app` |
| Mulai ulang | `docker compose restart app` |
| Hentikan | `docker compose down` (data tetap ada) |

Jangan jalankan `docker compose down -v`: perintah itu menghapus volume
database.
