# Hasil pemeriksaan

Pemeriksaan terakhir: 10 Desember 2026, pada kode commit `05e5c15` (dokumen yang diperbarui
sesudahnya tidak mengubah kode). Setiap putaran memakai database baru berisi data dummy
(`npm run demo`); source code tidak membawa database.

| Pemeriksaan | Perintah | Hasil |
| --- | --- | --- |
| Cek tipe TypeScript | `npx tsc -b` | lulus |
| Lint | `npm run lint` | lulus, tanpa temuan |
| Format | `npm run format:check` | lulus |
| Build tampilan dan server | `npm run build`, `npm run build:server` | lulus |
| Uji API | `npm run test:api` | 61/61 lulus |
| Uji browser (Playwright, Chromium) | lihat di bawah | 216/216 lulus, tanpa galat konsol |
| CI GitHub Actions | semua di atas, lalu build image Docker dan cek `/api/health` | lulus |
| Server percobaan (Docker) | pembaruan otomatis setelah CI lulus | terpasang, `/api/health` sehat |

**Uji API** (`scripts/test-api.mjs`) menguji server yang sedang berjalan: login dan sesi (password
salah, logout mengakhiri sesi), penolakan permintaan dari asal lain, akun pengguna (password minimal
12 karakter, ganti password, admin tidak bisa menonaktifkan diri sendiri), tambah dan ubah Customer
dan Remote, alur NPR (Pending, Eskalasi dengan TT, TT ganda ditolak, Close butuh report teknisi bila
ada TT, riwayat NPR Closed tidak bisa diubah), TT Gamas (Close butuh report), Laporan SLA, data
master, dan daftar NPR.

**Uji browser** dijalankan di laptop (1366×820 dan 1920 px) dan HP (Pixel 7, juga lebar 360 px):
login, Dashboard, NPR dari dibuat sampai Close (termasuk dialog konfirmasi dan pesan validasi
berbahasa Indonesia), Trouble Ticket dan unduh PDF TT, TT Gamas dari dibuat sampai ditutup dan unduh
PDF, Laporan SLA, Customer dan Remote (tambah dan ubah), Pengguna, filter dan pencarian yang
tersimpan di alamat (Back dan F5), tautan ke detail (termasuk menu yang tetap Trouble Ticket saat NPR
dibuka dari daftar TT), kartu Dashboard yang membuka daftar yang sesuai, tombol Simpan/Kirim di
dialog panjang yang terlihat tanpa menggulir, muat ulang otomatis, teks yang tidak terpotong, dan
tampilan tanpa geser samping di HP. Skrip uji ini (`uji-browser.cjs`) ada di repository
pengembangan dan dijalankan oleh CI; tidak ikut di folder aplikasi.

## Belum diuji

- `MULAI-WINDOWS.cmd` belum dijalankan di Windows sungguhan. Setiap langkahnya (pasang dependensi,
  build, setup, data dummy, start) sudah dicoba di Linux dari salinan bersih.
- Deployment Cloudflare (Workers dan D1) tidak diuji pada pemeriksaan ini; yang diuji adalah server
  Node.js dengan SQLite (cara cepat dan Docker).
- Browser selain Chromium (Safari, Firefox) dan HP sungguhan.

## Uji penerimaan di laptop

Alur singkat untuk dicoba sendiri setelah aplikasi berjalan (rincian di PANDUAN-MULAI.md bagian B):

1. Login salah → pesan galat; login benar → Dashboard; refresh tetap masuk.
2. NPR Baru: cari Site ID atau lokasi, pilih site → customer, Jarkom, dan Data Site terisi
   otomatis. Simpan NPR → detail NPR terbuka.
3. Tambah Tindakan Problem dengan Pending Customer → status Pending.
4. Eskalasi Service dengan instruksi Maintenance → Kirim TT → Unduh PDF TT.
5. Close sebelum ada report ditolak; isi Report Teknisi, lalu Close dengan Kembali Online →
   dialog ringkasan → NPR Closed.
6. TT Gamas Baru untuk beberapa site → perkembangan → Tutup TT Gamas → Unduh PDF.
7. Daftar NPR: cari, Filter, Ekspor CSV. Laporan SLA: pilih bulan, Ekspor CSV.
8. Menu Pengguna (admin): Tambah Akun helpdesk, login dengan akun itu, lalu Keluar.
