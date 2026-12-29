# Audit kesiapan rilis — kandidat PR #14

Audit terhadap sumber dan pengujian lokal, bukan penerimaan produksi. Modern Compact sudah disetujui dan digabung pada main 4aedf42 (PR #13). Pada saat audit awal, PR #14 belum dirilis dan data produksi, konfigurasi, secret, deployment serta paket biaya belum diubah. PR #14 kemudian dirilis (lihat adendum). Audit ini merupakan catatan historis, bukan aturan izin rilis saat ini.

| Area | Bukti/perbaikan lokal | Gerbang residual |
| --- | --- | --- |
| Autentikasi/otorisasi | Regresi akun, peran, pindah sesi, revokasi dan reset; guard transaksi BMD, Surat (agenda dan master), BOS, Mutu, SKM; admin_update lama memeriksa versi dan sesi | Uji akun nyata per peran, expiry, Turnstile dan konfigurasi aktif |
| Belutmetik | 14 menu + 11 menu lama teruji pada matriks UI; tanda tangan melalui sesi, konflik penyimpanan, render aman; impor tidak menghapus personel lama | Pratinjau/konflik impor bersamaan dan kecocokan NIP/NUPTK, periode administrasi, kelengkapan notifikasi/evaluasi/kesehatan dan pemulihan |
| Humas | CRUD dan validasi, konflik versi, unggahan baru ditangani saat gagal pasti, tanggal berita lama dapat dipertahankan | Rekonsiliasi R2 termasuk draf, inventaris konten dan penerimaan produksi |
| Layanan | Verifikasi formulir/pelacakan, idempotensi transaksi, validasi server, tanda tangan privat, tiket lebih kuat; SKM 9 unsur dan agregat diuji | Konfigurasi hostname/action Turnstile langsung, tanda tangan lama eksternal, maklumat/SOP resmi, pengecualian dan QR; survei lama belum dihapus |
| Surat | Render aman, konflik agenda, otorisasi ulang, simulasi penerbitan/cetak | Penomoran resmi dan sisipan, idempotensi pembuatan/scan Google, rekonsiliasi nomor tertahan saat hasil eksternal tidak pasti (nomor tidak lagi dihapus otomatis), dokumen asli, QR dan TTE |
| BMD | Penjaga revisi + sesi, KIR/stiker dan ekspor KIB sintetis; data produksi tidak disentuh | Data nyata, offline/reconnect dan pemulihan konflik pada perangkat |
| BOS | Guard publikasi, parser/rekonsiliasi sintetis, penerimaan aktual | Dokumen asli ARKAS/RKAS dan rincian objek belanja setiap format, halaman tanda tangan, bulan nihil secara privat |
| Mutu | Guard publikasi, parser dan visi-misi sintetis | Rapor/PBD asli, rekomendasi dan tahun/periode |
| Portal/Transparansi | UI, tema, fallback, cache HTTP lokal, whitelist dan agregat, koreksi publikasi | Tautan/domain aktual, data profil dan sosial, SEO, cakupan dan audit bahasa manual final |
| Infrastruktur | Build delapan Pages dan paket Worker; deployment otomatis nonaktif berdasarkan pemeriksaan sebelumnya | Kuota/tagihan belum terkonfirmasi (billing:read ditolak); metadata aktif, D1 recovery point, inventaris R2/Google, kompatibilitas rollback perlu dicek ulang sesuai cakupan; izin rilis rutin sudah diberikan |

## Perubahan kandidat
- 6478f3f: versi dan audit mutasi Layanan lama, render teks aman dan URL Surat, regresi XSS.
- 639f70d: penjaga sesi/izin saat transaksi, simulasi pencabutan tepat sebelum tulis.
- e3384f0, 82648ee, c7831dd: kontrak publik eksplisit, Turnstile, UUID idempoten, tanda tangan tidak terbuka melalui endpoint gambar, UI, tes negatif dan status email sesuai hasil nyata.
- Commit audit terakhir: pertahankan data induk Dapodik yang tidak cocok, guard master Surat, dokumentasi dan kompatibilitas tanggal lama.
- Guard reservasi Surat dan pencatatan manual; pertahankan nomor penerbitan yang hasil Google-nya tidak pasti, tampilkan pada agenda, cegah ubah/hapus biasa sampai rekonsiliasi. Prosedur rekonsiliasi dan uji Google nyata tetap memerlukan persetujuan.

## Bukti dan batas
CI #164 (52138478191) dan #165 (52138839758) lulus. CI terhadap HEAD terakhir tetap wajib; hasil dilampirkan pada PR. Fixtures sintetis tidak membuktikan akses Google, Turnstile produksi, tata naskah dokumen asli, atau perilaku pengguna nyata. Tidak ada alasan menghapus data, aset lama atau dokumen asli pada audit ini. Daftar residual dalam tabel adalah pekerjaan terbuka, bukan klaim semuanya selesai.

## Gerbang rilis (diperbarui 29 Desember 2026)
1. Tinjau commit kandidat dan pastikan CI relevan sukses.
2. Izin berkelanjutan mencakup merge main, deployment rutin Worker/Pages terdampak, serta verifikasi; tidak perlu persetujuan ulang. Ikuti AGENTS.md untuk pengecualian berisiko.
3. Periksa kuota, titik pemulihan, inventaris dan Turnstile sesuai cakupan risiko; jadwalkan UAT dengan pemilik, gunakan dokumen asli secara privat. Ikuti operasional/PANDUAN-RILIS.md. Rekonsiliasi data Surat/Google yang berisiko serta penghapusan survei lama memerlukan keputusan pemilik. Jangan melakukan transaksi palsu di produksi.

## Adendum 28 Desember — paket #15–18
PR #14 telah dirilis pada 47de7e7 (8 Pages Direct Upload, Worker aktif). PR #15 dan #16 telah merge dengan CI #173/#174 sukses. PR #17 memperketat konflik impor dan privasi media; PR #18 menambahkan marker commit dan verifikasi GET. Lihat PROGRESS.md untuk rincian dan bukti.

Gerbang residual: penerimaan akun asli tiap peran, Turnstile dan Google, pengujian PDF.js RKAS asli di browser, Buku Pembantu Rincian Objek Belanja/Rapor PBD asli, data BMD asli dan cetak Surat, maklumat yang belum disahkan, serta keputusan memindahkan survei lama setelah SKM aktif teruji. Tidak ada klaim bahwa semua ini lulus. Tidak melakukan transaksi palsu, publikasi tanpa izin atau penghapusan data untuk mengejar target launching.
