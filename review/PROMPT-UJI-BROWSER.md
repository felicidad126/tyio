# Prompt uji aplikasi NPR untuk agent browser

Prompt untuk agent browser yang menguji NPR dari sisi pemakai: login, NPR dari dibuat sampai
Close, TT, TT Gamas, Laporan SLA, akun pengguna, dan tampilan HP. Isinya sesuai aplikasi di commit
`03c7f88` (7 Desember 2026): kategori pending hanya Pending TM dan Pending Customer, ditambah hasil
perbaikan UI/UX fase 1–8 dan perbaikan critique ulang (`RENCANA-PERBAIKAN-UI.md`,
`HANDOVER-PERBAIKAN-UI.md` bagian 8): dialog konfirmasi Tutup NPR dan Tutup TT Gamas, kotak cari
site di NPR Baru (tombol "Buka NPR/…" bila site masih punya NPR aktif), daftar NPR dan daftar TT
yang dibuka dengan saringan Aktif (dengan petunjuk bila yang dicari berstatus lain), Ubah Remote
dan Customer, pintasan keyboard, dan panel Gamas aktif di atas Dashboard.

Versi 27 November sudah dicoba utuh di server lokal berisi data demo. Harapan yang berubah sejak itu
diambil dari kode `03c7f88` (kelompok perbaikan P-3), dan hampir semuanya juga diperiksa
`uji-browser.cjs` (205 cek). Alur
lengkap prompt versi ini belum dijalankan ulang oleh agent.

Uji otomatis `review/uji/uji-browser.cjs` sudah dijalankan CI di setiap push. Prompt ini melengkapinya
dengan alur yang membuat data baru (NPR, TT, Gamas, akun), yang tidak dilakukan uji otomatis.

## Sebelum dijalankan

- **Tempat uji.** Pilih salah satu:
  - database percobaan di laptop atau server lokal; atau
  - https://kp.helonoia.com, **hanya selama data demo masih ada**. NPR dan Gamas yang dibuat agent
    memakai remote demo, jadi ikut terhapus saat data demo dihapus (`PROMPT-DATA-DEMO.md` bagian
    B). Akun `uji-helpdesk` tidak bisa dihapus, hanya dinonaktifkan; langkah 10 menonaktifkannya.
- **Isian dalam kurung siku** di prompt (alamat dan akun admin) diganti sendiri saat menempel ke
  agent. Jangan simpan password di repo atau berkas apa pun.
- **Berkas lampiran:** siapkan satu gambar PNG atau JPG kecil (di bawah 500 KB).

## Prompt

```text
Kamu menguji aplikasi web NPR (Network Problem Report) milik helpdesk
PT. Tangara Mitrakom. Aplikasi ini mencatat gangguan jaringan ATM: NPR
(laporan gangguan per site), TT (Trouble Ticket untuk teknisi), TT Gamas
(gangguan massal), dan Laporan SLA.

Alamat aplikasi: [ALAMAT, mis. https://kp.helonoia.com]
Akun admin: username [USERNAME ADMIN], password [PASSWORD ADMIN]

ATURAN:
- Jangan menonaktifkan, mengubah, atau mereset password akun admin di atas.
- Akun uji yang kamu buat: username uji-helpdesk, nama "Helpdesk Uji",
  password buatanmu sendiri (minimal 12 karakter). Jangan memakai password
  asli siapa pun, dan jangan menuliskan password di laporan.
- Pakai customer dan remote yang sudah ada. Jangan menambah customer atau
  remote. Data remote hanya diubah di langkah 12, dan nilainya dikembalikan.
- Semua waktu memakai WIB. Mulai Gangguan, Waktu Tindakan, dan Kembali Online
  di TT Gamas sudah terisi waktu sekarang; biarkan apa adanya. Kembali Online
  saat menutup NPR sengaja kosong: isi dengan tanggal dan jam yang sama
  dengan Waktu Tindakan.
- Ikuti langkah berurutan. Jika satu langkah gagal, catat lalu lanjutkan
  sebisanya.
- Ambil tangkapan layar setiap kali ada yang tidak sesuai harapan.
- Status NPR ditulis Open, Pending, Eskalasi, Closed. Status TT Gamas
  ditulis Open, Ditangani, Closed.
- Jangan laporkan hal di bagian "BUKAN KESALAHAN" sebagai kesalahan.

LANGKAH UJI

1. Login
   a. Login dengan password salah. Harapan: pesan "Username atau password
      salah." di atas tombol Masuk.
   b. Login dengan akun admin. Harapan: Dashboard terbuka, kanan atas
      menampilkan nama admin dan tulisan "Admin".

2. Menu samping
   Harapan: empat kelompok:
   - Operasional: Dashboard, NPR, Trouble Ticket, TT Gamas
   - Laporan: Laporan SLA
   - Data Master: Customer, Remote
   - Admin: Pengguna

3. NPR baru
   a. Buka menu NPR, klik "NPR Baru". Harapan: isian pertama "Site ID atau
      Lokasi" berupa kotak cari; tidak ada pilihan Jarkom atau Customer.
   b. Ketik sebagian Site ID atau nama lokasi, pilih satu hasil (klik, atau
      panah bawah lalu Enter). Harapan: Customer, Jarkom, dan Data Site
      terisi otomatis dari site itu. Bila site itu masih punya NPR aktif,
      muncul peringatan kuning "Site ini masih punya NPR aktif: NPR/…",
      tombol utama menjadi "Buka NPR/…" (paling kanan; membuka NPR itu), dan
      tombol simpan menjadi "Tetap buat NPR baru" (NPR tetap boleh dibuat).
      Pilih site yang tidak memunculkan peringatan itu. Harapan: tombol
      kembali "Simpan NPR".
   c. Buka pilihan "Kondisi Remote". Harapan: dikelompokkan "Gangguan" (ATM
      Offline, Remote Down, Remote Idle) dan "Pekerjaan" (Relokasi, Reposisi,
      Maintenance, Preventive Maintenance, Lainnya). Pilih "Remote Down",
      isi Catatan Awal, lalu klik "Simpan NPR".
      Harapan:
      - pesan "NPR berhasil dibuat.";
      - detail NPR baru langsung terbuka (alamat /npr/<angka>);
      - nomor berbentuk NPR/TAHUN/BULAN/NNNN (empat angka urut, bulan
        sekarang WIB);
      - status Open, ditandai kotak berongga (bukan kotak penuh);
      - kotak Pending berisi "Pending TM" dan "Menunggu tindakan TM";
      - riwayat "NPR Dibuat" bertuliskan "Remote Down · Pending TM";
      - tidak ada tulisan "Belum Dikategorikan" atau "Create NPR" di mana pun.
   d. Kembali ke menu NPR dan buat satu NPR lagi dengan cara yang sama.
      Harapan: nomornya tepat satu lebih besar dari NPR sebelumnya.

4. Tindakan pada NPR pertama dari langkah 3 (buka dari daftar NPR)
   a. Lihat panel "Tambah Tindakan". Harapan: pilihan Tindakan hanya
      Problem, Eskalasi Service, dan Close (Report Teknisi belum ada karena
      belum ada TT). Pilih Problem. Harapan: isian "Kondisi Remote" dan
      "Pending oleh" tampil; "Pending oleh" sudah terisi "Pending TM".
   b. Ubah "Pending oleh" menjadi "Pending Customer". Harapan: muncul
      pengingat kuning yang diawali "Pending Customer hanya untuk penyebab
      di luar jaringan yang sudah dicek teknisi".
   c. Isi Catatan Tindakan, lampirkan berkas gambar lewat "Pilih File", lalu
      klik "Simpan Tindakan".
      Harapan:
      - pesan "Tindakan berhasil disimpan.";
      - status Pending dan kotak Pending berisi "Pending Customer";
      - riwayat menampilkan Problem dengan "Pending Customer" dan nama
        berkas lampiran.
   d. Klik nama berkas lampiran di riwayat. Harapan: berkas terunduh.
   e. Pilih Tindakan "Eskalasi Service". Harapan: keterangan "Form Trouble
      Ticket untuk NPR/..." dan isian Instruksi (Maintenance). Isi
      "Catatan Problem dari NOC", lalu klik "Kirim TT".
      Harapan:
      - pesan "TT berhasil dibuat. PDF dapat diunduh di atas.";
      - status Eskalasi dan kotak Pending kembali "Pending TM";
      - muncul bagian Trouble Ticket bernomor TT/TAHUN/BULAN/NNNN;
      - tombol "Unduh PDF TT" muncul di atas;
      - PDF TIDAK terunduh otomatis.
   f. Harapan: pilihan Tindakan sekarang Problem, Report Teknisi, dan
      Close. Tambah tindakan Problem dengan "Pending TM". Harapan: status
      TETAP Eskalasi.
   g. Klik "Unduh PDF TT". Harapan: berkas TT-TAHUN-BULAN-NNNN.pdf terunduh,
      berisi kop perusahaan, data site, kotak hasil pekerjaan teknisi, dan
      tempat tanda tangan teknisi dan helpdesk.
   h. Pilih Close. Harapan: "Kondisi Remote" dan "Pending oleh" tidak
      tampil, tombol "Tutup NPR" tidak bisa diklik, dan tampil keterangan
      "NPR dengan TT hanya dapat ditutup setelah report teknisi dicatat."
   i. Pilih Report Teknisi, isi Nama Teknisi dan isi report, lalu simpan.
      Harapan: status masih Eskalasi; di bagian Trouble Ticket, Teknisi dan
      Report sudah terisi.
   j. Pilih Close dan isi catatan. Harapan: isian "Kembali Online" kosong.
      Klik "Tutup NPR" tanpa mengisinya. Harapan: tidak ada yang terkirim
      dan tidak ada dialog; di bawah Kembali Online tertulis "Wajib diisi."
      (bahasa Indonesia, bukan pesan bawaan browser). Lalu isi Kembali
      Online dengan tanggal 01/01/2026 jam 10:00 dan klik "Tutup NPR".
      Harapan: dialog tidak terbuka; di bawah isian tertulis "Kembali Online
      harus di antara awal gangguan (…) dan waktu tindakan (…)".
   k. Isi Kembali Online (tanggal dan jam sama dengan Waktu Tindakan), klik
      "Tutup NPR". Harapan: dialog "Tutup NPR/…?" dengan tulisan "Yang sudah
      ditutup tidak bisa diubah lagi.", baris "Mulai → Kembali Online",
      "Durasi", dan "Dihitung SLA" berisi "Ya (ada TT Maintenance)". Klik
      "Kembali". Harapan: dialog tertutup, isian tetap utuh, NPR belum
      tertutup.
   l. Klik "Tutup NPR" lagi, lalu "Tutup NPR" di dialog.
      Harapan:
      - status Closed, muncul "Kembali Online" dan "Selesai dalam ...";
      - kotak Pending berisi "—" dan "NPR sudah ditutup" (bukan lagi
        "Menunggu tindakan TM");
      - riwayat tetap menampilkan kategori pending setiap tindakan;
      - panel Tambah Tindakan hilang.

5. Daftar NPR
   a. Buka menu NPR. Harapan: daftar langsung tersaring dengan penanda
      "Status: Aktif" (bertanda ×); tidak ada NPR Closed.
   b. Ketik nomor NPR kedua dari langkah 3 di kotak "Cari NPR, TT, Site,
      atau Lokasi". Harapan: tertulis "1 NPR sesuai filter" dan hanya NPR
      itu yang tampil.
   c. Kosongkan pencarian, lalu cari NPR pertama (yang sudah Closed) selagi
      penanda "Status: Aktif" masih ada. Harapan: "Tidak ada NPR aktif yang
      cocok … Ada 1 NPR berstatus lain yang cocok." dan tombol "Cari di semua
      status". Klik tombol itu. Harapan: kata kunci tetap, alamat berisi
      status=semua, NPR itu tampil dengan kolom Pending berisi "—". Buka
      detail NPR itu, lalu tekan Back browser, lalu F5. Harapan: pencarian
      dan "semua status" tetap, tidak kembali ke saringan Aktif.
   d. Kosongkan pencarian. Klik "Filter", lalu coba Status, Customer, dan
      Tanggal Mulai Gangguan (Dari, Sampai). Harapan: jumlah dan isi tabel
      berubah sesuai filter, dan tetap sama setelah F5. "Hapus Filter"
      mengembalikan semua NPR (semua status).
   e. Ganti jumlah baris (10, 25, 50, atau 100 Baris) dan pindah halaman
      dengan tombol panah. Harapan: penanda halaman (mis. "1 / 3") sesuai.
   f. Hapus pencarian dan buka menu NPR lagi. Harapan: daftar Aktif sudah
      berurut dari gangguan terlama (panah naik di kolom "Mulai"), sama
      dengan tabel NPR Aktif di Dashboard. Klik kepala kolom "Mulai" dua
      kali. Harapan: klik pertama mengurutkan dari gangguan terbaru (panah
      turun), klik kedua kembali ke yang terlama (panah naik).
      Kolom "Tindakan Terakhir" berisi catatan terakhir dan di bawahnya
      waktu dan pelakunya (mis. "3 jam lalu · Admin"). Klik kepala kolom itu.
      Harapan: NPR yang paling lama tidak ditindaklanjuti tampil paling atas.
   g. Klik "Ekspor CSV". Harapan: berkas Laporan-NPR.csv terunduh, berisi
      semua NPR yang cocok dengan filter (bukan hanya satu halaman).
   h. Klik di luar isian (mis. judul "NPR"), lalu tekan "/". Harapan: kursor
      pindah ke kotak cari. Di laptop, kotak cari menampilkan petunjuk "/".
   i. Tekan Ctrl dan klik nomor NPR di tabel. Harapan: detail NPR terbuka
      di tab baru.

6. Dashboard
   a. Buka Dashboard. Harapan:
      - empat kartu: NPR Aktif, Aktif Lebih dari 48 Jam, Aktif 24–48 Jam,
        TT Menunggu Report;
      - di bawah judul tertulis "Diperbarui HH.MM" (data dimuat ulang
        otomatis tiap 60 detik);
      - tabel "NPR Aktif" langsung di bawah kartu, lalu grafik "NPR Masuk
        per Hari" di bawahnya;
      - panel "Pihak yang Ditunggu" hanya berisi Pending TM dan Pending
        Customer;
      - panel "Gangguan Massal Aktif": bila ada TT Gamas aktif, tepat di
        bawah kartu angka (di atas tabel NPR Aktif); bila tidak ada, di
        bawah bersama Pihak yang Ditunggu dengan tulisan "Tidak ada
        gangguan massal aktif.";
      - tiap kartu angka menampilkan panah kecil samar di kanan bawah.
   b. Klik kartu "Aktif Lebih dari 48 Jam". Harapan: daftar NPR tersaring
      dengan penanda "Aktif Lebih dari 48 Jam", dan jumlahnya sama dengan
      angka di kartu, tanpa penanda status tambahan. Klik × pada penanda.
      Harapan: filter hilang dan daftar menampilkan semua status (alamat
      berisi status=semua).
   c. Kembali ke Dashboard, klik "Pending Customer" di panel Pihak yang
      Ditunggu. Harapan: daftar tersaring, jumlahnya sama dengan angka di
      panel.
   d. Kembali ke Dashboard, klik salah satu baris tabel NPR Aktif. Harapan:
      detail NPR itu terbuka. Tekan tombol Back browser. Harapan: kembali ke
      Dashboard, bukan keluar dari aplikasi.
   e. Di Dashboard, klik di luar isian lalu tekan "N". Harapan: halaman NPR
      Baru terbuka. Tekan Alt+N di Dashboard. Harapan: tidak pindah halaman.
      Buka menu akun di kanan atas. Harapan: ada "Pintasan keyboard" berisi
      "Cari di daftar /" dan "NPR Baru N".

7. Trouble Ticket
   Buka menu Trouble Ticket. Harapan: daftar langsung tersaring dengan
   penanda "Status NPR: Aktif" (bertanda ×). TT yang report-nya belum masuk
   menampilkan "Menunggu Report" (kotak kuning) dan di bawahnya "sejak …"
   (lama menunggu). Ketik nomor TT dari langkah 4 (NPR-nya sudah Closed) di
   kotak cari. Harapan: "Tidak ada TT dengan NPR aktif yang cocok dengan
   "…". Ada 1 TT lain yang cocok." dan tombol "Cari di semua status". Klik
   tombol itu. Harapan: TT itu tampil, kata kunci tetap, alamat berisi
   status=semua. Klik tombol PDF pada barisnya. Harapan: PDF TT terunduh.

8. TT Gamas
   a. Buka TT Gamas, klik "TT Gamas Baru". Harapan: bagian "Site Terdampak"
      punya kotak cari, saringan Customer dan Jarkom, dan "Pilih semua
      hasil". Ketik sebagian nama kota di kotak cari. Harapan: daftar
      menyempit. Kosongkan lagi. Isi Lokasi Penanganan dan Catatan Problem,
      centang dua site, lalu klik "Kirim TT Gamas".
      Harapan:
      - pesan "TT Gamas berhasil dibuat. PDF dapat diunduh dari halaman
        detail.";
      - detail langsung terbuka, bernomor GAMAS/TAHUN/BULAN/NNNN, status Open;
      - di daftar Site Terdampak, tiap site menampilkan NPR aktifnya (tautan
        dan status) atau "Tanpa NPR aktif";
      - PDF TIDAK terunduh otomatis.
   b. Di panel "Perbarui Penanganan", isi Catatan Perkembangan lalu klik
      "Simpan Perkembangan". Harapan: pesan "Perkembangan Gamas berhasil
      disimpan.", status Ditangani, riwayat bertambah.
   c. Sebelum dicentang, label isian bertuliskan "Report Teknisi" dengan
      petunjuk "Diisi saat menutup" (tanpa "(opsional)"). Centang "Tutup TT
      Gamas". Harapan: muncul isian "Kembali Online"
      (terisi waktu sekarang), label menjadi "Report Teknisi (wajib untuk
      menutup)", dan tombol berubah menjadi "Tutup TT Gamas".
   d. Biarkan Report Teknisi kosong, isi catatan, klik "Tutup TT Gamas".
      Harapan: tidak ada yang terkirim; di bawah Report Teknisi tertulis
      "Wajib diisi.".
   e. Isi Report Teknisi, klik "Tutup TT Gamas". Harapan: dialog "Tutup
      GAMAS/…?" berisi "Mulai → Kembali Online", "Durasi", dan jumlah site
      terdampak. Klik "Kembali". Harapan: dialog tertutup, isian utuh. Klik
      "Tutup TT Gamas" lagi, lalu "Tutup TT Gamas" di dialog. Harapan: pesan
      "TT Gamas berhasil ditutup.", status Closed, panel Perbarui Penanganan
      hilang.
   f. Klik "Unduh PDF". Harapan: berkas GAMAS-TAHUN-BULAN-NNNN.pdf terunduh.

9. Laporan SLA
   a. Buka Laporan SLA. Harapan: periode bulan sekarang (mis. "Desember
      2026", "masih berjalan") dengan label "Sementara" di samping judul,
      Target SLA 99,50%, dan tabel SLA per site. Kolom Capaian bertuliskan
      "Sementara: tercapai" (abu) atau "Sementara: di bawah target" (kuning,
      bukan merah). Tombol bulan berikutnya tidak bisa diklik.
   b. Klik bulan sebelumnya, lalu tekan F5. Harapan: tetap di bulan yang
      dipilih, tanpa label "Sementara"; Capaian "Tercapai" (hijau) atau
      "Di Bawah Target" (merah).
   c. Klik "Ekspor CSV". Harapan: berkas SLA-TAHUN-BULAN.csv terunduh.

10. Akun pengguna
    a. Buka menu Pengguna, klik "Tambah Akun". Isi username uji-helpdesk,
       Nama Lengkap "Helpdesk Uji", peran Helpdesk, dan password 11
       karakter, lalu klik "Simpan". Harapan: akun tidak tersimpan dan di
       bawah isian password tertulis "Minimal 12 karakter.".
    b. Tekan Esc. Harapan: form tertutup.
    c. Buka lagi "Tambah Akun", isi seperti di atas dengan password minimal
       12 karakter, lalu simpan. Harapan: pesan "Akun uji-helpdesk berhasil
       dibuat." dan akun tampil di tabel dengan status Aktif.
    d. Klik tombol aksi (titik tiga) di baris akun admin yang sedang
       dipakai. Harapan: hanya "Ubah Nama dan Peran" dan "Reset Password",
       tanpa "Nonaktifkan".
    e. Buka menu akun di kanan atas, klik "Keluar". Login sebagai
       uji-helpdesk. Harapan: kanan atas bertuliskan "Helpdesk", dan menu
       samping tanpa kelompok Admin (Pengguna). Buka alamat /pengguna.
       Harapan: tulisan "Menu ini hanya untuk admin."
    f. Sebagai helpdesk, buat satu NPR. Harapan: di detailnya, "Dibuat
       oleh" dan riwayat "NPR Dibuat" mencantumkan "Helpdesk Uji".
    g. Buka menu akun, klik "Ganti Password". Isi password lama yang salah.
       Harapan: ditolak dengan pesan "Password lama salah." di dalam form.
       Lalu ganti dengan benar. Harapan: pesan "Password berhasil diganti."
    h. Keluar, login lagi sebagai admin. Di menu Pengguna, buka tombol aksi
       pada uji-helpdesk, klik "Nonaktifkan". Harapan: dialog "Nonaktifkan
       akun @uji-helpdesk?". Klik "Kembali". Harapan: akun tetap Aktif.
       Ulangi, lalu klik "Nonaktifkan" di dialog. Harapan: pesan "Akun
       uji-helpdesk dinonaktifkan." dan status Nonaktif. Keluar, coba login
       sebagai uji-helpdesk. Harapan: ditolak dengan pesan "Akun ini sudah
       dinonaktifkan. Hubungi admin."

11. Alamat per halaman
    a. Login sebagai admin, buka detail salah satu NPR, lalu tekan F5.
       Harapan: tetap di detail NPR yang sama. Judul tab browser berisi
       nomor NPR dan Site ID (mis. "NPR/2026/12/0012 · PMD-0303"), dan
       breadcrumb di atas bertuliskan "NPR / NPR/2026/12/0012".
    b. Salin alamat detail NPR itu, buka di tab baru. Harapan: detail yang
       sama terbuka.

12. Data master (lebar jendela sekitar 1366 piksel)
    a. Buka Remote. Harapan: kolom "Status" di ujung kanan berisi penanda
       "NPR aktif" (kotak kecil merah + teks, seperti penanda status lain)
       untuk site yang punya NPR aktif (kosong untuk yang lain). Klik salah
       satu "NPR aktif". Harapan: detail NPR itu terbuka. Di Customer,
       rata-rata SLA bulan ini yang di bawah target berwarna kuning.
    b. Kembali ke Remote, klik ikon pensil "Ubah" di salah satu baris.
       Harapan: dialog "Ubah Remote <Site ID>"; Customer dan Site ID tampil
       sebagai teks dengan keterangan "Tidak bisa diubah karena riwayat NPR
       memakai nilai ini"; isian lain berisi nilai sekarang; di bawah judul
       ada keterangan bahwa PDF yang sudah diunduh tidak berubah.
    c. Catat Telepon PIC yang lama, ganti dengan nomor lain, klik "Simpan".
       Harapan: pesan "Remote berhasil diubah." dan nomor baru tampil di
       daftar Remote dan di Data Site detail NPR site itu. Lalu kembalikan
       nomor lama dengan cara yang sama.
    d. Buka Customer, klik ikon pensil di salah satu baris. Harapan: dialog
       "Ubah Customer", tetap di halaman Customer (tidak pindah ke Remote),
       Kode tampil sebagai teks yang tidak bisa diubah, Nama Bank berisi
       nama sekarang. Klik "Batal" tanpa menyimpan.

13. Keterbacaan
    Harapan: tidak ada tulisan yang terlalu kecil untuk dibaca (judul kolom,
    label status, keterangan kecil), dan teks abu-abu tetap jelas terbaca.
    Isi tabel 14 piksel, baris kedua 13 piksel.

14. Lebar HP
    Ubah lebar jendela menjadi sekitar 390 piksel (atau emulasi HP), lalu
    buka Dashboard, NPR, detail NPR, Trouble Ticket, dan TT Gamas. Harapan:
    - menu dibuka lewat tombol ☰ di kiri atas;
    - daftar NPR, TT, dan TT Gamas tampil sebagai kartu, tanpa perlu digeser
      ke samping;
    - di daftar NPR, penanda "Status: Aktif" dan tanda × -nya terlihat utuh;
    - form Tambah Tindakan di detail NPR bisa dipakai, dan pengingat Pending
      Customer terbaca utuh;
    - tidak ada tombol yang tertutup atau tidak bisa diklik.

BUKAN KESALAHAN (jangan dilaporkan)
- Halaman Login memuat "Proyek Kerja Praktek, Universitas Dian Nusantara"
  dan "Lupa password? Chat mimin yaa." Keduanya disengaja.
- Nama bank, lokasi, dan PIC di data demo memang fiktif.
- Tanda "—" untuk isian yang kosong.
- Saat PDF pertama diunduh, perlu jeda 1–2 detik karena pustaka PDF baru
  dimuat saat dibutuhkan.
- Tulisan "Memuat halaman…" sebentar saat sebuah menu dibuka pertama kali.
- Galat 401 di konsol browser saat halaman Login dibuka atau saat password
  salah (pemeriksaan sesi).
- Daftar NPR selalu dibuka dengan saringan "Status: Aktif" (disengaja); NPR
  Closed tampil setelah penanda itu dihapus.
- Kembali Online kosong saat menutup NPR (disengaja, supaya diisi sadar).
- Tulisan "Gagal memperbarui sejak HH.MM. Muat ulang" di bawah judul Dashboard atau daftar saat
  koneksi putus sebentar (disengaja; klik "Muat ulang" atau tunggu muat ulang otomatis berikutnya).
- Pemberitahuan "Ada 1 tindakan baru di NPR ini" di detail NPR bila tindakan ditambahkan dari tab
  atau akun lain (disengaja; klik "Tampilkan").
- Kolom "Status" di Remote hanya tampil di layar di bawah 1660 piksel; di
  layar lebar diganti kolom angka yang lengkap.
- Label "Sementara: di bawah target" di Laporan SLA bisa terbungkus dua
  baris.

LAPORAN
Buat tabel dengan kolom: Langkah | Hasil (Lulus/Gagal) | Yang terlihat.
Untuk setiap yang Gagal, tulis apa yang diharapkan, apa yang terjadi, pesan
di layar (salin persis), dan lampirkan tangkapan layarnya.
Di akhir, sebutkan:
- nomor NPR, TT, dan TT Gamas yang kamu buat;
- status akhir akun uji-helpdesk (harus Nonaktif).
```
