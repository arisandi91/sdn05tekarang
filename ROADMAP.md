# Roadmap aktif SDN 05 Tekarang

Daftar ini hanya memuat pekerjaan yang masih terbuka. Bukti pekerjaan selesai disimpan di PROGRESS.md dan riwayat Git; jangan mengulang pekerjaan yang telah lulus kecuali ada perubahan relevan atau regresi baru. Roadmap lama tersedia pada revisi sebelum penyederhanaan ini. Gunakan AGENTS.md, ARCHITECTURE.md, DESIGN.md dan SPEC terkait sebagai persyaratan tetap. Lihat AUDIT-RILIS.md dan PROGRESS.md untuk bukti lokal dan residual. PR #15–16 sudah merge setelah CI; #17–18 melengkapi integritas dan rilis. Jangan anggap bukti simulasi sebagai penerimaan produksi.

## 1. Keamanan dan integritas data
- [ ] Tinjau sisa jalur mutasi, autentikasi, pemulihan, revokasi, expiry, rate limit, bypass, retry/idempotensi dan kegagalan parsial. Gunakan bukti CI yang sudah ada; tambah tes hanya untuk celah yang belum tercakup.
- [ ] Audit jalur lama Surat/BMD, nomor surat, mutasi aset, unggahan eksternal, serta perlindungan konflik dan pemulihan draf yang belum teruji.
- [ ] Tinjau kompatibilitas endpoint lama/baru, transaksi dan data privat, termasuk rekonsiliasi media R2 tanpa penghapusan otomatis.

## 2. Audit kesetaraan fitur dan integrasi
- [ ] Cocokkan implementasi Belutmetik, Humas, Pelayanan Publik, Surat, BMD, BOS, Mutu dan Transparansi terhadap SPEC masing-masing; inventarisasi hanya kekurangan yang belum teruji. Pertahankan jalur lama sampai pengganti aktif dan terverifikasi.
- [ ] Belutmetik: periksa fungsi data induk, akun/izin, aplikasi, log/keamanan, notifikasi, evaluasi, cadangan dan kesehatan sistem terhadap spesifikasi; tinjau sisa menu lama.
- [ ] Portal: periksa seluruh halaman aktual, data profil/personel/Dapodik, kontak/sosial, visi-misi dari Mutu, layanan, berita, pengumuman, kalender, SEO, sitemap, tautan dan gambar. Verifikasi kontrak publik whitelist, cache/fallback serta pembagian wewenang; lengkapi bagian yang belum tersedia.
- [ ] BOS: validasi privat format ARKAS/RKAS, penerimaan, rincian bulanan termasuk nihil, kolom dan halaman tanda tangan. Mutu: validasi privat Rapor Pendidikan/PBD dan rekomendasi. Gunakan dokumen sekolah yang diizinkan, tanpa mengunggah dokumen asli ke Git.
- [ ] Pelayanan Publik: verifikasi standar resmi, maklumat/SOP, SKM sembilan unsur, IKM, pengecualian, tindak lanjut, ekspor dan QR; hapus survei lama hanya setelah pengganti siap.
- [ ] Surat/BMD: periksa fungsi yang belum tercakup oleh regresi, cetak Surat, verifikasi QR, sinkronisasi/offline dan rekonsiliasi dokumen Google; pertahankan format resmi dan salinan esurat/ sampai migrasi root teruji.
- [ ] Transparansi: audit kekurangan terkait agregat, privasi, riwayat koreksi, kategori/cakupan, tahun/periode dan publikasi langsung sesuai izin.

## 3. Desain, bahasa dan performa
- [ ] Audit manual EYD V/KBBI pada seluruh halaman aktual, tujuh panel, pesan Worker, dialog, formulir, aksesibilitas, ekspor dan cetak; koreksi hanya teks tampilan yang salah, bukan kontrak data.
- [ ] Audit jumlah request dan penghematan kuota tanpa polling produksi. Tinjau tautan rusak dan performa lokal.

## Penerimaan antarmuka sebelum peluncuran
- [ ] Tinjau pengecualian gaya lokal ketika menguji data representatif, terutama warna tetap, ikon, fokus, status kosong dan aksi yang hanya muncul pada baris berisi data. Jalankan ulang inventaris dan bandingkan gaya terhitung setelah koreksi.
- [ ] Ulangi pemeriksaan visual dengan akun uji tiap peran pada perangkat nyata. Periksa pula Turnstile, pemuatan Inter, pesan panjang, papan ketik HP serta pratinjau dan cetak resmi Surat. Gunakan matriks di PROGRESS.md sebagai pembanding.
- [ ] Setelah kuota dan izin rilis dipastikan, periksa urutan publikasi CSS, kerangka dan templat pada delapan Pages. Bandingkan transisi klien lama dan cache CDN pada domain aktif dengan hasil revalidasi HTTP lokal di PROGRESS.md. Surat dan BMD memerlukan CSS portal. Lima aplikasi lainnya menyertakan salinan lokal.
- [ ] Verifikasi kedua cakupan tema melalui Belutmetik pada lingkungan penerimaan, termasuk perubahan sementara, pengembalian nilai awal dan pemeriksaan bahwa dokumen cetak tetap identik.

## 4. Infrastruktur, kuota dan cadangan
- [ ] Tinjau kompatibilitas Worker aktif dan kandidat rollback; konfigurasi root/build delapan Pages sudah diterapkan.
- [ ] Terbitkan pembaruan UI secara terkoordinasi; deployment awal delapan Pages telah berhasil. CORS domain resmi telah lulus CI 51983431239.
- [ ] Periksa kembali kuota menjelang rilis dan verifikasi status biaya. Workers Free dikonfirmasi lewat dasbor pemilik; deployment otomatis nonaktif. Periksa pemakaian aktual, gunakan Direct Upload, jangan menaikkan paket.
- [ ] Pastikan titik pemulihan D1 masih berlaku, inventaris R2 dan dokumen Google asli tersedia sebelum rilis.
- [ ] Tinjau kompatibilitas rollback backend/frontend dan data terkini sebelum rilis; titik rollback dan urutan rilis tercatat di operasional/PANDUAN-RILIS.md, belum diuji di produksi.

## 5. Gerbang rilis
- [ ] Selesaikan temuan konkret di atas dan catat bukti penerimaan yang masih kurang. Jangan mengulang CI yang sudah lulus pada kode tak berubah.
- [ ] Jalankan CI final terhadap HEAD yang akan dirilis, tinjau PR dan diff, serta susun urutan migrasi/deployment dan rollback.
- [ ] Uji produksi terbatas dengan memperhatikan kuota aktual, titik pemulihan dan izin; tanpa perubahan data nyata yang tidak disetujui.
- [ ] Merge/deploy sesuai persetujuan dan gerbang rilis; validasi semua domain, login/pindah, hak akses dan data. Catat status produksi dan tindakan minimum pemilik. Jangan hapus jalur lama sebelum penggantinya terverifikasi.


## 6. Pemeliharaan setelah rilis
- [ ] Buat cadangan independen D1, R2 dan Google secara privat, serta uji pemulihan terpisah sesuai PANDUAN-CADANGAN.md. Pemilik memutuskan penundaan ini pada 27 Desember 2026; risiko residual diterima. Tidak menunda rilis semata-mata karena ekspor independen belum selesai.

## Evaluasi 29 Desember 2026
- [ ] PR #20: penerimaan portal Aplikasi, kategori kalender, ikon, header, Rapor Pendidikan 2026, RKAS tanpa realisasi awal, dasbor BOS, detail/filter/cetak buku tamu dan timeout panel. Verifikasi CI, rilis Worker kompatibel dan pengujian pengguna; audit latensi produksi masih diperlukan.

## Evaluasi UI lanjutan 29 Desember 2026
- [ ] Verifikasi perombakan UI profesional: seluruh kontrol lipat bawaan diganti, BOS dipisah empat menu, Mutu dan Transparansi memakai kartu, Pelayanan Publik menjadi halaman layanan terstruktur, panel bersama konsisten. Lulus pengujian browser/cetak sebelum rilis Pages.
