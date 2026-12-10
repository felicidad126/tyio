# CLAUDE.md

Sebelum bekerja, baca `review/HANDOVER-SESI.md`: konteks proyek NPR, keputusan, peta kode, cara
uji, dan keadaan server.

Aturan singkat (rincian di dokumen itu):

- **Branch:**
  - Kerjakan dan push ke `Rev-NPR-Tyio` (server memasang dari branch ini).
  - `main` hanya disamakan dengan `Rev-NPR-Tyio` lewat merge bila pengguna memintanya
    (keputusan P-5, 7 Desember 2026). Jangan membuat pull request.
  - Jangan mengubah branch lain.
- **Data rahasia:** repo ini publik. Jangan menulis password, cookie, nama asli, atau ID
  database asli.
- **Bahasa:** balasan, label, komentar kode, dan pesan commit memakai Bahasa Indonesia.
- **Kode aplikasi** ada di `monitoring-vsat/`. Folder `apps/`, `packages/`, `deploy/` milik
  proyek lama.
- **Pemeriksaan setelah perubahan:**
  - `tsc -b`, lint, Prettier, build, build:server, `test:api` (61/61), uji browser (216/216).
  - Uji browser di lebar laptop dan HP.
  - Setelah push, pastikan job "Periksa NPR" (workflow NPR di GitHub Actions) lulus. Server
    hanya memasang commit yang lulus.
  - Laporkan hasilnya apa adanya.
- **Server:**
  - Jangan menyentuh container atau situs lain.
  - Jangan menjalankan `docker compose down -v`.
  - Jangan menghapus volume.
