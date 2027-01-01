# Roadmap aktif SDN 05 Tekarang

Daftar ini hanya memuat pekerjaan yang masih terbuka. PROGRESS.md memuat ringkasan keadaan terbaru, sedangkan bukti historis tersedia di Git dan PR; jangan mengulang pekerjaan yang telah lulus kecuali ada perubahan relevan atau regresi baru. Gunakan AGENTS.md, ARCHITECTURE.md, DESIGN.md dan SPEC terkait sebagai persyaratan tetap. Lihat PROGRESS.md dan riwayat Git untuk bukti lokal; pekerjaan terbuka dikelola hanya di roadmap ini. Jangan anggap bukti simulasi sebagai penerimaan produksi.

## Verifikasi insiden koneksi API
- [ ] Verifikasi seluruh delapan Pages canonical pada rilis PR #29 atau turunan yang memuat perbaikan, smoke GET domain resmi, dan UAT login/pindah melalui jaringan pengguna. Pemilik sudah mengonfirmasi endpoint API baru bisa dibuka; CI lulus dan PR #29 merge. Tutup setelah bukti cukup; ikuti operasional/API-DOMAIN.md untuk aplikasi berikutnya.

## 1. Keamanan dan integritas data
- [ ] Tinjau sisa jalur mutasi, autentikasi, pemulihan, revokasi, expiry, rate limit, bypass, retry/idempotensi dan kegagalan parsial. Gunakan bukti CI yang sudah ada; tambah tes hanya untuk celah yang belum tercakup.
- [ ] Audit jalur lama Surat/BMD, nomor surat, mutasi aset, unggahan eksternal, serta perlindungan konflik dan pemulihan draf yang belum teruji.
- [ ] Tinjau kompatibilitas endpoint lama/baru, transaksi dan data privat, termasuk rekonsiliasi media R2 tanpa penghapusan otomatis.

## 2. Audit kesetaraan fitur dan integrasi
- [ ] Cocokkan implementasi Belutmetik, Humas, Pelayanan Publik, Surat, BMD, BOS, Mutu dan Transparansi terhadap SPEC masing-masing; inventarisasi hanya kekurangan yang belum teruji. Pertahankan jalur lama sampai pengganti aktif dan terverifikasi.
- [ ] Belutmetik: periksa fungsi data induk, akun/izin, aplikasi, log/keamanan, notifikasi, evaluasi, cadangan dan kesehatan sistem terhadap spesifikasi; tinjau sisa menu lama. Verifikasi pratinjau/konflik impor bersamaan, kecocokan NIP/NUPTK, dan periode administrasi bila belum tercakup bukti.
- [ ] Portal: periksa seluruh halaman aktual, data profil/personel/Dapodik, kontak/sosial, visi-misi dari Mutu, layanan, berita, pengumuman, kalender, SEO, sitemap, tautan dan gambar. Verifikasi kontrak publik whitelist, cache/fallback serta pembagian wewenang; lengkapi bagian yang belum tersedia.
- [ ] BOS: validasi privat format ARKAS/RKAS, penerimaan, rincian bulanan termasuk nihil, kolom dan halaman tanda tangan. Mutu: validasi privat Rapor Pendidikan/PBD dan rekomendasi. Gunakan dokumen sekolah yang diizinkan, tanpa mengunggah dokumen asli ke Git.
- [ ] Pelayanan Publik: verifikasi standar resmi, maklumat/SOP, SKM sembilan unsur, IKM, pengecualian, tindak lanjut, ekspor dan QR; hapus survei lama hanya setelah pengganti siap.
- [ ] Surat/BMD: periksa fungsi yang belum tercakup oleh regresi, penomoran resmi dan sisipan, cetak Surat, QR/TTE, sinkronisasi/offline dan rekonsiliasi dokumen Google (termasuk nomor tertahan saat hasil eksternal tidak pasti); pertahankan format resmi dan kontrak sesi/API esurat; sumber kode Surat hanya surat/.
- [ ] Transparansi: audit kekurangan terkait agregat, privasi, riwayat koreksi, kategori/cakupan, tahun/periode dan publikasi langsung sesuai izin.

## 3. Desain, bahasa dan performa
- [ ] Audit manual EYD V/KBBI pada seluruh halaman aktual, tujuh panel, pesan Worker, dialog, formulir, aksesibilitas, ekspor dan cetak; koreksi hanya teks tampilan yang salah, bukan kontrak data.
- [ ] Audit jumlah request untuk diagnosis performa, tinjau tautan rusak dan performa lokal tanpa menetapkan pembatasan sepihak.

## Penerimaan antarmuka sebelum peluncuran
- [ ] Tinjau pengecualian gaya lokal ketika menguji data representatif, terutama warna tetap, ikon, fokus, status kosong dan aksi yang hanya muncul pada baris berisi data. Jalankan ulang inventaris dan bandingkan gaya terhitung setelah koreksi.
- [ ] Ulangi pemeriksaan visual dan penerimaan autentikasi dengan akun yang diotorisasi tiap peran pada perangkat nyata, termasuk expiry dan pindah sesi. Periksa pula hostname/action Turnstile, pemuatan Inter, pesan panjang, papan ketik HP serta pratinjau dan cetak resmi Surat. Gunakan hasil CI yang ditautkan di PROGRESS.md sebagai pembanding.
- [ ] Sesuai kebijakan rilis rutin AGENTS.md, periksa urutan publikasi CSS, kerangka dan templat pada delapan Pages. Bandingkan transisi klien lama dan cache CDN pada domain aktif dengan hasil regresi cache di CI. Seluruh tujuh panel memperoleh fallback lokal dari sumber CSS/JS pusat saat build.
- [ ] Verifikasi kedua cakupan tema melalui Belutmetik pada lingkungan penerimaan, termasuk perubahan sementara, pengembalian nilai awal dan pemeriksaan bahwa dokumen cetak tetap identik.

## 4. Infrastruktur, kuota dan cadangan
- [ ] Tinjau kompatibilitas Worker aktif dan kandidat rollback; konfigurasi root/build delapan Pages sudah diterapkan.
- [x] Pulihkan deployment otomatis produksi main untuk kedelapan Pages; diverifikasi melalui API 31 Desember 2026. Jangan menetapkan pembatasan kuota, CI, deployment atau layanan tanpa permintaan eksplisit pemilik; biaya baru memerlukan persetujuan.
- [ ] Sebelum rilis backend/data yang relevan, periksa titik pemulihan D1, inventaris R2 dan dokumen Google asli sesuai risiko.
- [ ] Tinjau kompatibilitas rollback backend/frontend dan data terkini sebelum rilis; titik rollback dan urutan rilis tercatat di operasional/PANDUAN-RILIS.md, belum diuji di produksi.

## 5. Gerbang rilis
- [ ] Selesaikan temuan konkret di atas dan catat bukti penerimaan yang masih kurang. Jangan mengulang CI yang sudah lulus pada kode tak berubah.
- [ ] Jalankan CI final terhadap HEAD yang akan dirilis, tinjau PR dan diff, serta susun urutan migrasi/deployment dan rollback.
- [ ] Uji produksi terbatas menurut AGENTS.md, dengan titik pemulihan sesuai cakupan risiko; tanpa perubahan data nyata yang tidak disetujui.
- [ ] Setelah CI lulus dan kandidat disetujui pemilik, merge/deploy rutin tanpa meminta persetujuan kedua; validasi komponen terdampak, domain, login/pindah, hak akses dan data sesuai cakupan. Catat status produksi dan tindakan minimum pemilik. Jangan hapus jalur lama sebelum penggantinya terverifikasi.


## 6. Pemeliharaan setelah rilis
- [ ] Buat cadangan independen D1, R2 dan Google secara privat, serta uji pemulihan terpisah sesuai PANDUAN-CADANGAN.md. Pemilik memutuskan penundaan ini pada 27 Desember 2026; risiko residual diterima. Tidak menunda rilis semata-mata karena ekspor independen belum selesai.

## Penerimaan pengguna terbaru — 29 Desember 2026
- [ ] UAT rilis PR #20–24 pada laptop/HP: navigasi, katalog, kalender, filter/detail/cetak buku tamu, tema slate, cache header Surat, pratinjau BOS dan Mutu, serta Transparansi. CI gabungan sudah lulus; jangan ulang implementasi tanpa temuan baru.
- [ ] Uji privat unggah PDF asli bulan nihil Januari/Februari serta bulan bertransaksi, RKAS dan XLSX Rapor Pendidikan; cek penyimpanan, cakupan dan publikasi sesuai kewenangan.
- [ ] Ukur latensi perpindahan menu pada koneksi pengguna nyata; optimasi D1/timeout telah dirilis, dampak produksi belum terukur.
- [ ] Jadikan repositori privat melalui pengaturan GitHub oleh pemilik; periksa kembali konektor dan integrasi Cloudflare; biaya baru memerlukan persetujuan pemilik. Konektor yang tersedia belum mendukung perubahan visibilitas.

- [ ] UAT penyatuan Pelayanan Publik: 10 layanan, SKM tunggal, seluruh formulir, QR, pengelolaan standar/maklumat dan dokumen pengesahan SP yang ditandatangani Kepsek.

- [ ] UAT tiga temuan 1 Januari 2027: notifikasi setelah simpan; penerimaan BOS privat diterbitkan dari formulir; audit seluruh layar iPhone 13 (390×844) dan desktop, termasuk Safari pada perangkat asli.
