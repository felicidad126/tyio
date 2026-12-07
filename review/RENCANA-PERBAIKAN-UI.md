# Rencana perbaikan UI/UX hasil critique 4 Desember 2026

Sumber: critique Impeccable atas https://kp.helonoia.com (commit `a7db2b6`), skor 25/40. Ada 47
temuan (F1–F47); laporan lengkapnya di `.impeccable/critique/` (lokal, tidak di-commit).
Pilihan pengguna: mulai dari alur Close dan NPR Baru, ambil semua temuan **P1 dan P2**, kerjakan di
branch `Rev-NPR-Tyio`.

Status: **keputusan K-1 sampai K-6 sudah dijawab (4 Desember 2026).** Rencana menunggu persetujuan
akhir sebelum fase 1 dimulai. Pengguna juga mengikutkan tiga temuan yang mengubah fitur: F6, F25,
dan F36 (fase 7).

## Cara kerja tiap fase

Setiap fase menjadi satu kelompok commit yang di-push bersama. Server memasang commit otomatis
setelah CI hijau, jadi satu fase harus utuh supaya pengguna tidak melihat perubahan setengah jadi.

Pemeriksaan setiap fase (dari `monitoring-vsat/`, lihat `HANDOVER-SESI.md` bagian 5):

```bash
npx tsc -b && npm run lint && npx prettier --check src server ../review/uji
npm run build && npm run build:server
```

lalu server uji dengan data demo, `uji-browser.cjs` (53 cek lama tetap lulus, ditambah cek baru
fase itu), `test:api` (51 cek lama tetap lulus, ditambah cek baru bila server berubah), dan lihat
sendiri di 1366×820 dan Pixel 7. Setelah push: job "Periksa NPR" hijau dan versi di `/api/health`
berganti.

Ukuran langkah: XS (1 berkas, kecil), S (1–2 berkas), M (3–5 berkas).

## Fase 1: Menutup NPR dan Gamas dengan aman

Selesai bila: Close NPR tidak bisa terjadi tanpa konfirmasi; isian Close hanya berisi yang dipakai;
NPR dan Gamas ditutup dengan pola yang sama.

Temuan: F1, F3, F4, F16, F22, F23.

### Langkah 1.1: Isian tab Close dan Eskalasi (S)

- Di tab Close: Status Remote dan "Pending oleh" disembunyikan. Kembali Online kosong dan wajib
  diisi. Tombolnya bertuliskan "Tutup NPR".
- Di tab Eskalasi: "Pending oleh" disembunyikan.
- Data yang terkirim tetap sah. Server memakai nilai NPR saat ini bila `remote_status` dan
  `pending_by` tidak dikirim (`worker/domain.ts:218-221`), dan selalu menyimpan TM untuk Eskalasi
  (`domain.ts:298`). Tidak ada perubahan server.
- Verifikasi: cek baru di `uji-browser.cjs` (laptop dan HP): field tersembunyi di Close dan
  Eskalasi, Kembali Online kosong, kirim tanpa Kembali Online ditolak browser.
- Berkas: `src/pages/Npr.tsx` (form tindakan sekitar baris 1290–1440, `PilihPending` 1044).
- Diblokir oleh: tidak ada.

### Langkah 1.2: Dialog konfirmasi Tutup NPR (S)

- "Tutup NPR" membuka dialog berisi No. NPR, Mulai → Kembali Online, durasi, dan "Dihitung SLA: Ya
  (ada TT Maintenance)" atau "Tidak". Pilihannya "Tutup NPR" dan "Kembali".
- "Kembali" menutup dialog dan isian tetap utuh.
- Memakai `src/components/ui/dialog.tsx` yang sudah ada. Aturan SLA dibaca dari data TT yang sudah
  dimuat halaman, tanpa hitung ulang di browser.
- Verifikasi: cek baru: dialog muncul, "Kembali" tidak mengirim apa pun (tanpa POST), "Tutup NPR"
  mengirim dan NPR menjadi Closed.
- Berkas: `src/pages/Npr.tsx`.
- Diblokir oleh: 1.1.

### Langkah 1.3: Menutup Gamas memakai pola yang sama (S)

- Checkbox "Tutup TT Gamas" tetap ada. Bila dicentang, label Report Teknisi menjadi "Report Teknisi
  (wajib untuk menutup)", tanpa "(opsional)" (F22).
- Tombol "Simpan dan Tutup" menjadi "Tutup TT Gamas", lalu dialog konfirmasi yang sama bentuknya
  dengan 1.2 (No. Gamas, Mulai → Kembali Online, jumlah site).
- Dialog dibuat sebagai komponen bersama, `KonfirmasiTutup` di `src/components/npr.tsx`.
- Verifikasi: cek baru: label berubah saat dicentang, dialog muncul, "Kembali" tanpa POST.
- Berkas: `src/pages/Gamas.tsx` (sekitar 890–925), `src/components/npr.tsx`.
- Diblokir oleh: 1.2.

### Langkah 1.4: Konfirmasi Nonaktifkan pengguna (XS)

- "Nonaktifkan" membuka dialog "Nonaktifkan akun @username? Ia tidak bisa masuk sampai diaktifkan
  kembali." "Aktifkan Kembali" tetap langsung.
- Verifikasi: cek baru: dialog muncul, "Kembali" tanpa POST. Uji ini tidak benar-benar menonaktifkan
  akun uji.
- Berkas: `src/pages/Pengguna.tsx` (133–153).
- Diblokir oleh: 1.2.

## Fase 2: NPR Baru

Selesai bila: helpdesk bisa mencari site dengan Site ID atau lokasi sebagai isian pertama, dan
diperingatkan bila site itu masih punya NPR aktif.

Temuan: F7, F2.

### Langkah 2.1: Cari site sebagai isian pertama (M)

- Isian pertama berupa kotak cari "Site ID atau Lokasi" yang menyaring semua remote (Site ID,
  lokasi, kota, nama customer). Customer dan Jarkom terisi otomatis dari site dan tampil sebagai
  teks, bukan pilihan.
- Bisa dipakai dengan keyboard (panah, Enter, Esc) dan di HP.
- Data sudah ada di `/api/master` (`worker/baca.ts:255-280`). Tidak ada perubahan server.
- Komponen baru `src/components/cari-site.tsx` memakai `popover.tsx` yang sudah ada, tanpa pustaka
  baru.
- Verifikasi: cek baru: ketik sebagian Site ID → pilih → Data Site terisi, customer dan Jarkom
  tampil; keyboard saja; Pixel 7. Uji yang membuat NPR lewat UI disesuaikan.
- Berkas: `src/pages/Npr.tsx` (`NprBaru`, 684–940), `src/components/cari-site.tsx`,
  `../review/uji/uji-browser.cjs`.
- Diblokir oleh: tidak ada.

### Langkah 2.2: Peringatan site dengan NPR aktif (S)

- Bila site yang dipilih punya `npr_aktif > 0`, muncul baris peringatan "Site ini masih punya NPR
  aktif: NPR/2026/12/0005 (Eskalasi)", dengan nomornya sebagai tautan. Nomor diambil dari
  `npr_terakhir_number` dan `npr_terakhir_status` di `/api/master`.
- Simpan tetap boleh (peringatan, bukan larangan).
- Verifikasi: cek baru dengan site demo yang punya NPR aktif: peringatan dan tautan muncul; site
  tanpa NPR aktif: tidak ada peringatan.
- Berkas: `src/pages/Npr.tsx`.
- Diblokir oleh: 2.1.

## Fase 3: Navigasi daftar dan data terkini

Selesai bila: Back dari detail mengembalikan daftar persis seperti sebelumnya; baris bisa dibuka di
tab baru dan dengan keyboard; Dashboard dan daftar memperbarui diri.

Temuan: F8, F10, F12, F15, F27, F39.

### Langkah 3.1: Filter daftar disimpan di alamat, dimulai dari daftar NPR (M)

- Hook baru `useFilterAlamat` di `src/lib/alamat.ts`. Hook ini membaca dan menulis beberapa nilai
  query (`q`, `customer`, `status`, `dari`, `sampai`, `urut`, `per`, `hal`) lewat `replaceState`,
  jadi tidak menambah riwayat Back.
- `?kondisi=` dari Dashboard tetap bekerja; link lama tidak rusak.
- `param` di `AppCtx` tetap ada untuk halaman yang memakainya.
- Verifikasi: cek baru: atur cari, filter status, urutan, dan halaman 2 → buka detail → Back → semua
  kembali; F5 di daftar → tetap; link `?kondisi=aktif` lama → tetap jalan.
- Berkas: `src/lib/alamat.ts`, `src/App.tsx`, `src/pages/Npr.tsx` (state 154–171).
- Diblokir oleh: tidak ada.

### Langkah 3.2: Terapkan ke daftar lain (M)

- TT, Gamas, Customer, Remote, Laporan SLA, dan Pengguna memakai hook yang sama.
- `?bulan=` (SLA) dan `?customer=` (Remote) tetap bekerja.
- Verifikasi: cek Back per halaman (satu filter per halaman cukup); cek lama SLA F5 tetap lulus.
- Berkas: `src/pages/Tiket.tsx`, `Gamas.tsx`, `Master.tsx`, `Sla.tsx`, `Pengguna.tsx`.
- Diblokir oleh: 3.1.

### Langkah 3.3: Baris tabel menjadi tautan (M)

- Nomor dokumen (No. NPR, No. Gamas, Kode customer) menjadi `<a href>` dengan pola `ikutiTautan`
  dari sidebar (`src/App.tsx:256`), dipindah ke `src/components/tabel.tsx` supaya bisa dipakai
  bersama. Klik di mana saja pada baris tetap membuka detail.
- Ctrl+klik dan klik tengah membuka tab baru. Tab menjangkau tautan.
- Tempatnya: `Npr.tsx:489, 542`, `Dashboard.tsx:377, 423, 510`, `Tiket.tsx:385, 453`,
  `Gamas.tsx:504, 583`, `Master.tsx:316, 385`.
- Verifikasi: cek baru: tautan punya `href` yang benar, Ctrl+klik membuka tab baru, Tab + Enter
  membuka detail; cek lama urut dan kartu HP tetap lulus.
- Berkas: berkas di atas, `src/components/tabel.tsx`.
- Diblokir oleh: tidak ada.

### Langkah 3.4: Muat ulang otomatis (S)

- `useMuat` mendapat opsi `segarkan` (ms). Data dimuat ulang diam-diam: data lama tetap tampil dan
  tanda memuat tidak muncul. Muat ulang juga saat tab kembali aktif (`visibilitychange`), dan
  berhenti selama tab tersembunyi.
- Dipakai di Dashboard, daftar NPR, TT, dan Gamas, setiap 60 detik. Kepala halaman menampilkan
  "Diperbarui 14.12".
- **Tidak dipakai di halaman detail**: form tindakan di-`key` dengan jumlah tindakan
  (`Npr.tsx:1294`), sehingga muat ulang saat orang lain menambah tindakan akan menghapus isian yang
  sedang diketik.
- Verifikasi: cek baru dengan jam Playwright dimajukan (`page.clock`): data baru muncul tanpa F5,
  dan teks "Diperbarui" berganti.
- Berkas: `src/useMuat.ts`, `src/pages/Dashboard.tsx`, `Npr.tsx`, `Tiket.tsx`, `Gamas.tsx`.
- Diblokir oleh: 3.1 (supaya muat ulang memakai filter dari alamat).

### Langkah 3.5: Galat di dekat tombol, draf form, tautan lewati (S)

- `kirim()` mengembalikan pesan galat, dan form menampilkannya di atas tombol simpan (pola halaman
  Login). Toast tetap ada. Teks cadangan diganti menjadi "Gagal menyimpan. Periksa koneksi lalu coba
  lagi." (F27)
- Draf NPR Baru dan form tindakan disimpan di `sessionStorage` per NPR, dipulihkan setelah login
  ulang, dan dihapus setelah berhasil disimpan. Lampiran tidak ikut disimpan. (F15)
- Tautan "Lewati ke konten" tampil saat difokus, menuju `<main id="konten">`. (F39)
- Verifikasi: cek baru: galat server (mis. waktu tindakan mendahului riwayat) tampil di form; ketik
  catatan → hapus cookie sesi → login → catatan kembali; Tab pertama memunculkan "Lewati ke konten".
- Berkas: `src/App.tsx`, `src/lib/app.ts`, `src/pages/Npr.tsx`.
- Diblokir oleh: 1.1, 2.1 (form yang sama).

## Fase 4: Gamas, SLA, TT, Remote

Selesai bila: Gamas Baru bisa dicari, hubungan site Gamas dengan NPR terlihat, angka SLA bulan
berjalan tidak terbaca sebagai angka final.

Temuan: F9, F13, F14, F34, F35.

### Langkah 4.1: Cari dan saring remote di Gamas Baru (S)

- Di atas daftar: kotak cari (Site ID, lokasi, kota), pilihan Customer dan Jarkom, "Pilih semua
  hasil" / "Kosongkan", dan jumlah terpilih. Site terpilih tetap tercentang walau tersaring.
- Verifikasi: cek baru: cari "JGL" → pilih semua hasil → jumlah benar; dialog bisa di-scroll di HP.
- Berkas: `src/pages/Gamas.tsx` (sekitar 140–190).
- Diblokir oleh: tidak ada.

### Langkah 4.2: Status NPR per site di detail Gamas (S)

- Query site Gamas (`worker/baca.ts:237`) ditambah nomor dan status NPR aktif site itu. Hanya
  baca, tanpa migrasi.
- Panel Site Terdampak menampilkan kotak status + No. NPR sebagai tautan, atau "Tanpa NPR aktif".
- Verifikasi: cek baru di `test:api` (field baru ada di respons detail Gamas) dan di uji browser.
- Berkas: `worker/baca.ts`, `src/lib/tipe.ts`, `src/pages/Gamas.tsx` (937), `scripts/test-api.mjs`.
- Diblokir oleh: 3.3 (pola tautan).

### Langkah 4.3: Laporan SLA bulan berjalan ditandai "Sementara" (XS)

- Untuk bulan berjalan: judul berlabel "Sementara". Kolom Capaian memakai warna netral (abu) dan
  tulisan "Sementara: di bawah target" / "Sementara: tercapai". Bulan yang sudah lewat tidak
  berubah.
- Verifikasi: cek baru: bulan ini berlabel Sementara dan tanpa merah; bulan lalu tetap merah/hijau.
- Berkas: `src/pages/Sla.tsx` (220, 275, 490, 545).
- Diblokir oleh: tidak ada.

### Langkah 4.4: Lama menunggu report di Trouble Ticket (XS)

- Di bawah "Menunggu Report" ditulis "sejak 1 hari 4 jam", dihitung dari `tickets.created_at`
  dengan `lama()` dan warna umur yang sama seperti durasi NPR.
- Verifikasi: cek baru: teks "sejak" muncul di TT tanpa report, di laptop dan kartu HP.
- Berkas: `src/pages/Tiket.tsx`; `worker/baca.ts` bila `created_at` belum ikut dikirim.
- Diblokir oleh: tidak ada.

### Langkah 4.5: Status site di Remote pada layar laptop (S)

- Di bawah 1660 px, kolom ringkas "Status" menampilkan kotak merah + "NPR aktif" (tautan ke NPR
  itu) atau kosong. Kolom lengkap di layar lebar tidak berubah.
- Verifikasi: cek baru di 1366 px: kolom Status tampil, lebar kolom lain tidak bergeser; cek lama
  1920 px tetap lulus.
- Berkas: `src/pages/Master.tsx`.
- Diblokir oleh: 3.3.

## Fase 5: Istilah dan teks

Selesai bila: tidak ada lagi istilah Inggris yang bukan istilah kerja, dan satu konsep memakai satu
nama.

Temuan: F5, F17, F20, F21.

### Langkah 5.1: Label tampilan untuk nilai yang tersimpan (S)

- "Create NPR" → "NPR Dibuat", "Create Gamas" → "Gamas Dibuat", "Other" → "Lainnya".
- **Hanya di tampilan**, lewat peta label di `src/lib/tipe.ts`. Nilai di database dan yang dikirim
  ke server tetap ("Other" dicek server di `worker/domain.ts:22`; "Create NPR" dipakai hitung SLA di
  `domain.ts:510`). Ekspor CSV memakai label tampilan.
- Tab "Problem" dan status Open/Pending/Closed tidak diubah (D-8, istilah kerja).
- Verifikasi: cek baru: riwayat NPR menampilkan "NPR Dibuat"; pilih "Lainnya" lalu kirim → server
  menerima; `test:api` tetap lulus tanpa perubahan.
- Berkas: `src/lib/tipe.ts`, `src/pages/Npr.tsx`, `Gamas.tsx` (818), `Pengguna.tsx`.
- Diblokir oleh: tidak ada.

### Langkah 5.2: Daftar kondisi remote (S)

- Satu label "Kondisi Remote" di NPR Baru dan di form tindakan (dulu "Jenis Gangguan" dan "Status
  Remote").
- Isi dropdown dikelompokkan: **Gangguan** (ATM Offline, Remote Down, Remote Idle) dan **Pekerjaan**
  (Relokasi, Reposisi, Maintenance, Preventive Maintenance, Lainnya).
- Hint di label Jarkom: "Jenis jaringan: VSAT atau M2M".
- Kolom "Gangguan" di tabel tidak diubah.
- Verifikasi: cek baru: label dan grup tampil; nilai yang dikirim sama seperti sebelumnya.
- Berkas: `src/lib/tipe.ts`, `src/pages/Npr.tsx`.
- Diblokir oleh: 1.1, 2.1.

### Langkah 5.3: Satu nama untuk site terdampak, contoh di form Remote (XS)

- "Remote Terdampak" di Gamas Baru → "Site Terdampak" (F17).
- Form Tambah Remote:
  - contoh Site ID mengikuti kode customer yang dipilih (mis. "Mis. BSK-0404");
  - contoh customer di form Customer tidak memakai nama bank sungguhan ("Mis. BSK", "Mis. Bank
    Baskara");
  - placeholder IP memakai warna muted yang sama dengan placeholder lain (F5).
- Verifikasi: cek baru: teks di Gamas Baru; contoh Site ID berubah setelah memilih customer.
- Berkas: `src/pages/Gamas.tsx` (153), `src/pages/Master.tsx` (471, 481, 1015, 1058).
- Diblokir oleh: 4.1 (dialog yang sama).

## Fase 6: Tata letak dan penanda visual

Selesai bila: Dashboard mengikuti keputusan pengguna, penanda status seragam, dan Open bisa
dibedakan dari Eskalasi tanpa mengandalkan warna saja.

Temuan: F11, F18, F19, F37, F38.

### Langkah 6.1: NPR Aktif di atas grafik (S)

- Sesuai K-2: NPR Aktif langsung di bawah kotak angka, lalu grafik "NPR Masuk per Hari" dengan
  tinggi tetap. Keputusan `e60a767` (grafik di atas NPR Aktif) dibalik.
- Di 1366×820, judul dan baris pertama NPR Aktif terlihat tanpa scroll.
- Verifikasi: cek lama "grafik di atas NPR Aktif" (1366 dan 1920 px) dibalik menjadi "NPR Aktif di
  atas grafik", ditambah cek baris pertama NPR Aktif di dalam layar pertama 1366×820; tangkapan
  layar laptop dan HP.
- Berkas: `src/pages/Dashboard.tsx`, `../review/uji/uji-browser.cjs`.
- Diblokir oleh: 3.4 (kepala Dashboard berubah di sana).

### Langkah 6.2: Penanda status dan kotak ringkasan seragam (S)

- "Menunggu Report" (TT, Gamas, detail NPR) dan capaian SLA di Customer memakai komponen status yang
  sama (kotak + teks) (F18).
- Satu komponen `Ringkasan` dipakai Dashboard dan Laporan SLA, dengan angka utama yang sama besar
  (F19).
- Verifikasi: tangkapan layar sebelum/sesudah; cek lama warna durasi tetap lulus.
- Berkas: `src/components/npr.tsx`, `Dashboard.tsx`, `Sla.tsx`, `Tiket.tsx`, `Gamas.tsx`,
  `Master.tsx`.
- Diblokir oleh: 4.3, 4.4.

### Langkah 6.3: Open dan Eskalasi bisa dibedakan (XS)

- Open: kotak berongga (garis tepi saja) warna navy. Eskalasi dan Ditangani: kotak berisi ungu.
  Bentuk membedakan, bukan hanya rona.
- Verifikasi: cek baru: penanda Open berongga, Eskalasi berisi; tangkapan layar daftar dan kartu HP.
- Berkas: `src/components/npr.tsx` (53–63).
- Diblokir oleh: 6.2.

### Langkah 6.4: Ukuran huruf (M, disetujui di K-3)

- Isi tabel dan teks utama 14 px, baris kedua 13 px, label grup sidebar 12 px.
- Lebar kolom tetap dicek ulang di 1366 px supaya tidak terpotong atau bergeser.
- Verifikasi: semua cek lama lulus; tangkapan layar setiap halaman di 1366×820 dan Pixel 7;
  pengukuran "kolom tidak bergeser saat filter diganti".
- Berkas: `src/components/tabel.tsx`, `src/index.css`, halaman yang memakai ukuran tetap.
- Diblokir oleh: 6.1, 6.2, 6.3.

## Fase 7: Fitur tambahan (disetujui di K-4)

Selesai bila: data Customer dan Remote bisa diperbaiki dari aplikasi tanpa mengubah identitasnya;
daftar NPR terbuka dengan saringan Aktif; pintasan "/" dan "N" bekerja.

Temuan: F6, F36, F25.

### Langkah 7.1: Ubah Remote dan Customer di server (S)

- Endpoint baru `POST /api/remotes/:id` dan `POST /api/customers/:id` di `worker/domain.ts`, dengan
  pola yang sama seperti `/api/users/:id` (`worker/pengguna.ts:177`). Validasinya memakai aturan
  yang sama dengan pembuatan (`domain.ts:136-160`: Jarkom, IP LAN, batas panjang).
- Sesuai K-6, yang bisa diubah:
  - Remote: lokasi, alamat, kota, provinsi, Jarkom, IP LAN, nama PIC, telepon PIC.
  - Customer: nama.
- **Dikunci** (tidak diterima server walau dikirim): Site ID, customer pemilik remote, dan kode
  customer. Alasannya, riwayat NPR dan SLA melekat pada site dan customer, dan kode customer menjadi
  awalan Site ID yang sudah ada.
- Hak akses sama dengan membuat Customer dan Remote (semua akun yang masuk). Tanpa migrasi (K-5).
- Verifikasi: cek baru di `test:api`:
  - ubah IP dan PIC berhasil, dan nilainya terbaca di `/api/master`;
  - mengirim `site_id`, `customer_id`, atau `code` tidak mengubah apa pun;
  - IP tidak valid ditolak;
  - tanpa header `Origin` ditolak 403.
- Berkas: `worker/domain.ts`, `scripts/test-api.mjs`.
- Diblokir oleh: tidak ada (bisa dikerjakan kapan saja, diletakkan di sini supaya fase 1–6 tidak
  tertunda).

### Langkah 7.2: Ubah Remote dan Customer di tampilan (S)

- Menu "Ubah" per baris di Customer dan Remote (laptop: tombol di baris, HP: di kartu). Dialognya
  memakai form yang sama dengan Tambah, berisi nilai sekarang. Kolom yang dikunci tampil sebagai teks
  dengan keterangan "Tidak bisa diubah karena riwayat NPR memakai nilai ini".
- PDF TT berikutnya memakai nilai baru. PDF yang sudah diunduh tidak berubah; ini disebut di dialog.
- Verifikasi: cek baru di uji browser (laptop dan HP): ubah telepon PIC → tampil di daftar Remote
  dan di Data Site detail NPR.
- Berkas: `src/pages/Master.tsx`.
- Diblokir oleh: 7.1, 5.3 (form yang sama).

### Langkah 7.3: Daftar NPR terbuka dengan saringan Aktif (XS)

- Membuka `/npr` tanpa parameter langsung menyaring "Aktif (belum Closed)", dengan chip yang bisa
  dihapus. Pilihan "Semua status" tersimpan di alamat (`?status=semua`), jadi Back dan F5 tidak
  mengembalikannya ke Aktif.
- Kartu Dashboard (`?kondisi=`) tidak berubah.
- Verifikasi: cek baru: `/npr` hanya NPR belum Closed; hapus chip → muncul semua, termasuk Closed
  → buka detail → Back → tetap semua. Cek lama urut No. NPR yang butuh halaman 2 diubah memakai
  `?status=semua`.
- Berkas: `src/pages/Npr.tsx`, `../review/uji/uji-browser.cjs`.
- Diblokir oleh: 3.1.

### Langkah 7.4: Pintasan keyboard "/" dan "N" (S)

- "/" memfokuskan kotak cari di halaman daftar. "N" membuka NPR Baru.
- Tidak bereaksi saat kursor berada di isian, textarea, dialog, atau dropdown, dan tidak bereaksi
  dengan Ctrl/Alt/Meta (supaya tidak bentrok dengan pintasan browser).
- Daftar pintasan tampil di menu akun.
- Verifikasi: cek baru: "/" di daftar NPR memfokuskan cari; "N" di Dashboard membuka `/npr/baru`;
  mengetik "n" di kotak catatan tidak berpindah halaman.
- Berkas: `src/App.tsx`, `src/components/tabel.tsx` (`Toolbar`).
- Diblokir oleh: 3.1.

## Fase 8: Pemeriksaan akhir

- Lihat semua halaman di laptop dan HP sekali lagi, lalu jalankan `/impeccable critique` ulang dan
  bandingkan skornya dengan 25/40.
- Perbarui `HANDOVER-SESI.md` (bagian 0, 3, 5, 7) dan `PROMPT-UJI-BROWSER.md` dengan langkah untuk
  perubahan ini.
- Diblokir oleh: fase 1–7.

## Keputusan yang diambil (4 Desember 2026)

| Kode | Keputusan | Alasan |
|---|---|---|
| K-1 | Isian pertama NPR Baru berupa kotak cari site. Pilihan Jarkom dan Customer dihapus; keduanya terisi otomatis dari site | Satu site hanya punya satu customer dan satu Jarkom, jadi pilihan itu hanya menambah klik |
| K-2 | NPR Aktif di atas grafik, membalik keputusan `e60a767` | Di 1366×820 daftar yang perlu ditindak harus terlihat tanpa scroll |
| K-3 | Ukuran huruf 13–14 px, langkah terakhir fase 6 | Teks 12 px terlalu kecil; menyentuh semua tabel, jadi dikerjakan paling akhir |
| K-4 | F6, F25, dan F36 diikutkan (fase 7) | Permintaan pengguna |
| K-5 | F6 hanya mengubah data. Menonaktifkan remote ditunda | Nonaktifkan butuh migrasi `0004` dan pemasangan manual lewat agent browser |
| K-6 | F6 mengunci Site ID, customer pemilik remote, dan kode customer | Riwayat NPR dan SLA melekat pada site dan customer; kode customer adalah awalan Site ID yang sudah ada |

## Anggapan (koreksi bila tidak setuju)

1. Kembali Online di tab Close kosong dan wajib diisi, bukan terisi jam sekarang (sesuai catatan
   T4 di handover).
2. Peringatan NPR aktif di NPR Baru hanya peringatan; NPR baru tetap boleh dibuat.
3. Filter daftar disimpan di alamat (bisa dibagikan, tahan F5), bukan di `sessionStorage`.
4. Muat ulang otomatis setiap 60 detik, hanya di Dashboard dan daftar, tidak di halaman detail.
5. Label "Kondisi Remote" menggantikan "Jenis Gangguan" dan "Status Remote"; kolom tabel "Gangguan"
   tetap.
6. SLA bulan berjalan memakai warna netral dan label "Sementara". (Diubah 7 Desember 2026 lewat
   F14 critique ulang: di bawah target kuning, tercapai abu; lihat `HANDOVER-PERBAIKAN-UI.md`.)
7. Open berupa kotak navy berongga, Eskalasi dan Ditangani kotak ungu berisi.
8. Satu push per fase. Tidak ada migrasi database, jadi semua fase terpasang lewat pembaruan
   otomatis tanpa agent browser.
9. Temuan P3 (16 buah, mis. F28 font IP, F44 placeholder HP) tidak termasuk rencana ini.

## Belum dirinci

- Menonaktifkan remote yang dibongkar (sisa F6): ditunda sampai pengguna siap dengan migrasi `0004`.
- Langkah 6.4: lebar kolom mana yang perlu diubah baru bisa diukur setelah ukuran huruf diganti
  (diteliti saat langkah itu dimulai).

## Selalu dan jangan

- Selalu: label Bahasa Indonesia, huruf awal besar saja, tanpa tanda pisah panjang di judul; cek
  di 1366×820 dan Pixel 7; cek baru di `uji-browser.cjs` untuk setiap perilaku baru.
- Selalu: nilai yang tersimpan di database dan dikirim ke server tidak berubah, kecuali langkah
  menyebutnya.
- Jangan: menyetel Status Remote ke "normal" saat Close (menimpa kolom Gangguan).
- Jangan: migrasi database, pustaka baru, atau perubahan aturan SLA.
- Jangan: mengubah Site ID, customer pemilik remote, atau kode customer lewat F6.
- Jangan: mengerjakan temuan P3 atau menonaktifkan remote tanpa persetujuan baru.
- Jangan: menyentuh `main`, branch lain, atau container lain di server.

## Kemajuan

| Fase | Langkah | Status |
|---|---|---|
| 1. Menutup NPR dan Gamas | 1.1–1.4 | Selesai (fase 1) |
| 2. NPR Baru | 2.1–2.2 | Selesai (fase 2) |
| 3. Navigasi dan data terkini | 3.1–3.5 | 3.1–3.5 selesai (fase 3 selesai) |
| 4. Gamas, SLA, TT, Remote | 4.1–4.5 | 4.1–4.5 selesai (fase 4 selesai) |
| 5. Istilah dan teks | 5.1–5.3 | 5.1–5.3 selesai (fase 5 selesai) |
| 6. Tata letak dan penanda | 6.1–6.4 | 6.1–6.4 selesai (fase 6 selesai) |
| 7. Fitur tambahan | 7.1–7.4 | 7.1–7.4 selesai (fase 7 selesai) |
| 8. Pemeriksaan akhir | | Selesai: critique ulang 28/40 (dari 25/40), dokumen serah terima diperbarui; F1, F14, F26, F6, F7, F3, F4, F5, F10, F11 critique ulang diperbaiki; lalu sesuai P-3 F12, F16, F17, F21, F22, F27, F29, F36, F37, F41, F44 (21 dari 44 temuan critique ulang) |
