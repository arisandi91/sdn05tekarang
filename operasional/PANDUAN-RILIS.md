# Rilis terkoordinasi SDN 05 Tekarang

Panduan operasional rilis. Persetujuan kandidat oleh pemilik mengikuti AGENTS.md. Ikuti SPEC-KEAMANAN.md dan PANDUAN-CADANGAN.md. Setelah kandidat disetujui dan lulus gerbang, tidak diperlukan persetujuan deployment rutin kedua; rilis hanya komponen terdampak. Dokumentasi internal saja tidak memerlukan deployment manual; deployment otomatis yang sudah aktif tetap berjalan.

## Gerbang wajib
- HEAD kandidat dan CI final sukses; tinjau diff PR kandidat terkini, audit fitur/keamanan/bahasa yang masih terbuka.
- Jangan mengaktifkan produk berbayar tanpa persetujuan pemilik. Lakukan smoke produksi yang relevan. Pemeriksaan kuota bukan gerbang wajib; laporkan limit aktual atau risiko biaya baru tanpa mengubah konfigurasi secara sepihak.
- Untuk perubahan backend/data, pastikan titik pemulihan D1 masih berlaku, dan periksa inventaris R2 serta dokumen Google sesuai cakupan risiko. Rilis frontend murni tidak memerlukan ekspor data ulang; catat deployment aktif sebagai rollback. Sesuai keputusan pemilik 27 Desember 2026, cadangan independen dan uji pemulihan terpisah dijadwalkan setelah rilis; risiko residual tetap ada.
- Catat persetujuan pemilik atas kandidat/cakupan rilis. Minta persetujuan tambahan sebelum tindakan berisiko atau perubahan material di luar cakupan yang disetujui sebagaimana AGENTS.md. Jangan menyimpan secret, token, dokumen sekolah atau dump SQL ke Git.

## Artefak kandidat
Jalankan `bash operasional/build-rilis.sh` dari checkout bersih pada commit kandidat. Delapan output Pages terpisah di dist/{web,belutmetik,humas,layanan,surat,bmd,bos,mutu}. Paket Worker di dist/worker, main_module dan seluruh bagian JavaScript mengikuti manifest.json. Periksa SHA-256, jangan unggah manifest atau paket Worker sebagai aset Pages. Jangan mengunggah hanya worker.js. Gunakan metode upload modul yang didukung Cloudflare; pertahankan nama binding dan secret yang aktif, compatibility date serta flags kecuali perubahan telah ditinjau. Jangan mengisi nilai secret dengan string kosong atau placeholder.

## Urutan perubahan
1. Catat deployment dan konfigurasi aktif dari API pengelolaan; periksa ulang apabila berbeda dari catatan sebelumnya.
2. Deployment otomatis produksi dari main aktif pada kedelapan proyek Pages sesuai keputusan pemilik 31 Desember 2026. Jangan menonaktifkan atau membatasi deployment/preview tanpa permintaan eksplisit pemilik. Perubahan pratinjau publik memerlukan persetujuan pemilik.
3. Merge kandidat yang telah lulus dan disetujui pemilik ke main tanpa force push. Verifikasi SHA main dan CI. Jangan memicu deployment dari revisi lama atau cabang yang berbeda.
4. Hanya jika paket Worker berubah, unggah versi Worker baru tanpa mengaktifkan traffic bila API mendukung version upload. Validasi metadata, nama modul, binding, secret tetap tersedia. Aktifkan versi kandidat hanya setelah gerbang terpenuhi. Jika kontrak API berubah (seperti PR #14 dahulu), siapkan Pages terdampak dari SHA yang sama dan koordinasikan urutan rilis sesuai kompatibilitas klien/server. Verifikasi hostname dan action Turnstile, refresh paksa klien lama, serta akses privat tanda tangan. Klien lama harus gagal tertutup, bukan melewati verifikasi. Jangan mengembalikan Worker lama secara otomatis karena akan membuka kembali jalur yang diperketat. Hentikan bila gagal; keputusan rollback memerlukan penilaian keamanan/data.
5. Pertahankan konfigurasi root/build yang aktif dan output terpisah yang dihasilkan build bersama. Jangan mengulangi migrasi root proyek yang sudah selesai atau mengubahnya tanpa kebutuhan. Gunakan sumber Surat tunggal surat/; jangan membuat salinan esurat/ lagi. Kontrak sesi/API dan hostname lama tetap dipertahankan sesuai kebutuhan kompatibilitas.
6. Pantau deployment otomatis Pages dari SHA main yang sama setelah merge. Untuk perubahan kontrak lintas aplikasi, siapkan kompatibilitas sebelum merge. Gunakan Direct Upload bila diperlukan dan hindari deployment manual ganda ketika deployment otomatis sedang berlangsung. Periksa status build/deployment canonical, SHA aktif, marker rilis dan custom domain; periksa HTTPS, CSS fallback, login/pindah, izin, data dan cetak sesuai perubahan. Pisahkan bukti CI, metadata produksi, smoke publik dan UAT akun nyata. Tidak membuat transaksi atau survei palsu di produksi.
7. Catat konfigurasi dan deployment baru. Deployment otomatis produksi tetap aktif; Direct Upload adalah opsi alternatif, bukan kewajiban. Jangan hapus jalur lama sebelum pengganti terbukti bekerja.

## Titik rollback yang teridentifikasi
Snapshot metadata sebelum rilis, 27 Desember 2026 WIB. Verifikasi ulang sesaat sebelum perubahan.
| Komponen | Deployment aktif sebelumnya | Konfigurasi lama |
| --- | --- | --- |
| Worker sdn05-api | 91b21ddc-57d9-46ca-b2c1-faaafdfd9818, versi 15e68ee7-8661-4c75-9f56-4717aa5d3800 (100%) | Binding dan secret aktif dipertahankan |
| Website sdn05tekarang | 33c6e1fd-b50c-4940-b2ce-0a36dbf6f9ae | root web, Tailwind 3.4.17 output tailwind-portal.css |
| Surat sdn05-surat | db4782e7-ea91-4800-85d9-117d10424572 | root esurat, Tailwind 3.4.17 output tailwind-esurat.css |
| BMD sdn05-bmd | b72434cf-ee60-49e5-b7ac-156e617f4d5b | root bmd, tanpa build command |
Ketiga Pages lama pada commit 8aa148a4bc5bfa50bbd5a93527e6e05ee0336ebb, auto production aktif, preview all sebelum rilis. Lima Pages baru belum memiliki deployment sebelumnya. ID di atas adalah identitas deployment, bukan kredensial.

## Jika gagal
Hentikan tindakan rilis yang gagal dan diagnosis penyebabnya; jangan menonaktifkan deployment otomatis atau mengubah konfigurasi tanpa persetujuan pemilik. Rollback frontend yang telah berubah ke deployment sebelumnya; pulihkan konfigurasi build bila perlu. Lima proyek baru tanpa versi lama tidak memiliki target rollback: jangan menghapus proyek/domain secara otomatis, hentikan rilis dan gunakan jalur lama yang masih tersedia. Rollback Worker ke versi aktif sebelumnya hanya setelah menilai kompatibilitas data terbaru. Skema aditif D1 tidak dibalik otomatis. Restore data membutuhkan persetujuan tersendiri dan rekonsiliasi perubahan sah. Verifikasi ulang hasil rollback; catat kendala aktual. Prosedur rollback ini belum diuji terhadap produksi.

## Direct Upload dan verifikasi 28 Desember 2026
- Riwayat: PR #15–18 memiliki izin rilis pada 28 Desember 2026. Kebijakan 29 Desember kemudian berkembang; aturan aktif adalah persetujuan satu kali per kandidat/cakupan sesuai AGENTS.md. Izin historis tidak menggantikan persetujuan kandidat baru. Tidak termasuk biaya baru, penghapusan data, reset, atau penerbitan dokumen/survei tanpa kewenangan.
- Build sekali dari SHA main yang identik dengan kandidat CI. Pada cabang staging, perubahan hanya workflow pengemasan; ekspor SDN05_RELEASE_SHA dengan SHA sumber asli. Jalankan build-rilis.sh lalu manifest-pages.mjs dengan PAGES_HASH_DIR berisi @noble/hashes@1.8.0 dan mime-types@2.1.35 yang dipasang tanpa skrip. Manifest mencatat SHA-256 dan hash Pages; unggah aset yang kurang saja, cek kembali hingga nol, sertakan _headers sebagai multipart khusus. Jangan commit artefak staging ke main.
- Jika Worker berubah, unggah kandidat tanpa trafik, pertahankan binding dan compatibility flags. Ambil titik pemulihan D1 dan catat canonical deployment lama. Aktivasi Worker dan Pages terdampak menurut urutan kompatibilitas yang sudah diverifikasi; untuk perubahan frontend saja, Worker tetap aktif pada versi sebelumnya. Periksa marker rilis.json, HTML, konfigurasi Turnstile, tema, data portal, transparansi dan SKM dengan node operasional/smoke-produksi.mjs --baca-produksi SHA. Tidak melakukan POST, login sintetis, atau memuat data pribadi dalam log. Bila akses jaringan gagal, catat sebagai belum teruji, bukan sukses.
- Titik rollback sebelum rilis lanjutan: Pages seluruhnya 47de7e7 melalui Direct Upload; Worker deployment d18541bf-e500-4993-bc09-fdc0f80d1a87, versi 5d95a293-59b8-4365-b1d4-c7d260782015. Verifikasi metadata lagi saat rilis.
- UAT pengguna asli masih terpisah dari CI/smoke GET. Periksa login dan pindah aplikasi tiap peran, impor dokumen asli secara privat, cetak resmi, Google dan Turnstile. Jangan mengaktifkan SKM atau menghapus survei lama sebelum pengganti diterima. Cadangan independen ditunda sesuai keputusan pemilik.

## Bukti penyelesaian
Catat SHA main, hasil CI, komponen yang dirilis atau tidak berubah, ID canonical deployment aktif, status metadata Cloudflare, hasil smoke, dan batas UAT. Jangan mengklaim rilis sukses tanpa verifikasi aktual. Bila belum selesai karena kegagalan nyata, catat penyebab spesifik dan langkah pemulihan; jangan berhenti hanya untuk meminta izin yang sudah diberikan. Untuk perubahan dokumentasi internal saja, catat bahwa deployment manual tidak diperlukan; pantau deployment otomatis yang terpicu.
