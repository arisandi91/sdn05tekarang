import test from 'node:test';
import assert from 'node:assert/strict';
import { sekolah } from './d1.mjs';
import { ikm, mutuIKM, periodeWIB } from '../layanan/skm.mjs';
test('periode WIB, mutu dan bobot sembilan unsur', () => {
  assert.equal(periodeWIB(Date.parse('2026-06-30T17:00Z')), '2026-S2');
  assert.equal(periodeWIB(Date.parse('2026-12-31T17:00Z')), '2027-S1');
  assert.deepEqual([64.99, 65, 76.6, 76.61, 88.3, 88.31].map(mutuIKM), ['D', 'C', 'C', 'B', 'B', 'A']);
  assert.equal(ikm([]), null);
  assert.equal(ikm([1, 4, 4].map((v) => ({ nilai: Array(9).fill(v) }))).indeks, 75);
});
test('SKM terpisah, idempoten dan publik hanya agregat semester memenuhi ambang', async (t) => {
  const { call, sql, verify, env, login } = await sekolah(t);
  verify('layanan', 'skm_kirim');
  const b = {
    action: 'skm_kirim',
    id: crypto.randomUUID(),
    perangkat: crypto.randomUUID(),
    layanan: 0,
    nilai: Array(9).fill(4),
    turnstile: 'uji',
    saran: 'privat',
  };
  assert.equal((await call(b)).ok, false);
  Object.assign(env, { SKM_AKTIF: '1', TURNSTILE_SITEKEY: 'uji' });
  assert.equal((await call({ ...b, nilai: [4] })).ok, false);
  assert.equal((await call(b)).ok, true);
  assert.equal((await call(b)).ok, true);
  assert.equal((await call({ ...b, id: crypto.randomUUID() })).ok, false);
  sql.exec("UPDATE respons_skm SET periode='2020-S1'");
  const pin = await login('layanan');
  const x = { scope: 'layanan', action: 'skm_terbit', periode: '2020-S1', pin };
  assert.equal((await call(x)).ok, false);
  for (let i = 1; i < 10; i++)
    sql
      .prepare('INSERT INTO respons_skm SELECT ?,ms,periode,1,nilai,saran,perangkat FROM respons_skm LIMIT 1')
      .run(String(i));
  assert.equal((await call({ ...x, action: 'skm_rekap', periode: '2020' })).hasil.jumlah, 10);
  assert.equal((await call(x)).baru, true);
  assert.equal((await call(x)).baru, false);
  const pub = await call('skm_info');
  assert.equal(pub.data[0].indeks, 100);
  assert.equal((await call('transparansi')).data[0].scope, 'skm');
  assert.equal(JSON.stringify(pub).includes('privat'), false);
  env.SKM_AKTIF = '0';
  const ditutup = await call('skm_info');
  assert.equal(ditutup.aktif, false);
  assert.equal(ditutup.sitekey, undefined);
  assert.deepEqual(ditutup.data, pub.data);
  assert.equal((await call('transparansi')).data[0].scope, 'skm');
  assert.equal((await call(b)).ok, false);
  env.SKM_MINIMUM = '20';
  assert.equal((await call('skm_info')).data.length, 0);
});
import { csvIKM } from '../layanan/skm.mjs';
test('tindak lanjut privat, versi dan ekspor agregat aman', async (t) => {
  const { call, login } = await sekolah(t);
  const b = {
    pin: await login('layanan'),
    action: 'skm_tindak',
    scope: 'layanan',
    periode: '2025-S1',
    versi: 0,
    permintaan: crypto.randomUUID(),
    catatan: 'Privat',
  };
  assert.equal((await call(b)).versi, 1);
  assert.equal((await call(b)).versi, 1);
  assert.equal((await call({ ...b, permintaan: crypto.randomUUID() })).ok, false);
  assert.equal((await call({ ...b, action: 'skm_rekap' })).tindak.isi, 'Privat');
  const csv = csvIKM(b.periode, ikm([{ nilai: Array(9).fill(4) }]), [{ nama: '=1+1', hasil: null }]);
  assert.ok(csv.includes("'=1+1"));
  assert.ok(!csv.includes('Privat'));
});

test('Pengelola mengatur SKM dan mengecualikan respons tanpa mengubah nilai asli',async t=>{
 const {call,sql,verify,env,login}=await sekolah(t);
 env.TURNSTILE_SITEKEY='uji';
 const pin=await login('layanan');
 const base={scope:'layanan',pin};
 const b={...base,action:'skm_atur',dibuka:true,versi:0,konfirmasi:true,permintaan:crypto.randomUUID()};
 assert.equal((await call('skm_info')).aktif,false);
 assert.equal((await call(b)).konfigurasi.aktif,true);
 assert.equal((await call(b)).ok,true);
 assert.equal((await call({...b,permintaan:crypto.randomUUID()})).ok,false);
 verify('layanan','skm_kirim');
 const id=crypto.randomUUID(),nilai=Array(9).fill(1);
 const kirim={action:'skm_kirim',id,perangkat:crypto.randomUUID(),layanan:0,nilai,turnstile:'uji',saran:'Privat'};
 assert.equal((await call(kirim)).ok,true);
 sql.exec("UPDATE respons_skm SET periode='2025-S1'");
 const periode='2025-S1',q={...base,periode};
 const response=await call({...q,action:'skm_respons'});
 assert.equal(response.rows[0].id,id);
 assert.equal(response.rows[0].perangkat,undefined);
 const x={...q,action:'skm_kecualikan',id,alasan:'Respons uji bukan pengguna layanan',konfirmasi:true,permintaan:crypto.randomUUID()};
 assert.equal((await call({...x,alasan:''})).ok,false);
 assert.equal((await call(x)).ok,true);
 assert.equal((await call(x)).ok,true);
 assert.equal(JSON.parse(sql.prepare('SELECT nilai FROM respons_skm WHERE id=?').get(id).nilai)[0],1);
 const r=await call({...q,action:'skm_rekap'});
 assert.equal(r.hasil,null);assert.equal(r.dikecualikan,1);
 assert.equal(JSON.stringify(await call('skm_info')).includes('Privat'),false);
 const tutup={...b,dibuka:false,versi:1,permintaan:crypto.randomUUID()};
 assert.equal((await call(tutup)).konfigurasi.aktif,false);
 verify('layanan','skm_kirim');assert.equal((await call({...kirim,id:crypto.randomUUID()})).ok,false);
 sql.exec('UPDATE akun_pegawai SET layanan=2');
 assert.equal((await call({...q,action:'skm_respons'})).ok,false);
 assert.equal((await call({...b,versi:2,permintaan:crypto.randomUUID()})).ok,false);
});

test('katalog sepuluh layanan, pengesahan terpisah, SKM baru dan arsip lama tidak menerima kiriman',async t=>{
 const {call,sql,verify,env,login}=await sekolah(t);
 const daftar=await call('standar_info');assert.equal(daftar.katalog.length,10);assert.equal(daftar.katalog.filter(x=>x.disahkan).length,5);
 const pin=await login('layanan');const data={...daftar.katalog[5],waktu:'Uji waktu'};
 const b={action:'standar_simpan',scope:'layanan',pin,objek:'5',versi:0,permintaan:crypto.randomUUID(),konfirmasi:true,data};
 assert.equal((await call(b)).ok,true);assert.equal((await call(b)).ok,true);assert.equal((await call('standar_info')).katalog[5].waktu,'Uji waktu');
 assert.equal((await call({...b,permintaan:crypto.randomUUID(),data:{...data,disahkan:true}})).ok,false);
 sql.exec("UPDATE akun_pegawai SET layanan=2 WHERE id='p'");assert.equal((await call({...b,permintaan:crypto.randomUUID(),versi:1})).ok,false);
 Object.assign(env,{SKM_AKTIF:'1',TURNSTILE_SITEKEY:'uji'});verify('layanan','skm_kirim');const respons=await call({action:'skm_kirim',id:crypto.randomUUID(),perangkat:crypto.randomUUID(),layanan:9,nilai:Array(9).fill(4),turnstile:'uji'});assert.equal(respons.ok,true,respons.error);
 verify('sdn05','layanan_simpan');assert.equal((await call({action:'simpan',tabel:'survei',permintaan:crypto.randomUUID(),data:{jenis_kelamin:'Laki-laki',pendidikan:'S1',pekerjaan:'Guru',jenis_layanan:'Administrasi / Surat Keterangan',...Object.fromEntries(Array.from({length:9},(_,i)=>['u'+(i+1),'4']))},turnstile:'uji'})).ok,false);
 assert.equal(sql.prepare('SELECT count(*) n FROM survei').get().n,0);
});
