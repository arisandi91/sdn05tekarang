import test from 'node:test';
import assert from 'node:assert/strict';
import { sekolah } from './d1.mjs';
import { penerimaanAktual } from '../worker/laporan.mjs';
test('penerimaan aktual terpisah, tanggal, duplikasi dan referensi privat', () => {
  const x = { tanggal: '2026-02-28', nominal: 2500, tahap: 1, referensi: 'privat' };
  assert.equal(penerimaanAktual([], 2026).total, null);
  assert.throws(() => penerimaanAktual([x, x], 2026));
  assert.throws(() => penerimaanAktual([{ ...x, tanggal: '2026-02-29' }], 2026));
  const r = penerimaanAktual([x, { ...x, nominal: 100 }], 2026);
  assert.equal(r.total, 2600);
  assert.equal(JSON.stringify(r).includes('privat'), false);
});
test('publikasi Mutu atomik, ulang, konflik, draf dan Pemantau', async (t) => {
  const { call, sql, login } = await sekolah(t);
  const pin = await login('mutu');
  const baris = [
    ['SDN 05 Tekarang 2026'],
    [],
    [],
    [],
    [],
    [],
    ['Kode', 'Indikator', 'Capaian', 'Skor', '', 'Perubahan', 'Skor'],
    ['A.1', 'privat', 'privat', '80%', '', 'privat', '-'],
  ];
  const b = {
    pin,
    scope: 'mutu',
    action: 'laporan_simpan',
    data: { baris, konfirmasi: true },
    tahun: 2026,
    versi: 0,
    permintaan: 'permintaan-01',
    terbit: true,
  };
  const r = await call(b);
  assert.equal(r.ok, true, r.error);
  assert.deepEqual(await call(b), r);
  assert.equal((await call({ ...b, permintaan: 'permintaan-02' })).ok, false);
  assert.equal(sql.prepare("select count(*) n from audit_log where aksi='terbit'").get().n, 1);
  baris[7][3] = '85%';
  assert.equal((await call(b)).ok, false);
  Object.assign(b, { permintaan: 'permintaan-03', versi: 1, terbit: false });
  assert.equal((await call(b)).versi, 2);
  const pub = await call('transparansi');
  assert.equal(pub.data[0].indikator[0].sekarang.nilai, 80);
  assert.equal(JSON.stringify(pub).includes('privat'), false);
  sql.exec('update akun_pegawai set mutu=2');
  assert.equal((await call({ ...b, action: 'laporan_baca' })).versi, 2);
  assert.equal((await call({ ...b, versi: 2, permintaan: 'permintaan-04' })).ok, false);
});
test('penerimaan BOS bisa dicatat sebelum RKAS dan koreksi tidak menghapus riwayat', async (t) => {
  const { login, call, sql } = await sekolah(t);
  const pin = await login('bos');
  const penerimaan = [{ tanggal: '2026-01-31', tahap: 1, nominal: 100 }];
  const b = {
    pin,
    scope: 'bos',
    action: 'laporan_simpan',
    tahun: 2026,
    sumber: 'BOS Reguler',
    permintaan: crypto.randomUUID(),
    terbit: false,
    versi: 0,
    data: { hanyaPenerimaan: true, penerimaan },
  };
  assert.equal((await call(b)).versi, 1);
  assert.equal((await call(b)).versi, 1);
  b.versi = 1;
  b.permintaan = crypto.randomUUID();
  penerimaan[0].nominal = 150;
  assert.equal((await call({ ...b, terbit: true })).ok, false);
  assert.equal((await call(b)).ringkasan.penerimaan.total, 150);
  assert.equal(sql.prepare('SELECT count(*) n FROM versi_data').get().n, 2);
  assert.deepEqual((await call('transparansi')).data, []);
});
test('pulihkan ringkasan yang pernah terbit tanpa menimpa data kerja', async (t) => {
  const { call, login } = await sekolah(t);
  const pin = await login('mutu');
  const baris = [
    ['SDN 05 Tekarang 2026'],
    [],
    [],
    [],
    [],
    [],
    ['Kode', 'Indikator', 'Capaian', 'Skor', '', 'Perubahan', 'Skor'],
    ['A.1', '', '', '80%'],
  ];
  const b = {
    scope: 'mutu',
    pin,
    tahun: 2026,
    action: 'laporan_simpan',
    terbit: true,
    data: { konfirmasi: true, baris },
  };
  for (let i = 0; i < 3; i++) {
    baris[7][3] = 80 + i + '%';
    assert.equal(
      (await call({ ...b, permintaan: crypto.randomUUID(), versi: i, terbit: i !== 1 })).versi,
      i + 1,
    );
  }
  const x = { ...b, action: 'laporan_pulihkan', versi: 3, permintaan: crypto.randomUUID() };
  assert.equal((await call({ ...x, asal: 2 })).ok, false);
  assert.equal((await call({ ...x, asal: 1 })).versi, 4);
  assert.equal((await call('transparansi')).data[0].indikator[0].sekarang.nilai, 80);
  assert.equal((await call({ ...b, action: 'laporan_baca' })).ringkasan.indikator[0].sekarang.nilai, 82);
  assert.equal((await call({ ...b, action: 'laporan_riwayat' })).data[0].asal, 1);
});
import worker from '../worker/worker.js';
test('ETag publik berubah setelah terbit, tidak berubah saat simpan privat', async (t) => {
  const { env, login, call } = await sekolah(t);
  const get = (tag) =>
    worker.fetch(
      new Request('https://local.invalid/?action=transparansi', {
        headers: tag ? { 'If-None-Match': tag } : {},
      }),
      env,
    );
  const r = await get();
  const tag = r.headers.get('ETag');
  assert.ok(tag);
  assert.equal((await get(tag)).status, 304);
  const baris = [
    ['SDN 05 Tekarang 2026'],
    [],
    [],
    [],
    [],
    [],
    ['Kode', 'Indikator', 'Capaian', 'Skor', '', 'Perubahan', 'Skor'],
    ['A.1', '', '', '0'],
  ];
  const b = {
    action: 'laporan_simpan',
    pin: await login('mutu'),
    scope: 'mutu',
    tahun: 2026,
    versi: 0,
    permintaan: crypto.randomUUID(),
    terbit: false,
    data: { baris, konfirmasi: true },
  };
  assert.equal((await call(b)).ok, true);
  assert.equal((await get(tag)).status, 304);
  assert.equal((await call({ ...b, versi: 1, permintaan: crypto.randomUUID(), terbit: true })).ok, true);
  const x = await get(tag);
  assert.equal(x.status, 200);
  assert.notEqual(x.headers.get('ETag'), tag);
});

test('Pemantauan pusat membaca ringkasan bersarang dan membedakan nol dari belum tersedia',async t=>{
 const {call,env,verify,sql}=await sekolah(t);
 env.ADMIN_KEY=crypto.randomUUID();verify('sdn05','admin_login');
 const {token:password}=await call({action:'admin_login',password:env.ADMIN_KEY,turnstile:'uji'});
 sql.prepare("INSERT INTO versi_data VALUES('bos','2026/BOS Reguler',1,1,'super',?,'sintetis')").run(JSON.stringify({terbit:false,ringkasan:{pagu:900,realisasi:0,penerimaan:{total:null},lengkap:false}}));
 const r=await call({action:'admin_pusat',password});
 const x=r.aplikasi.find(x=>x.scope==='bos').ringkasan.laporan[0];
 assert.equal(x.pagu,900);assert.equal(x.realisasi,0);assert.equal(x.penerimaan,null);assert.equal(x.lengkap,false);
});

test('BOS: RKAS tanpa realisasi, penerimaan terpisah, laporan bulan bertahap dan revisi tidak menghapus bulan',async t=>{
 const {login,call}=await sekolah(t),pin=await login('bos');
 const ident={tahun:2026,npsn:'30100630',namaSekolah:'SDN 05 Tekarang',sumber:'BOS Reguler'};
 const angka={total:1000,tahap1:400,tahap2:600};
 const rkas={...ident,halamanLengkap:true,tabelValid:true,totalPenerimaan:1000,totalBelanja:angka,baris:[
   ...['01','01.01','01.01.01'].map(kode=>({kode,jenis:'kelompok',...angka})),
   {kode:'01.01.01',jenis:'rincian',rekening:'5.1.1',...angka}
 ]};
 const b={scope:'bos',action:'laporan_simpan',pin,tahun:2026,sumber:ident.sumber,versi:0,terbit:true};
 const simpan=async (versi,data)=>call({...b,versi,data,permintaan:crypto.randomUUID()});
 const plan=await simpan(0,{rkas,bulanan:[],penerimaan:[],revisi:{jenis:'Awal',tanggal:'2026-01-01'}});
 assert.equal(plan.ok,true,plan.error);assert.equal(plan.ringkasan.realisasi,null);
 assert.equal(plan.ringkasan.tahap.tahap1,400);
 const doc={...ident,bulan:3,anggaran:1000,konfirmasiSumber:true,halamanLengkap:true,tabelValid:true,totalTercetak:100,baris:[{tanggal:'01-03-2026',noBku:'UJI',uraian:'Sintetis',realisasi:100,jumlah:100,sisa:900}]};
 const maret=await simpan(1,{bulanan:[doc]});
 assert.equal(maret.ok,true,maret.error);assert.equal(maret.ringkasan.realisasi,100);
 assert.equal(maret.ringkasan.versiRkas,1);
 const januari=await simpan(2,{bulanan:[{...doc,bulan:1,baris:[],totalTercetak:null}]});
 assert.equal(januari.ok,true,januari.error);
 assert.equal(januari.ringkasan.bulan[0].realisasi,0);assert.equal(januari.ringkasan.bulan[2].realisasi,100);
 const revisi=await simpan(3,{rkas,bulanan:[],revisi:{jenis:'Perubahan',tanggal:'2026-06-01'}});
 assert.equal(revisi.ok,true,revisi.error);assert.equal(revisi.ringkasan.realisasi,100);
 assert.equal((await call('transparansi')).data[0].realisasi,100);
 const data={hanyaPenerimaan:true,penerimaan:[{tanggal:'2026-01-15',tahap:1,nominal:900}]};
 const privat=await call({...b,versi:4,permintaan:crypto.randomUUID(),data,terbit:false});
 assert.equal(privat.ok,true,privat.error);
 assert.equal(privat.ringkasan.penerimaan.total,900);
 assert.equal((await call('transparansi')).data[0].penerimaan.total,null);
 const terbit=await call({...b,versi:5,permintaan:crypto.randomUUID(),data,terbit:true});
 assert.equal(terbit.ok,true,terbit.error);
 const publik=(await call('transparansi')).data[0];
 assert.equal(publik.penerimaan.total,900);
 assert.equal(publik.realisasi,100);
 assert.equal(publik.pagu,1000);
 assert.equal(publik.bulan[2].realisasi,100);
 assert.equal(publik.versi,6);
});
