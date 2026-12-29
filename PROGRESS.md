# Progres pengembangan SDN 05 Tekarang

## 29 Desember 2026 — Regresi header Kelola Surat

- Temuan pengguna: ikon pemilih aplikasi membesar, header tidak lagi ringkas. PR #21 mengubah `details/summary` menjadi tombol, tetapi `surat/api.js` masih mengambil `panel.js?v=33` dari portal. Build sebelumnya hanya menulis ulang tag script HTML; cache dapat memasangkan markup lama dengan CSS baru.
- Perbaikan kandidat: `operasional/build-rilis.sh` mengikat loader dinamis dan URL `api.js` Surat ke hash aset pusat; CSS pusat tetap kompatibel dengan `summary` lama. Sumber desain tetap `web/panel-ui.css`, tidak ada penambahan CSS khusus Surat. `tests/ui.py` menguji tinggi pemilih 44 px, ikon 18 px, URL lokal versi sama, serta markup lama.
- Pemeriksaan transformasi statis lulus; CI browser dan penerbitan belum diverifikasi. Tidak menyentuh Worker, D1, template Drive, atau nomor surat.

Pembaruan: 28 Desember 2026 (WIB).

## Status
- Ekosistem telah diterbitkan untuk pengujian internal, belum launching resmi.
- Website dan tujuh panel berhasil dibangun dan diterbitkan dari main pada rilis awal 5dbd59d.
- Worker API aktif dengan 16 modul dan binding yang dipertahankan. Migrasi D1 bersifat aditif.
- CI kandidat rilis 51984852411 berhasil. Pengujian pengguna membuktikan login Super Admin dan pembacaan ringkasan Belutmetik; fungsi lainnya belum dinyatakan lulus produksi.
- Target: siap launching sebelum 1 Januari 2027; pengisian data resmi mulai 1 Januari. Pertahankan data BMD, akun dan konfigurasi. Jangan reset data.

## Standardisasi antarmuka

Basis `main` di `3dd2a99`. Standardisasi telah digabungkan ke main pada `607498d` dan diterbitkan pada seluruh delapan Pages. Tidak ada deployment Worker, migrasi database, atau perubahan konfigurasi Cloudflare.

- `2dcbc7f` dan `04285cc` memusatkan komponen layar di `web/panel-ui.css`, token di `web/tema-bersama.css`, serta kerangka dan ikon di `web/panel.js`. CSS yang disisipkan setelah pemuatan halaman sebelumnya mengalahkan aturan pusat. Aturan sidebar BMD dan Belutmetik, warna portal lama, tombol khusus tiap panel dan pemuatan tema ganda di Surat telah dirapikan.
- `b5908f0` menyatukan kartu Humas dan Belutmetik, menghapus impor tema ganda dari hasil build Belutmetik, dan memperbaiki label serta tampilan nomor urut Surat ketika data belum tersedia.
- `71661a1` dan `a4b37e8` menambahkan inventaris PostCSS dan pengujian Chromium. Pemindaian 74 berkas sumber, termasuk salinan `esurat`, menunjukkan atribut gaya langsung turun dari 24 menjadi 0, aturan dengan selektor ID dari 255 menjadi 183, dan deklarasi `!important` dari 177 menjadi 66. Pencarian pola JavaScript turun dari 54 menjadi 26 kecocokan. Angka ini mencakup pembacaan gaya, pengaturan visibilitas, pengukuran serta pratinjau tema.
- CSS lokal yang dipertahankan meliputi media dan kalender portal, tata letak tiket dan data sekolah, navigasi publik Layanan, utilitas Tailwind dan kisi Surat, kartu inventaris BMD, serta aturan cetak dokumen. Warna semantik untuk bahaya dan status tetap terpisah dari dua tema yang dapat disunting.

## Verifikasi lokal

Jalankan `bash tests/semua.sh <jszip.min.js> <direktori-pdfjs>`, lalu `bash operasional/build-rilis.sh`. Setelah build selesai, jalankan `python3 tests/ui.py` dan `python3 tests/ui.py --migrasi`. Jangan membangun ulang direktori `dist` yang sedang dibaca Chromium.

Regresi lokal lulus dengan 71 skrip diperiksa dan 88 pengujian Node berhasil. Raster KIR dan stiker untuk 1 dan 60 aset identik dengan acuan Git `8698e06`. Ketiga ekspor KIB sintetis lulus. Build menghasilkan delapan Pages serta memverifikasi paket 16 modul Worker tanpa penerbitan.

Matriks Chromium lulus untuk 46 menu panel dan 11 menu lama pada setiap setelan. Pengujian memakai lebar 1366, 768, dan 390 piksel serta 1366 piksel dengan zum peramban 125%. Semua respons eksternal diganti data sintetis atau diblokir.

| Aplikasi | Pemeriksaan lokal |
| --- | --- |
| Website | 17 halaman HTML, lebar dokumen dan pemisahan tema. Beranda, kalender serta transparansi memiliki uji terpisah. |
| Belutmetik | 14 menu mandiri dan 11 menu versi lama, kartu jumlah akun, profil dan navigasi. |
| Humas | 6 menu, kartu jumlah termasuk nol, formulir dinamis dan label panjang. |
| Surat | 7 menu, ringkasan Pemantau, pencarian dan simulasi respons penerbitan. |
| BMD | 8 menu, ringkasan Pemantau, cetak KIR dan stiker, ekspor KIB. |
| BOS | 3 menu, pemuatan impor PDF dan penerimaan aktual. |
| Mutu | 2 menu, Rapor Pendidikan serta visi dan misi. |
| Layanan | 6 menu petugas, halaman publik dan SKM aktif dengan 9 unsur. |

Pada tujuh panel, tinggi kontrol masuk 44 piksel dan header 65 piksel pada desktop dan tablet, 112 piksel pada HP. Uji membandingkan gaya terhitung, mengganti tema Aplikasi menggunakan CSS dari modul tema lokal, memeriksa tombol utama, sekunder dan hapus, serta berpindah halaman pada tabel sintetis 12 baris. Pada 768 piksel, salinan CSS lokal berfungsi saat sumber pusat diblokir di Belutmetik, Humas, BOS, Mutu dan Layanan.

### Penerimaan dengan server lokal

Pada `bf22cf2`, Chromium memuat CSS dari `portal.localhost` untuk `panel.localhost` menggunakan kebijakan `web/_headers`. Kedua aset menghasilkan HTTP 200, lalu 304 setelah pemuatan ulang. Saat token tinggi diubah dalam memori, hanya tema yang diunduh ulang dan tinggi tombol berubah dari 44 menjadi 48 piksel. Tes `tests/cache-ui.py` masuk regresi rutin. Simulasi `tests/perpindahan.py` dan `tests/surat.py` juga lulus, termasuk tujuh pencarian dan tiga respons penerbitan Surat.

## Rilis perbaikan UI

Pada 27 Desember 2026 pukul 08.50–08.53 WIB, deployment produksi Website, Belutmetik, Humas, Surat, BMD, BOS, Mutu dan Pelayanan Publik terverifikasi sukses melalui metadata Cloudflare. Semua canonical deployment menggunakan commit `607498d41707d24731e8a4f446ebb3aeb6351f6b`. CI kandidat rilis 52040115724 lulus sintaks, build dan regresi browser/cetak. Tidak ada deployment ulang Worker atau perubahan D1/R2. Deployment Pages otomatis tetap nonaktif untuk koordinasi rilis.

## Batas bukti dan langkah berikutnya

- Pada 27 Desember 2026 pukul 08.06 WIB, dasbor pemilik menunjukkan 128 dari 100.000 permintaan Worker hari itu. Proksi lingkungan pengujian menolak koneksi HTTPS ke portal dan tujuh subdomain sebelum mencapai situs (CONNECT 403). Status CDN dan Turnstile belum teruji. Draf izin jaringan terbatas menunggu publikasi di pengaturan lingkungan Codex.

- CI GitHub 52040115724 lulus pada kandidat rilis; PR telah digabungkan dan semua deployment Pages terverifikasi sukses. Uji interaktif produksi masih terbuka. Uji lokal tidak memvalidasi Turnstile langsung, unduhan fon eksternal, dokumen asli Surat, atau perilaku cache pada domain aktif.
- Sebelum peluncuran, verifikasi akses tiap peran, konflik data, cetak Surat, Penjaga e-Rapor, serta rencana pemulihan sesuai ROADMAP.md. Pertahankan data dan paket gratis.

## Dokumentasi rujukan
- DESIGN.md: kontrak visual dan bahasa.
- ARCHITECTURE.md dan SPEC-*.md: arsitektur, fungsi, keamanan.
- ROADMAP.md: daftar pekerjaan.
- PANDUAN.md, PANDUAN-CADANGAN.md dan operasional/PANDUAN-RILIS.md: prosedur operasional.

## Audit lanjutan dan Modern Compact
- PR #12 (a0c559a) menyelesaikan modul fungsi tombol; PR #13 (4aedf42) menggabungkan Modern Compact yang disetujui pemilik. Belum ada penerbitan UI terbaru.
- PR #14 (audit/kesiapan-rilis) memperbaiki konflik Layanan lama, render teks/tautan aman, revokasi mutasi, verifikasi layanan publik, idempotensi, privasi tanda tangan, dan mempertahankan personel lama. CI #164 dan #165 sukses untuk tahap sebelumnya. CI HEAD final wajib sebelum rilis. Audit historis PR #14 tersimpan dalam [riwayat Git](https://github.com/arisandi91/sdn05tekarang/blob/243e4ec9dae8b15ba299a7cf5d599fb0c2400dab/AUDIT-RILIS.md); PR tersebut telah dirilis pada 47de7e7.

## Rilis produksi 28 Desember 2026
- PR #12–14 telah digabung; main 47de7e7 identik tree kandidat CI #171 (94 tes Node, build 8 Pages, browser/cetak lulus). Seluruh 8 canonical Pages sukses dengan SHA yang sama, melalui Direct Upload dari GitHub Actions 52146754242, tahap build Cloudflare idle. Worker 5d95a293-59b8-4365-b1d4-c7d260782015 aktif 100%, binding tetap; deployment otomatis Pages nonaktif. Workers Free dikonfirmasi pemilik; tidak ada upgrade.
- Titik pemulihan D1 diperoleh sebelum rilis. Akses browser produksi dari lingkungan pengembangan terkendala DNS; penerimaan akun nyata tetap terbuka. Tidak ada reset/penghapusan data atau transaksi uji palsu di produksi.

## Paket penyelesaian #15–18
- #15 merge ee5b788, CI #173 sukses: pemantauan pusat, periode administrasi, evaluasi, notifikasi, pengaturan SKM, pengecualian tanpa perubahan nilai asli, ringkasan standar pelayanan dan jadwal berita. SK 400.3.11/09/SDN.05/2026 diperiksa; maklumat baru belum disahkan.
- #16 merge 7cfe950, CI #174 sukses: perbaikan parser RKAS ARKAS (kolom total/tahap, urut, rekening terbungkus, footer dan sumber), validasi revisi dan data privat, ringkasan BOS/Mutu. Pengujian privat fungsi rkasPdf pada teks hasil ekstraksi PDF asli 13 halaman lulus 230 baris; subtotal, total, tahap dan sumber cocok. Ini belum membuktikan ekstraksi PDF.js asli di browser. Rapor PBD dan Buku Pembantu Rincian Objek Belanja asli belum tersedia untuk pemeriksaan ulang. Surat/BMD tetap memakai regresi sintetis yang ada.
- #17 kandidat: penjagaan konflik impor Dapodik, revokasi dan idempotensi, akses media draf privat dan publikasi sah. CI kandidat menjadi bukti final, bukan klaim UAT.
- #18 kandidat: marker rilis, manifest hash aset, pemeriksaan produksi GET terbatas dan pedoman Direct Upload. Persetujuan merge/produksi diberikan pemilik pada 28 Desember 2026 untuk PR #16–18 yang lulus pengujian. Penerimaan akun nyata, dokumen Google, dokumen asli yang belum tersedia dan keputusan penggantian survei tetap terbuka.

## Audit gerbang rilis 28 Desember 2026 — pemeriksaan lanjutan
- PR #15–18 telah merged; baseline main `3720aa3` memiliki tree identik dengan kandidat CI 52152668110 (syntax dan browser/cetak sukses). Delapan Pages berstatus success dengan commit tersebut, semua domain aktif; deployment otomatis produksi dan preview tetap nonaktif. Worker deployment c447be1d-fc36-4267-aced-f4ac4746d2a4 menyalurkan 100% versi 3e0a188d-b2fe-4732-b303-cd7b715d2c33, dengan anotasi rilis PR #15–18. Binding D1/R2 dan Turnstile terdaftar. Titik pemulihan D1 diperoleh; pemeriksaan agregat read-only tanpa perubahan data. Status tagihan aktual belum dapat diperiksa (billing:read ditolak).
- Temuan lanjutan: perubahan sandi melalui profil sebelumnya belum memeriksa keberlakuan sesi dalam mutasi dan pencabutan sesi terpisah dari penulisan sandi. Kandidat perbaikan memeriksa sesi dan izin saat transaksi, menyimpan sandi, mencatat audit dan mencabut sesi atomik; regresi menguji pencabutan sesi bersamaan serta rollback jika audit gagal. CI kandidat baru wajib sebelum merge. Tidak ada reset sandi, perubahan produksi atau akses dokumen pribadi.
- UAT akun asli, Turnstile, Google, cetak resmi, impor dokumen nyata, pengisian data sekolah dan maklumat tetap terbuka. Status infrastruktur dan CI sintetis bukan keputusan launching.

## Evaluasi pemilik 29 Desember 2026 — kandidat perbaikan
- Pulihkan kategori kalender Humas (empat kategori sebelumnya dan opsi kebutuhan sekolah); pertahankan kategori historis ketika menyunting.
- Portal memindahkan katalog dinamis ke menu Aplikasi desktop/HP; footer satu tautan. Pita internal menjadi Ekosistem SDN 05 Tekarang dan pemilih aplikasi menggunakan nama serta SVG dari katalog pusat.
- Rapor Pendidikan: berkas resmi yang diuji pemilik memakai judul kolom `No`, bukan `Kode indikator`; parser menerima kedua kontrak. Berkas asli tidak disimpan di Git.
- BOS: impor RKAS tanpa laporan bulanan; laporan bulanan menyusul dan bulan lama tetap tersedia. Dashboard menampilkan pagu, pencairan, realisasi, sisa, alokasi tahap serta kelengkapan. Nilai yang belum tersedia tidak dianggap nol.
- Status: kandidat branch; pengujian CI dan deployment belum dinyatakan lulus. Worker memerlukan rilis kompatibel sebelum frontend baru digunakan.

- Buku tamu: filter tahun/bulan/pencarian di server, detail dengan kembali langsung, cetak arsip terbatas Pengelola (maksimal 500 entri), tanda tangan diverifikasi. Pemuatan panel: batalkan permintaan baca yang ditinggalkan, tampilkan pesan timeout/koneksi dan tombol coba lagi; kueri hitung dan daftar digabung dalam batch D1. Pengujian produksi belum dilakukan.

- Konfigurasi kategori/ikon katalog di Belutmetik, migrasi kolom tambahan dengan nilai default otomatis, autentikasi pegawai menggabungkan pembacaan profil aktif dengan sesi. Tes regresi filter/privasi cetak, UI kembali/cetak, menu portal responsif ditambahkan. PR #20 menunggu CI; tidak ada klaim lulus sebelum hasil tersedia.

- CI awal #20 menemukan dua regresi kontrak tes: PDF masih mengharuskan unggah ulang bulan lama, dan tes Transparansi memilih summary pertama (kini menu Aplikasi). Perbaiki ekspektasi untuk perilaku yang diminta dan lingkup selector; jalankan CI kembali.

- Parser kandidat diuji offline dengan matriks dari XLSX Rapor Pendidikan sekolah yang diberikan pemilik: 6/6 indikator utama terbaca; dokumen asli tidak masuk Git. CI d0535e9: 108/108 unit test, build delapan Pages lulus. Regresi browser gagal pada setup stub window.print (Playwright mengevaluasi fungsi sebelum report dibuat); perbaiki setup tanpa melewati uji cetak.

- Audit D1 Insights 24 jam (read-only, tanpa request aplikasi): PRAGMA akun 145 eksekusi, sqlite_master 359, rata-rata masing-masing 0,388 dan 0,146 ms; DDL/trigger berulang antar-isolate. Tambahkan penanda versi skema yang baru disimpan setelah migrasi sukses, termasuk tes binding baru. Ini mengurangi perjalanan D1, belum membuktikan latensi jaringan pengguna/timeout produksi telah hilang.

## Evaluasi UI lanjutan 29 Desember — kandidat PR
- BOS: empat menu (Ringkasan, Unggah ARKAS, Unggah Pembelanjaan, Input Penerimaan Dana); form impor terpisah, pratinjau kartu, validasi asli dan data bulan terdahulu tetap dipertahankan. Mutu: kartu indikator, nilai terlokalisasi dan panel lembar kerja eksplisit. Riwayat laporan memakai tombol aksesibel, bukan disclosure bawaan. Tidak ada perubahan backend atau data produksi dalam tahap ini.

- Komponen pusat: header workspace, toolbar filter, kartu KPI/indikator/bulan, zona berkas berbahasa Indonesia, konfirmasi, form penerimaan, panel rincian dan halaman publik responsif. BMD: seksi rincian terbuka. Menu Aplikasi internal/portal memakai tombol aria-expanded. Tes browser diperbarui untuk dua unggahan PDF terpisah (RKAS dahulu lalu pembelanjaan), kontrol rincian, skor XLSX dan tampilan layanan publik. Pengujian CI belum berjalan.

- Audit sumber menemukan disclosure pada IKM internal; diganti kontrol eksplisit dengan aria-controls, tanpa membuka respons privat otomatis. Sidebar seluruh panel menggunakan permukaan netral dengan aksen tema aktif dan identitas pita merah tetap dipertahankan. CI dijalankan ulang.

- Kandidat portal compact: seluruh delapan halaman portal utama memakai ukuran dan jarak bersama; kalender, hero, footer, kartu layanan dan Transparansi dipadatkan, nomor versi publikasi disembunyikan, CSS/JS diberi versi cache baru. Pengujian ukuran judul, tampilan kalender 1366×768 dan grid enam indikator ditambahkan. Belum dinyatakan lulus sebelum CI.

- Pengujian geometris menemukan harness Beranda/Kalender tidak memuat Tailwind hasil build (body margin 8px, logo tanpa batas dan grid kalender tidak aktif). Gunakan CSS kompilasi yang sama dengan tes Transparansi, tanpa melonggarkan batas tinggi dan overflow. Tambahkan penataan flex/min-width untuk profil serta minimum tinggi sel kalender 52px desktop.

- PR #24: parser PDF nihil ARKAS menerima tabel kosong yang lengkap dengan pengesahan tanpa baris total; tetap menolak transaksi tanpa total dan dokumen meragukan. Struktur BOS empat menu tidak berubah. Sidebar bersama diganti slate gelap dengan aksen tema dan emas; dashboard membedakan nihil dari belum tersedia. CI diuji ulang.

- Integrasi PR #23 dan #24: pertahankan loader Surat sesuai hash build, kompatibilitas CSS header lama, sidebar slate dan parser BOS nihil. Uji gabungan sebelum merge.

## Kebijakan penyelesaian rilis — 29 Desember 2026
- Pemilik menegaskan izin berkelanjutan untuk perbaikan rutin SDN 05 Tekarang sampai pengujian, merge main, deployment produksi, dan verifikasi, tanpa permintaan persetujuan ulang. AGENTS.md menjadi acuan tunggal; panduan rilis, keamanan, cadangan, audit, desain, roadmap, Belutmetik dan panduan pengguna diselaraskan. Catatan PR lama tetap bersifat historis. Pengamanan data, biaya, kredensial, branch protection dan kontrol keamanan tidak dihapus. Auto-deploy Cloudflare tetap nonaktif; gunakan Direct Upload terverifikasi. Perubahan dokumentasi ini tidak mengubah runtime dan tidak membutuhkan redeployment tersendiri. Status rilis aplikasi wajib dibuktikan dari metadata Cloudflare, bukan hanya merge/artefak.

- Penyederhanaan dokumentasi: AUDIT-RILIS.md dihapus dari pohon aktif karena merupakan audit historis PR #14. Bukti lama tetap tersedia di riwayat Git, rincian penerimaan yang masih perlu dibuktikan diselaraskan dengan ROADMAP.md, dan kebijakan rilis tetap pada AGENTS.md serta operasional/PANDUAN-RILIS.md. Tidak menghapus fungsi audit aplikasi, pengujian, atau data produksi; tidak membutuhkan deployment.

## Keputusan pemilik terbaru — alur persetujuan lintas AI
- Menggantikan izin rutin sebelumnya: AI mengaudit, memperbaiki bug/menambah fitur, menjalankan tes, memperbaiki kegagalan dan menyiapkan PR secara mandiri. Pemilik menyetujui kandidat/cakupan satu kali sebelum merge dan produksi; setelah itu rilis rutin dan verifikasi dilakukan tanpa meminta izin lagi. Konfirmasi kebutuhan atau risiko material tetap dilakukan sebelum tindakan terkait. Dokumentasi AGENTS.md menjadi titik masuk lintas AI, spesifikasi/arsitektur/desain menjadi acuan, ROADMAP.md dan PROGRESS.md menjadi handoff. Perubahan dokumentasi ini diminta langsung oleh pemilik dan tidak membutuhkan deployment. Pemilik juga meminta repositori privat; status visibilitas belum berubah dan perlu diverifikasi melalui GitHub. Tidak mengubah konfigurasi keamanan atau biaya.
