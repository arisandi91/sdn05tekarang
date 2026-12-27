# Progres pengembangan SDN 05 Tekarang

Pembaruan: 27 Desember 2026 (WIB).

## Status
- Ekosistem telah diterbitkan untuk pengujian internal, belum launching resmi.
- Website dan tujuh panel berhasil dibangun dan diterbitkan dari main pada rilis awal 5dbd59d.
- Worker API aktif dengan 16 modul dan binding yang dipertahankan. Migrasi D1 bersifat aditif.
- CI kandidat rilis 51984852411 berhasil. Pengujian pengguna membuktikan login Super Admin dan pembacaan ringkasan Belutmetik; fungsi lainnya belum dinyatakan lulus produksi.
- Target: siap launching sebelum 1 Januari 2027; pengisian data resmi mulai 1 Januari. Pertahankan data BMD, akun dan konfigurasi. Jangan reset data.

## Pekerjaan terkini
- Pembenahan ringkasan Belutmetik: kartu statistik, daftar aktivitas, navigasi tunggal, formulir login terpusat.
- Konsolidasi gaya layar Belutmetik ke web/panel-ui.css; tema tetap melalui web/tema-bersama.css dengan cakupan Website dan Aplikasi terpisah.
- Kontrak tombol utama, sekunder, hapus dan nonaktif lintas panel, termasuk adaptor kelas lama Surat/BMD serta kelas aksi dinamis Humas, Layanan, BOS dan Mutu.
- Perubahan CSS/JS terakhir sampai 63c5486 belum diverifikasi melalui CI dan browser produksi. Jangan menganggap seluruh override lokal telah dihapus.
- Integrasi Penjaga e-Rapor perlu pemeriksaan terpisah. Jangan mengubah status e-Rapor dalam audit visual.

## Tugas prioritas baru
- Audit menyeluruh CSS lokal pada seluruh portal dan tujuh panel, termasuk CSS inline/JavaScript/Tailwind, cascade, specificity, komponen dinamis dan hasil computed style. Pindahkan aturan umum ke sumber pusat dan pertahankan pengecualian domain/cetak. Kriteria penerimaan lengkap di ROADMAP.md.
- Status peran telah dipindahkan ke menu akun melalui panel.js bersama; perubahan belum diterbitkan dan diuji visual.

## Berikutnya
1. Uji build dan terbitkan aset CSS pusat serta frontend yang mengalami perubahan struktur/kelas.
2. Audit visual seluruh menu tujuh panel pada desktop, HP dan zoom 125%; hapus override komponen umum yang tersisa.
3. Uji fungsi inti, perpindahan aplikasi, hak akses, konflik data, integrasi dan validasi dokumen.
4. Koreksi temuan kritis sebelum launching; pertahankan paket gratis Cloudflare.
5. Cadangan independen D1/R2/Google dan uji pemulihan terisolasi setelah rilis sesuai keputusan pemilik.

## Dokumentasi rujukan
- DESIGN.md: kontrak visual dan bahasa.
- ARCHITECTURE.md dan SPEC-*.md: arsitektur, fungsi, keamanan.
- ROADMAP.md: daftar pekerjaan.
- PANDUAN.md, PANDUAN-CADANGAN.md dan operasional/PANDUAN-RILIS.md: prosedur operasional.

Catatan ini merangkum kondisi terkini, bukan riwayat PR. Riwayat teknis tetap tersedia melalui Git.
