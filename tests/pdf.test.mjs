import test from 'node:test';
import assert from 'node:assert/strict';
import { rkasPdf, rincianPdf } from '../bos/ekstrak.mjs';
import { sekolah } from './d1.mjs';
const sumber = 'BOS Reguler';
const header = 'NPSN : 30100630\nNama Sekolah : SDN 05 Tekarang';
const plan = `KERTAS KERJA RENCANA KEGIATAN DAN ANGGARAN SEKOLAH (RKAS) PER TAHAP
${header}
TAHUN ANGGARAN : 2026
Tahap : I DAN II
Total Penerimaan 1.000
Kode Uraian Tahap I Tahap II Jumlah
01 A 600 400 1.000
01.01 B 600 400 1.000
01.01.01 C 600 400 1.000
01.01.01 5.1.2 Contoh 600 400 1.000
Jumlah Belanja 600 400 1.000
Halaman 1 dari 1`;
const book = `BUKU PEMBANTU RINCIAN OBJEK BELANJA
Bulan Januari Tahun 2026
${header}
Anggaran Belanja : Rp 1.000
Tanggal No BKU Uraian Realisasi Jumlah Sisa Anggaran
05-01-2026 B1 Privat 250 250 750
Total Realisasi 250
Halaman 1 dari 2`;
const akhir = 'Kepala Sekolah\nHalaman 2 dari 2';
test('PDF teks, penomoran, jumlah cetak, validasi ulang D1 dan batas publik', async (t) => {
  assert.throws(() => rincianPdf([book], sumber));
  assert.throws(() => rkasPdf([plan.replace('Tahap I Tahap II', 'Tahap II Tahap I')], sumber));
  assert.throws(() => rincianPdf([book.replace('Realisasi 250', 'Realisasi 999'), akhir], sumber));
  const doc = rincianPdf([book, akhir], sumber);
  assert.ok(!JSON.stringify(doc).includes('Privat'));
  const { call, login } = await sekolah(t);
  const b = {
    scope: 'bos',
    action: 'laporan_simpan',
    pin: await login('bos'),
    sumber,
    tahun: 2026,
    terbit: true,
    versi: 0,
    permintaan: crypto.randomUUID(),
    data: { rkas: rkasPdf([plan], sumber), bulanan: [doc], penerimaan: [] },
  };
  assert.equal((await call(b)).versi, 1);
  b.versi = 1;
  b.permintaan = crypto.randomUUID();
  doc.bulan = 2;
  doc.tanggal = '';
  doc.baris = [];
  doc.totalTercetak = null; // ARKAS nihil tidak mencetak total.
  // Februari dapat diimpor sendiri; Januari yang telah disimpan tetap dipertahankan.
  assert.equal((await call(b)).versi, 2);
  assert.equal((await call(b)).versi, 2); // retry idempoten
  const [r] = (await call('transparansi')).data;
  assert.equal(r.sisa, 750);
  assert.equal(r.versiRkas, 1);
  assert.equal(r.bulan[1].realisasi, 0);
  assert.equal(r.bulan[2].realisasi, null);
  assert.equal(r.sidik, undefined);
  assert.equal(r.penerimaan.total, null);
});

test('RKAS ARKAS dengan nomor urut, total sebelum tahap, kode rekening lanjutan, dan halaman tanda tangan',()=>{
 const asli=[
 'KERTAS KERJA RENCANA KEGIATAN DAN ANGGARAN SEKOLAH (RKAS) PER TAHAP',
 header,'TAHUN ANGGARAN : 2026','Tahap : I dan II','A. PENERIMAAN',
 '4.3.1.01. BOSP Reguler 900','Total Penerimaan 900','B. BELANJA',
 'Rincian Perhitungan Tahap','No. Kode Kode Uraian Jumlah','Urut Rekening Program Volume Satuan Tarif Harga 1 2',
 '1. 02. Standar 900 300 600','2. 02. 03. Program 900 300 600',
 '3. 02. 03. 01. Kegiatan 900 300 600','4. 5.1.02.01.01. 02. 03. 01. Barang contoh 9 unit 100 900 300 600','0001',
 'Jumlah 900 300 600','Kertas Kerja perTahap - NPSN : 30100630, Nama Sekolah : SDN 05 Tekarang Halaman 1 dari 2'
 ].join('\n');
 const akhir='Kepala Sekolah\nKertas Kerja perTahap - NPSN : 30100630, Nama Sekolah : SDN 05 Tekarang Halaman 2 dari 2';
 const doc=rkasPdf([asli,akhir],sumber);
 assert.deepEqual(doc.totalBelanja,{total:900,tahap1:300,tahap2:600});
 assert.equal(doc.baris[3].rekening,'5.1.02.01.01.0001');
 assert.equal(doc.baris.length,4);
 assert.throws(()=>rkasPdf([asli,akhir],'BOS Kinerja'));
 assert.throws(()=>rkasPdf([asli.replace('4. 5.1','5. 5.1'),akhir],sumber));
 assert.throws(()=>rkasPdf([asli.replace('\n0001',''),akhir],sumber));
 assert.throws(()=>rkasPdf([asli],sumber));
 assert.throws(()=>rkasPdf([asli.replace('Jumlah 900 300 600','Jumlah 901 300 600'),akhir],sumber));
});

test('Buku Pembantu nihil asli ARKAS tanpa baris jumlah, bukan PDF rusak',()=>{
 const awal=['BUKU PEMBANTU RINCIAN OBJEK BELANJA','Bulan Januari Tahun 2026',header,'Anggaran Belanja : Rp. 1.000','Tanggal No BKU Uraian Realisasi Jumlah Sisa Anggaran'];
 const akhir=['Menyetujui, Kec. Contoh, 31 Januari 2026','Kepala Sekolah Bendahara,','Nama sintetis','Buku Rincian Pembatu Objek Januari 2026 Halaman 1 dari 1'];
 const gabung=(isi=[])=>[...awal,...isi,...akhir].join('\n');
 const kosong=rincianPdf([gabung()],sumber);
 assert.equal(kosong.totalTercetak,null);
 assert.deepEqual(kosong.baris,[]);
 assert.equal(rincianPdf([gabung(['Jumlah 0'])],sumber).totalTercetak,0);
 assert.throws(()=>rincianPdf([gabung(['Jumlah 1'])],sumber),/nihil/i);
 assert.throws(()=>rincianPdf([gabung(['05-01-2026 BNU01 Contoh 250 250 750'])],sumber),/Total cetak/);
 assert.throws(()=>rincianPdf([gabung(['baris tidak terbaca 250 250 750'])],sumber),/nihil/i);
 assert.throws(()=>rincianPdf([[...awal,'Halaman 1 dari 1'].join('\n')],sumber),/nihil/i);
 assert.throws(()=>rincianPdf([gabung().replace('Bendahara,','')],sumber),/nihil/i);
 assert.throws(()=>rincianPdf([gabung().replace('Halaman 1 dari 1','Halaman 1 dari 2')],sumber),/halaman/i);
});
