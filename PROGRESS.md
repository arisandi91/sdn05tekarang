# Status proyek SDN 05 Tekarang — 30 Desember 2026

Dokumen ini adalah snapshot terbaru untuk serah terima lintas AI. Baca AGENTS.md (persetujuan kandidat satu kali), ARCHITECTURE.md, DESIGN.md dan SPEC terkait; pekerjaan terbuka hanya di ROADMAP.md. Catatan lama tetap ada di Git/PR, bukan ditumpuk di sini.

## Keadaan repositori dan produksi
- Repositori arisandi91/sdn05tekarang; pembersihan PR #26 telah merge pada `badca1a`; perubahan setelah rilis aplikasi hanya dokumentasi, tes, dan penghapusan salinan non-runtime. Visibilitas masih public; pemilik menghendaki private, tetapi perubahan visibilitas belum dapat dilakukan oleh konektor GitHub.
- Seluruh delapan Pages canonical berstatus success/production pada `f1f71a1`: Portal, Belutmetik, Humas, Pelayanan Publik, Surat, BMD, BOS dan Mutu. Root repositori, perintah build bersama `bash operasional/build-rilis.sh`, output `dist/<aplikasi>`; auto-deploy produksi dan preview nonaktif. Verifikasi metadata Cloudflare 29 Desember 2026.
- Worker sdn05-api: versi 53 (`37c16b05-ebe6-4ca1-a97e-9b740fbbaf01`) aktif 100%, sumber rilis PR #20 `cbad580`. Deployment `04533695-be1a-4765-b2e3-dc40114cd22b`. Rilis frontend berikutnya tidak mengubah Worker/D1/R2. Tidak ada upgrade paket atau reset data. Kuota/tagihan aktual tidak diklaim terverifikasi.
- Bukti: [CI gabungan PR #23–24](https://github.com/arisandi91/sdn05tekarang/actions/runs/52452733524) lulus (111/111 tes Node, browser/cetak, build delapan Pages); [CI dokumentasi PR #25](https://github.com/arisandi91/sdn05tekarang/actions/runs/52456874156) syntax dan browser sukses. Metadata produksi telah diverifikasi; UAT akun asli tetap terpisah.

## Fungsi dan perbaikan terbaru yang sudah dirilis
| Area | Keadaan |
| --- | --- |
| Portal/Humas | Menu aplikasi dan kategori kalender, navigasi bersama, judul 26–32px dan kalender ringkas; portal 8 halaman utama diuji di 1366px, 768px, 390px. |
| Panel internal | Tujuh aplikasi, sidebar slate gelap dengan aksen tema/emas, kontrol tindakan eksplisit, komponen CSS/JS pusat dan fallback lokal; perbaikan cache loader Surat. |
| Pelayanan Publik | Standar layanan berbentuk kartu; buku tamu memiliki filter tahun/bulan, pencarian, detail/kembali dan cetak arsip terbatas (maksimal 500 entri); IKM internal dengan akses privat. |
| BOS | Empat menu terpisah; RKAS dapat disimpan tanpa realisasi, bulan lama dipertahankan, PDF nihil tanpa total sah dicatat Rp0; laporan belum diunggah tidak dianggap nol. |
| Mutu/Transparansi | Enam indikator, kartu skor dan perbandingan; parser Rapor Pendidikan menerima header No/Kode indikator; pratinjau, publikasi agregat, grid 3 kolom desktop. |
| Backend | Pembacaan sesi/izin, batch kueri buku tamu dan penanda versi skema mengurangi inisialisasi berulang; pembatalan permintaan baca/timeout dan coba lagi tersedia. Latensi produksi belum terukur. |

Rilis PR #20–24 aktif; tidak ada klaim semua alur akun asli atau dokumen Google/ARKAS telah diterima pengguna. Parser XLSX diuji privat dengan matriks enam indikator sekolah; dokumen asli tidak masuk Git. UAT PDF asli bulan nihil dan bulan bertransaksi, login/pindah tiap peran, Google, Turnstile, data BMD, cetak, maklumat/SKM serta cadangan independen masih dikelola di ROADMAP.md.

## Pembersihan repositori
Pembersihan PR #26 selesai: sembilan salinan identik di esurat/ dan satu salinan root .well-known/ard.json tidak diperlukan oleh build produksi; sumber Surat tetap surat/, marker discovery portal tetap web/.well-known/ard.json. Kontrak API/sesi esurat, URL lama, modul BKU opsional dan tesnya, template BMD, aset publik, pengujian, dan semua tujuh SPEC dipertahankan. Tes salinan diganti tes sumber rilis tunggal. Dokumentasi diselaraskan dengan konfigurasi sekarang, bukan rencana lama. Perubahan ini tidak mengubah input runtime delapan Pages/Worker. [CI pembersihan PR #26](https://github.com/arisandi91/sdn05tekarang/actions/runs/52459291771): 111/111 tes Node, build delapan Pages dan paket Worker 16 modul lulus; browser/cetak lulus (CI selesai sukses). Merge dilakukan setelah tes relevan dan pemeriksaan kesamaan input runtime. Jumlah berkas 175 → 165. Tidak diperlukan deployment ulang.

## Langkah berikutnya
Ikuti roadmap dan hasil evaluasi pemilik. Untuk bug/fitur baru: implementasi dan tes mandiri pada branch, laporkan kandidat untuk satu persetujuan, kemudian merge dan deployment komponen terdampak serta verifikasi tanpa persetujuan kedua. Pertanyaan aturan bisnis/risiko material ditanyakan sebelum tindakan terkait. Jangan mengulang audit yang sudah lulus tanpa regresi baru.

## Kandidat evaluasi BOS 30 Desember
Daftar RKAS dan pembelanjaan aktif di bawah formulir, ganti PDF terarah dan hapus dari versi kerja dengan konfirmasi. Riwayat, penerimaan, bulan lain dan publikasi lama dipertahankan; hapus RKAS dibatasi bila ada bulan tersimpan. Backend berubah, perlu CI kandidat dan persetujuan sebelum merge/produksi. Tidak ada perubahan data nyata.
