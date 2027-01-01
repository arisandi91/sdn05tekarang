# Status proyek SDN 05 Tekarang — 31 Desember 2026

Dokumen ini adalah snapshot terbaru untuk serah terima lintas AI. Baca AGENTS.md (persetujuan kandidat satu kali), ARCHITECTURE.md, DESIGN.md dan SPEC terkait; pekerjaan terbuka hanya di ROADMAP.md. Catatan lama tetap ada di Git/PR, bukan ditumpuk di sini.

## Keadaan repositori dan produksi
- Repositori arisandi91/sdn05tekarang; PR #28 (kebijakan operasional), PR #29 (domain API), dan PR #30 (standar domain) telah merge pada 31 Desember; main sebelum kandidat BOS `dd2f4330515d07300935044f26373635d1d3a791`. Visibilitas masih public; pemilik menghendaki private, tetapi perubahan visibilitas belum dapat dilakukan oleh konektor GitHub.
- Deployment otomatis produksi main aktif pada seluruh delapan Pages, preview tidak diubah (none). PR #29 telah memicu delapan deployment otomatis. Seluruh delapan Pages canonical terverifikasi success pada `ce3ef07` setelah PR #29; PR #30 dokumentasi telah merge. Pemilik mengirim tangkapan layar menu Unggah Pembelanjaan BOS dari sesi yang sudah masuk. Verifikasi login/pindah per peran lainnya tetap terpisah. Root/build/output tetap `bash operasional/build-rilis.sh` dan `dist/<aplikasi>`. Verifikasi ulang seluruh SHA canonical dan UAT sebelum menutup insiden.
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
Pembersihan PR #26 selesai: sembilan salinan identik di esurat/ dan satu salinan root .well-known/ard.json tidak diperlukan oleh build produksi; sumber Surat tetap surat/, marker discovery portal tetap web/.well-known/ard.json. Kontrak API/sesi esurat, URL lama, modul BKU opsional dan tesnya, template BMD, aset publik, pengujian, dan semua tujuh SPEC dipertahankan. Tes salinan diganti tes sumber rilis tunggal. Dokumentasi diselaraskan dengan konfigurasi sekarang, bukan rencana lama. Perubahan ini tidak mengubah input runtime delapan Pages/Worker. [CI pembersihan PR #26](https://github.com/arisandi91/sdn05tekarang/actions/runs/52459291771): 111/111 tes Node, build delapan Pages dan paket Worker 16 modul lulus; browser/cetak masih berjalan pada verifikasi terakhir; CI browser sebelumnya lulus dengan input runtime identik. Merge dilakukan setelah tes relevan dan pemeriksaan kesamaan input runtime. Jumlah berkas 175 → 165. Tidak diperlukan deployment ulang.

## Keputusan operasional 31 Desember 2026
Pemilik mencabut pembatasan operasional yang ditetapkan AI tanpa permintaan eksplisit. Jangan menetapkan pembatasan kuota, CI, deployment atau layanan secara sepihak; tangani limit nyata tanpa mengubah konfigurasi sendiri. Keamanan, pengujian dan persetujuan biaya/tindakan berisiko tetap berlaku. NetworkError login BOS mengarah pada kendala akses hostname workers.dev. Pengguna mengonfirmasi endpoint custom domain `https://api.sdn05tekarang.sch.id/?action=turnstile_config` dapat diakses melalui jaringan pengguna; penyebab pemblokiran operator belum terkonfirmasi independen. DNS dan TLS aktif, [CI PR #29](https://github.com/arisandi91/sdn05tekarang/actions/runs/52888593850) syntax/build dan browser lulus, merge selesai. Login produksi menunggu verifikasi canonical dan UAT akun nyata. Aturan domain untuk semua aplikasi berikutnya ada di AGENTS.md, ARCHITECTURE.md dan operasional/API-DOMAIN.md.

## Kandidat perbaikan BOS 31 Desember
Pemilik meminta status 12 bulan tersedia langsung di menu Unggah Pembelanjaan agar tidak perlu kembali ke Ringkasan BOS. Kandidat UI memakai ringkasan tersimpan per tahun/sumber, membedakan belum diunggah, tersimpan dan nihil; batch PDF, validasi, penyimpanan dan data lama tetap sama. Uji browser sintetis mencakup tiga bulan tersedia, nihil, filter, dan pembaruan setelah simpan. Status CI/merge/deploy kandidat mengikuti PR.

## Langkah berikutnya
Ikuti roadmap dan hasil evaluasi pemilik. Untuk bug/fitur baru: implementasi dan tes mandiri pada branch, laporkan kandidat untuk satu persetujuan, kemudian merge dan deployment komponen terdampak serta verifikasi tanpa persetujuan kedua. Pertanyaan aturan bisnis/risiko material ditanyakan sebelum tindakan terkait. Jangan mengulang audit yang sudah lulus tanpa regresi baru.

## Kandidat penyatuan Pelayanan Publik 31 Desember 2026
Pemilik menyetujui implementasi semua sepuluh layanan sekarang dan dokumen SP ditandatangani menyusul. Audit D1 sebelumnya: survei dan respons_skm masing-masing 0; tetap pertahankan seluruh arsip. Kandidat mengonsolidasikan portal, buku tamu, pengaduan, SKM, katalog berversi, maklumat dan QR. Perubahan Worker memerlukan rilis terkoordinasi dan verifikasi CI/produksi; pengesahan SK tambahan belum terjadi. Jangan menganggap kandidat sudah tayang sebelum verifikasi.

## Kandidat footer ekosistem 31 Desember 2026
Pemilik menyetujui tahun hak cipta otomatis menurut kalender WIB dan kredit Ari Sandi pada portal serta seluruh aplikasi. Komponen bersama dihasilkan pada delapan Pages; tidak mengubah Worker, D1, autentikasi, data, atau paket. Uji batas tahun 2026/2027 dan tampilan browser. Status produksi mengikuti CI dan canonical deployment.

## Kandidat koreksi 1 Januari 2027
Temuan pemilik: pesan simpan periode kurang terlihat, penerimaan BOS tersimpan privat sementara publikasi sebelumnya belum memuatnya, dan konsistensi mobile. Kandidat frontend: toast bersama setelah simpan, indikator periode, aksi simpan/terbit eksplisit tanpa input ulang, kartu/field responsif, pengujian 390×844 dengan fixture sintetis dan geometri. Tidak ada perubahan Worker atau data produksi. CI awal PR #35 lulus: 115 tes otomatis, 51 menu pada empat kombinasi layar/zum, tanpa temuan geometri. Pemeriksaan 20 screenshot menemukan nominal BOS desktop masih terpecah; kandidat dilanjutkan dengan ukuran nominal mengikuti kartu, keseimbangan kartu BMD, tombol Tambah Humas tidak ganda, regresi nominal satu baris dan screenshot semua menu. CI ulang dan verifikasi rilis diperlukan; data penerimaan lama diterbitkan oleh pengelola melalui tombol baru. PR #34 sebelumnya CI lulus, rilis masih tertunda; jangan campur kode atau menganggapnya aktif.
