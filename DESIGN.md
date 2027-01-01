# Pedoman desain SDN 05 Tekarang

## Identitas
- Merah #B91C1C, merah gelap #991B1B, putih #FFFFFF, latar netral #F1F5F9, teks #1F2937.
- Inter dengan fallback system-ui; judul sans-serif; gunakan standar ukuran dan jarak di bawah.
- Gunakan foto sekolah asli dan logo pusat https://sdn05tekarang.sch.id/img/logo.webp.

## Bahasa
- Singkat, natural, konsisten. Hindari label dekoratif, pengulangan identitas dan kapital semua huruf tanpa kebutuhan.
- Nama platform: Facebook, Instagram, YouTube; username dan tautan asli tetap.
- Nama menu: Beranda, Profil, Berita, Pengumuman, Kalender, Layanan Digital, Kontak.
- Gunakan istilah yang sama pada judul, tombol, navigasi dan status; pertahankan istilah resmi administrasi bila diperlukan.

## Implementasi
- Utamakan CSS pusat dan kelas yang sudah ada; hindari override berlapis.
- Uji desktop dan HP, fokus keyboard, kontras, loading, error, dan koneksi lambat.
- Belutmetik satu-satunya pusat kendali Super Admin; target domain dan direktori tersendiri. Pertahankan noindex, autentikasi dan URL lama sampai migrasi teruji. Jangan membuat panel admin paralel.
- Jangan mengubah fungsi, data, atau format cetak saat revisi visual.
- SEO hanya untuk halaman publik; canonical dan metadata berbagi harus sesuai URL. Jangan memasukkan halaman internal ke sitemap.
- Build Tailwind lokal harus diuji sebelum CDN dilepas. Ukur performa sebelum dan sesudah.

## Standar antarmuka aplikasi internal

Berlaku untuk Belutmetik dan keenam aplikasi operasional. Sumber CSS utama: `web/panel-ui.css` (aset bersama lintas frontend); kerangka header, sidebar, login dan profil bersama: `web/panel.js`. DASI Guru dikelola di repositori terpisah.

| Komponen | Standar |
| --- | --- |
| Label ke input/select/textarea/file | 5 px |
| Antara dua field atau baris grid | 10 px |
| Jarak horizontal antar kolom | 10 px |
| Antara bagian/kartu | 16 px |
| Jarak antartombol | 8 px |
| Padding kartu | 16 px desktop, 12 px HP |
| Input, select, tanggal, file | minimal 44 px |
| Tombol utama/sekunder | minimal 44 px |
| Tombol aksi tabel | minimal 44 px |
| Textarea | minimal 88 px, dapat diperbesar vertikal |
| Radius kontrol | 10 px |
| Radius kartu | 12 px |
| Font isi field | Inter/system-ui, 16 px; file 14 px |
| Font label | 14 px, semibold/bold, line-height 1.35 |

### Tata letak
- Satu field terdiri dari label dan kontrol. Gunakan gap 5 px, bukan margin yang terakumulasi. Field berikutnya dimulai 10 px setelah kontrol sebelumnya, termasuk transisi dari judul/isian penuh ke grid berikutnya.
- Label dan input pada baris yang sama harus sejajar. Gunakan grid dengan `minmax(0,1fr)` atau kolom responsif, bukan lebar berdasarkan panjang placeholder. URL, pencarian, nomor, tanggal, sandi dan unggah mengikuti font serta kotak yang sama.
- Desktop: 2–4 kolom sesuai panjang konten; profil sandi 3 kolom. Pada lebar layar <=640 px, field formulir ditumpuk menjadi satu kolom. Tabel boleh scroll horizontal tanpa membuat seluruh halaman melebar.
- Checkbox dan radio tetap berukuran wajar dengan jarak teks 8 px; jangan memberi tinggi atau lebar input teks pada keduanya.
- Tombol dalam toolbar sejajar; aksi utama merah, sekunder netral, hapus warna merah lembut. Status disabled harus jelas. Foto kosong dan pesan kosong tidak mengambil ruang.
- Header dan sidebar seragam. Profil di kanan atas memuat identitas, perubahan kata sandi dan keluar; Pengaturan di sidebar hanya untuk pengaturan aplikasi.

### Penerapan dan validasi
- Gunakan token `--ui-label-gap`, `--ui-field-gap`, `--ui-section-gap`, `--ui-action-gap`, `--ui-control-height`, `--ui-action-height`, `--ui-radius`, `--ui-card-radius`, dan `--ui-card-padding` dari CSS pusat. Jangan membuat aturan jarak berbeda untuk tiap menu tanpa alasan.
- Aturan panel berlaku khusus layar (`@media screen`). Jangan mengubah hasil cetak KIB/KIR, stiker, surat, template Google Docs, atau ekspor Excel.
- Uji semua tab: Berita, Pengumuman, Kalender, Impor Dapodik, Personel, Slider, Aplikasi, Rekap Layanan, Akun dan Pengaturan; Surat keluar/masuk, Agenda, Arsip, Manual, Master, Pengaturan; Ringkasan BMD, Kode, Barang, Kwitansi, Satu barang, Ruangan, Dokumen, Pengaturan; juga login dan profil.
- Verifikasi minimal pada lebar 1366 px, 768 px, 390 px, zoom 125%, fokus keyboard, label panjang, input tanggal, file, dropdown, validasi, loading dan error. Pemeriksaan sintaks tidak menggantikan uji browser.
- Naikkan versi URL CSS/JS bersama saat mengubahnya. Pastikan aset pusat tersedia dan seluruh Pages terdampak selesai deploy sebelum menyatakan perubahan aktif.

### Daftar data dan pengumuman
- Semua tabel data panel menggunakan pilihan 5, 10 (bawaan), 50, 100, Semua, dengan jumlah hasil dan navigasi halaman. Filter pencarian/bulan/status diterapkan sebelum paginasi. Kolom No sempit mengikuti isi, tidak diberi min-width 90 px. Paginasi hanya tampilan; ekspor dan cetak tetap berdasarkan seluruh data yang sesuai filter. Daftar kode aset besar dipaginasi sebelum render DOM.
- Pengumuman berbeda dari berita: judul, isi, tanggal posting, batas opsional, sifat, status Terbit/Draf/Selesai. Terjadwal dan kedaluwarsa dihitung otomatis berdasarkan tanggal WIB. Publik menampilkan seluruh pengumuman aktif, satu per tampilan dengan navigasi Sebelumnya/Berikutnya; admin tetap menyimpan riwayat dan dapat menandai selesai.

- Running text portal di bawah header publik, sumber `pengumuman_list` (seluruh pengumuman aktif). Tampilkan judul dan batas waktu, tautkan langsung ke pengumuman terkait melalui ID. Sembunyikan jika kosong; sediakan jeda, dukungan reduced motion dan navigasi keyboard. Jangan tampilkan pada panel internal.

- Akun pegawai: username opsional jika NIP/NUPTK tersedia, unik tanpa membedakan huruf besar/kecil, 3–30 karakter diawali huruf. Admin menentukan password secara manual (hash, minimal 6 karakter untuk akun pegawai; 8 untuk admin); profil memungkinkan perubahan username dan password sendiri. Pemilih aplikasi di samping profil hanya untuk pemilik beberapa hak akses. Pindah aplikasi membuka URL tujuan dengan autentikasi masing-masing, tanpa menaruh token pada URL. Login menampilkan petunjuk lupa password hubungi admin.

- Pindah aplikasi: simpan perubahan BMD dahulu, server mencabut hanya sesi asal perangkat yang berpindah (sesi perangkat lain dipertahankan), menerbitkan kode acak satu kali berlaku 5 menit, dan tujuan wajib meminta kata sandi serta Turnstile. Kode dibawa melalui fragmen URL, segera dihapus dari URL, tidak mengandung identitas maupun kata sandi. Sesi tidak diteruskan. Akun lain tetap dapat dipilih.

- Header seluruh panel: Portal sekolah, Segarkan, Aplikasi dan profil memiliki tinggi tepat 44 px, termasuk HP; gunakan token kontrol bersama, bukan tinggi dari padding. Pemilih aplikasi dan profil sejajar.
- Konfirmasi pindah aplikasi memakai kerangka dua kolom yang sama dengan login awal: identitas sekolah dan aplikasi di kiri, konfirmasi pegawai di kanan tanpa kartu tambahan. Pada HP (<=760 px), branding berada di atas dan konfirmasi di bawah. Bagian konfirmasi hanya berisi nama aplikasi tujuan, avatar, nama dan username pegawai sebagai teks, satu kotak kata sandi, verifikasi keamanan, tombol Lanjutkan, tautan Gunakan akun lain dan petunjuk lupa sandi. Form login biasa hanya tampil jika pengguna memilih akun lain. Jarak 8/16/24 px mengikuti token bersama.

- Turnstile pada login dan konfirmasi pindah aplikasi: ukuran fleksibel mengikuti lebar formulir, bahasa Indonesia, rata tengah, jarak 16 px dari kotak kata sandi dan tombol masuk; tombol 44 px dan teks bantuan berjarak 16 px. Verifikasi tidak dinonaktifkan.

- Pemulihan tampilan setelah pindah aplikasi harus idempoten: putuskan MutationObserver sebelum mengubah atribut yang diamatinya. Muat profil hanya saat transisi login atau fokus dengan pembatas permintaan. Cegah pengiriman login ganda dan batasi permintaan login 20 detik.

- Login sukses menggunakan event eksplisit pn-login-ok, bukan MutationObserver atau fokus jendela. Profil otomatis maksimal sekali per token. Observer tabel dilepas selama pembaruan paginasi agar mutasi sendiri tidak memicu render ulang. Jangan mengulang permintaan API dari perubahan DOM.

### Pengaturan tema layar
- Token utama berada pada `web/tema-bersama.css`: `--warna-utama`, `--warna-gelap`, `--warna-pekat`, `--warna-lembut`, `--warna-garis`, `--font-tema`. Nilai awal mempertahankan identitas merah dan Inter.
- Token diterapkan pada CSS portal, formulir dan panel bersama; CSS lokal Surat/BMD dan utilitas Tailwind masih memerlukan audit lanjutan. Pertahankan warna semantik status dan format cetak.
- Font baru harus dimuat atau tersedia sebagai font sistem. Naikkan versi referensi aset saat penerbitan tema.

- Login aplikasi operasional wajib memakai akun pegawai dengan hak akses aplikasi, atau sesi Super Admin operasional terverifikasi melalui alur pindah aman; kode pindah satu kali disertai kata sandi dan Turnstile. Kunci akses bersama dinonaktifkan pada server termasuk sesi lamanya. Belutmetik tetap memakai autentikasi admin terpisah. Kelola akun dari Belutmetik; kode pindah bukan kunci bersama.

## Pemulihan admin Belutmetik
- Secret Worker `ADMIN_RESET_KEY` disiapkan dengan nilai nonaktif `DISABLED`. Jika lupa kata sandi admin, pemilik Cloudflare mengedit secret tersebut menjadi kata sandi sementara baru yang unik dan kuat (minimal 12 karakter), lalu deploy. Jangan mengubah `ADMIN_KEY`.
- Masuk melalui Belutmetik dengan Turnstile seperti biasa. Kunci pemulihan hanya dapat diklaim satu kali untuk setiap nilai unik. Sesi pemulihan 15 menit tidak memberikan hak pengelolaan, dan sesi admin lama dicabut. Admin wajib mengatur kata sandi baru (minimal 8 karakter, tidak sama dengan kunci sementara) lalu masuk ulang.
- Bila sesi pemulihan habis atau terputus, buat nilai secret baru; jangan gunakan kembali nilai lama. Tidak perlu menghapus secret setelah sukses. Nilai `DISABLED` dapat dipasang untuk menonaktifkan jalur pemulihan.

- Tema layar Surat dan BMD mengikuti token pusat untuk warna utama, warna gelap, warna lembut, garis dan font. Aturan cetak lokal tidak diubah. Warna status/peringatan tetap semantik.
- Sesi pemulihan admin kedaluwarsa tidak lagi memblokir login normal; kunci lama tetap tidak dapat diklaim ulang. Penerbitan sesi normal memeriksa hash kata sandi yang sudah diverifikasi.

## Ekstensi aplikasi dan portal — 26 Desember 2026
- Tema pusat, panel, ukuran kontrol, profil dan perpindahan aplikasi juga berlaku untuk BOS, Mutu dan area internal Layanan. Akses publik Layanan bukan layar login. Ikon konsisten, label natural, header portal ramping, footer merah dengan aksen emas, foto asli, buku tamu proporsional. Transparansi pada navigasi publik.
- Belutmetik sidebar mengikuti SPEC-BELUTMETIK.md: Utama, Data Induk, Aplikasi dan Akses, Keamanan, Sistem. Pertahankan seluruh fungsi lama sampai Humas/Layanan pengganti teruji; Aplikasi Sekolah dan Akun dan Hak Akses menjadi sumber izin. Tidak ada persetujuan publikasi BOS/Mutu oleh admin. Noindex area internal dan jangan masukkan sitemap; halaman publik Layanan dan Transparansi dapat diindeks.
- Layanan Digital (direktori aplikasi) dibedakan dari Pelayanan Publik. Survei lama dihapus ketika Layanan siap, tanpa redirect sesuai keputusan pemilik. Ringkasan publik tanpa data pribadi, data mentah atau angka ilustrasi.

- Ikon akun kanan atas membuka dropdown dua pilihan: Profil dan Keluar. Profil baru membuka dialog pengaturan akun/sandi; Keluar memakai handler logout asli. Tutup dropdown dengan klik luar/Escape, jangan membuka bersamaan dengan pemilih aplikasi. Berlaku bagi Belutmetik, Surat, BMD dan aplikasi baru. Tidak perlu request API hanya untuk membuka dropdown. Tombol Tutup dialog mengikuti desain kontrol bersama.

## Desain baseline lintas aplikasi
Menu sesuai SPEC-BELUTMETIK.md dan spesifikasi aplikasi. Akun dan Hak Akses digabung, pilihan Tidak Ada/Pemantau/Pengelola untuk enam aplikasi, tidak ada Belutmetik pada pilihan pegawai. Pemantau melihat laporan tanpa tombol mutasi; server tetap menolak aksi mutasi. Super Admin dapat berpindah ke semua aplikasi dan kembali; menu kembali ke Belutmetik hanya untuk konteks Super Admin terverifikasi. Ikon akun tetap Profil/Keluar, profil bukan popup langsung saat klik ikon. Konfirmasi kembali ke admin menggunakan autentikasi ulang sesuai SPEC-KEAMANAN.md. Log memakai waktu WIB, filter dan paginasi server 25–50. Notifikasi dan kesehatan sistem tanpa polling; tampilkan data aktual atau belum tersedia. Pertahankan ukuran layar, tema dan cetak. Versi cache dan build diselaraskan lintas frontend; verifikasi semua frontend terdampak, bukan hanya tiga Pages lama.

## Login dan perpindahan Super Admin — keputusan final
Layar login Belutmetik hanya kata sandi dan Turnstile, tanpa input username, OTP atau pengaturan 2FA. Konfirmasi pindah dari Belutmetik ke enam aplikasi, antar aplikasi dalam konteks admin, dan kembali ke Belutmetik menampilkan label identitas Super Admin secara otomatis (dari sesi/kode server, bukan input editable), kata sandi Super Admin, Turnstile, tombol Lanjutkan. Jika kode kedaluwarsa/invalid, kembali melalui jalur login yang sah, jangan memberi akses admin lewat pilihan akun pegawai. Form pegawai, Profil/Keluar, tema dan responsivitas tetap seperti sebelumnya. Identitas internal bukan username baru yang harus dihafal. Rujuk SPEC-KEAMANAN.md.

## Satu sumber tema untuk Belutmetik dan seluruh aplikasi
Sumber utama konfigurasi desain adalah web/tema-bersama.css (warna utama/gelap/pekat/lembut/garis, font, sidebar, aksen, latar, permukaan, radius, tinggi kontrol, jarak, padding). Aturan komponen bersama berada di web/panel-ui.css; jangan duplikasi sebagai sumber mandiri di aplikasi. Semua tujuh panel memuat CSS pusat dan salinan lokal yang dihasilkan dari sumber yang sama saat build; JS panel versi rilis juga tersedia di tiap origin, termasuk loader Surat. Header cache CSS meminta revalidasi tanpa request Worker. Setelah migrasi awal aplikasi, perubahan pada CSS pusat dapat berlaku setelah publikasi portal dan reload panel, tanpa rebuild tujuh frontend selama kontrak aset kompatibel. Perubahan struktur JS/HTML tetap memerlukan build/deploy terkait. Pertahankan warna semantik status dan format cetak; jangan memaksa warna tema pada dokumen resmi. Nilai awal merah dan Inter tetap. Jangan menyimpan token tema di D1/R2 atau melakukan polling. Uji perubahan tema sementara pada tujuh panel, layar HP/desktop, fallback dan cetak sebelum rilis.

## Pengaturan Tampilan melalui Belutmetik
Menu Pengaturan memiliki Tampilan: dua palet independen (Website dan Aplikasi), masing-masing utama, gelap, pekat, lembut, garis, aksen, latar, font whitelist, radius 4–24 px, pratinjau portal dan panel, konfirmasi penerbitan, kembalikan tema awal. Konfigurasi disimpan sebagai versi independen per cakupan yang diaudit; penerbitan/reset satu cakupan tidak mengubah cakupan lain; CSS publik hanya token aman pada media screen. CSS bawaan statis tetap berlaku jika endpoint gagal. Cache 300 detik tanpa polling; perubahan berlaku setelah reload dan cache kedaluwarsa. Perubahan melalui UI tidak membutuhkan deploy, setelah migrasi awal. Tambahan satu permintaan stylesheet per cache miss; tidak menyimpan aset ke R2.

## Pemisahan tema final
Website memakai tema Website secara default; setiap aplikasi (termasuk Belutmetik lama dan Layanan publik pada domain Layanan) diberi atribut html data-tema="aplikasi". CSS dasar dan komponen tetap bersama. Satu respons CSS publik memuat selector dua cakupan yang tidak tumpang tindih. D1 menyimpan dua riwayat versi terpisah, editor memuat/menyimpan cakupan eksplisit. Tidak ada tema ketiga atau tema per aplikasi. Perubahan warna status dan format cetak tetap dilarang. Pratinjau lokal tidak mengubah tema halaman sebelum simpan.

## Standar ikon sidebar lintas aplikasi
Gunakan katalog ikonMenu dan fungsi pnIkonMenu di web/panel.js untuk semua menu statis maupun dinamis. SVG garis 19 × 19 px, viewBox 0 0 24 24, stroke 1.7, round cap/join, fill none, currentColor, aria-hidden dan fokus pada tombol berlabel. Fungsi sama memakai kunci ikon sama, termasuk ringkasan, kalender, berita, pengumuman, data personel, akun, impor, arsip, laporan, cadangan dan pengaturan. Fungsi berbeda memakai simbol yang bermakna; jangan gunakan roda gigi sebagai fallback umum, emoji, gambar raster atau pustaka eksternal. Menu baru wajib menambah kunci/mapping katalog sebelum dirilis. Uji satu ikon per tombol, ukuran, kontras, aktif/hover, HP dan desktop. Jangan mengubah format cetak.

## Bahasa antarmuka dan editorial
Rujukan: EYD Edisi V (https://ejaan.kemendikdasmen.go.id/) dan KBBI Daring (https://kbbi.kemdikbud.go.id/). Gunakan istilah baku yang sama untuk fungsi yang sama di portal dan panel. Judul/menu menggunakan kapitalisasi wajar sesuai kaidah, kalimat bantuan dan notifikasi memakai kapitalisasi kalimat. Tombol berupa kata kerja jelas, pesan kesalahan menjelaskan masalah dan tindakan berikutnya tanpa jargon atau menyalahkan pengguna. Pertahankan nama resmi sekolah, dokumen, aplikasi dan platform; jangan menerjemahkan identifier internal. Pemeriksaan mencakup teks dinamis dan hasil cetak, bukan HTML saja. Target penerimaan: tidak ada temuan bahasa terbuka pada daftar pemeriksaan yang telah ditinjau.

## Kontrak komponen tunggal
Semua panel internal memakai `web/panel-ui.css` untuk gaya komponen layar dan `web/tema-bersama.css` untuk token tema. Aksi utama memakai warna utama dan teks putih; aksi sekunder putih dengan garis kontras; aksi hapus bergaris merah. Atribut `data-aksi` atau adaptor kelas yang sudah didukung hanya menentukan peran, bukan warna lokal. Jangan menyisipkan CSS komponen umum di JavaScript atau membuat override per aplikasi. Perbaikan temuan visual di satu panel harus diuji di tujuh panel. CSS khusus hanya untuk kebutuhan domain dan cetak.

## Peran tombol aksi (ketentuan final)
Semua tombol aksi formulir dan tabel mengikuti modul pusat web/panel-ui.css, tinggi minimum 44 px, font 14 px, radius dan padding yang sama; lebar mengikuti isi. Gunakan data-aksi="utama" untuk simpan/tambah/terbitkan, "sekunder" untuk batal/kembali/muat ulang, "pendukung" untuk unduh/cetak/pratinjau, dan "hapus" untuk tindakan destruktif. Ukuran, teks label, dan posisi tidak menentukan peran. Navigasi, pagination dan pemilih data bukan tombol aksi formulir. Warna utama mengikuti tema cakupan yang aktif; warna bahaya tidak mengikuti tema. Jangan ubah cetak.

## Standar Modern Compact
Jarak layar dipadatkan melalui token pusat, tanpa memperkecil kontrol aksi 44 px, font isian 16 px atau format cetak. Tabel layar menggunakan sel 6 × 10 px, header kontras lembut, zebra ringan, dan baris tindakan tetap mengikuti tinggi kontrol. Kartu metrik ringkas: empat kolom layar lebar, dua kolom HP kecuali layar sangat sempit. Form Humas/Layanan dengan beberapa field memakai dua kolom desktop dan satu kolom HP; textarea/unggah selebar formulir. Pertahankan header, identitas, tema dinamis, izin dan navigasi. Perubahan rutin yang lulus uji visual lokal dan CI serta disetujui pemilik dapat merge/produksi sesuai AGENTS.md; peninjauan visual pemilik setelah rilis menjadi UAT, bukan syarat persetujuan ulang. Jika pemilik meminta evaluasi saja, jangan implementasi atau rilis.

Daftar operasional Humas dan Pelayanan Publik memakai baris kartu kompak: judul, tanggal/status dalam satu kelompok, deskripsi tetap lengkap, aksi sejajar di kanan desktop dan di bawah isi pada HP. Form kelola/tambah dibuka di atas daftar, tidak di bagian bawah. Status menggunakan lencana semantik dan bukan warna tema tombol.


## Penerimaan Modern Compact
Pemilik menyetujui kandidat PR #13; digabung ke main 4aedf42. Deployment produksi dilakukan terpisah setelah gerbang rilis. Kontrol aksi mengikuti fungsi dan tema, bukan ukuran, sesuai kontrak UI.

## Penyempurnaan UI 29 Desember 2026
- Halaman laporan memakai kartu nilai, keterangan terpisah, indikator status yang terbaca, grid responsif dan kontrol yang jelas. Nilai tidak tersedia tidak disamakan dengan nol. Formulir unggah menampilkan zona pilih berkas, tahap kerja, pratinjau, konfirmasi, dan tindakan simpan yang jelas. Tidak menggunakan segitiga disclosure bawaan browser: gunakan tombol eksplisit dengan aria-expanded serta panel terkontrol, atau seksi terbuka dengan judul.
- BOS: Ringkasan BOS, Unggah ARKAS, Unggah Pembelanjaan, Input Penerimaan Dana. Masing-masing alur independen sesuai kontrak penyimpanan; realisasi memerlukan pagu yang sudah tersimpan. Pelayanan Publik: kartu standar layanan, tombol rincian, navigasi dan survei yang jelas. Semua komponen layar memakai token pusat, tidak mengubah format cetak.

## Portal compact — 29 Desember 2026
- Portal publik pada zoom 100% memakai judul 26–32px, isi 14–16px, jarak vertikal sekitar 12–26px, hero foto lebih rendah, kalender desktop dengan bar bulan/filter ringkas dan sel tanggal minimum 52px pada desktop dan 58px pada HP. Kartu Rapor Pendidikan 3 kolom desktop, 2 kolom tablet/HP (1 jika sangat sempit), nomor versi internal tidak ditampilkan. Jangan mengecilkan zoom/transform atau mengurangi area baca/cetak. Formulir layanan mandiri yang sudah ringkas tetap dipertahankan.

- Sidebar bersama memakai slate gelap (#253244), teks terang, menu aktif campuran tema dan slate dengan aksen emas; area kerja tetap terang. Tema dikelola terpusat, tidak memengaruhi format cetak. Kontras navigasi diuji minimal 4,5:1.

## Footer ekosistem — keputusan pemilik 31 Desember 2026
Portal dan tujuh aplikasi memakai satu sumber `web/footer.js` dan `web/footer.css` melalui build `operasional/pasang-footer.mjs`. Hak cipta © tahun kalender WIB SDN 05 Tekarang; kredit: Dirancang dan dikembangkan oleh Ari Sandi. Jangan hardcode tahun, jangan duplikasi footer, pertahankan identitas sekolah dan tema merah, serta sembunyikan kredit pada cetak resmi. Halaman pengalihan/pemeliharaan bukan layar aplikasi normal.

## Umpan balik simpan dan responsivitas — 1 Januari 2027
Notifikasi keberhasilan bersama berwarna hijau, teks jelas, tidak mengambil fokus, dapat ditutup, durasi 4,2 detik; tampil setelah respons server berhasil, bukan sebelum penyimpanan. Kesalahan tetap di konteks form. Jangan cetak notifikasi. Audit HP 390 × 844 (iPhone 13), tablet dan desktop, cek lebar/tinggi kartu sebaris, tumpang tindih, overflow halaman, kontrol sentuh, nilai rupiah panjang dan menu semua panel. Tabel yang memang lebar boleh memiliki scroll lokal. Gunakan CSS pusat; jangan menyembunyikan overflow untuk menutupi masalah.

Audit visual lanjutan: nominal rupiah sampai sembilan digit harus tetap satu baris pada kartu BOS, Transparansi dan ringkasan BMD pada ukuran target. Ukuran angka mengikuti lebar isi kartu (container query, fallback font adaptif); angka ekstrem boleh membungkus tanpa melampaui kartu. Tombol Tambah Humas disembunyikan saat editor terbuka, kembali saat Batal dengan fokus dikembalikan. Bukti tangkapan layar mencakup setiap menu dan halaman publik pada 390 dan 1366 px.

Filter Log Aktivitas menggunakan grid horizontal desktop dan satu kolom rapat pada HP. Daftar kosong menampilkan informasi yang sesuai, bukan ruang kosong. Respons visi/misi harus tervalidasi sebelum membangun editor; respons rusak menampilkan pesan Indonesia, bukan pesan internal JavaScript.
