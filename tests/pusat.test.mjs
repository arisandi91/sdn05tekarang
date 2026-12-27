import test from 'node:test';
import assert from 'node:assert/strict';
import { sekolah } from './d1.mjs';
test('pusat eksklusif admin, sesi tanpa token, tindak lanjut berversi', async (t) => {
  const { call, login, verify, env } = await sekolah(t);
  const pegawai = await login('humas');
  assert.equal((await call({ action: 'admin_pusat', password: pegawai })).ok, false);
  env.ADMIN_KEY = crypto.randomUUID();
  verify('sdn05', 'admin_login');
  const { token: password } = await call({
    action: 'admin_login',
    password: env.ADMIN_KEY,
    turnstile: 'uji',
  });
  const baca = () => call({ action: 'admin_pusat', password });
  const x = await baca();
  assert.equal(x.ok, true, x.error);
  assert.equal(x.aplikasi.length, 6);
  assert.equal(x.aplikasi[0].sesi, 1);
  assert.equal(JSON.stringify(x).includes(pegawai), false);
  const b = {
    action: 'admin_evaluasi',
    password,
    scope: 'mutu',
    versi: 0,
    catatan: 'Periksa periode',
    selesai: false,
    permintaan: crypto.randomUUID(),
  };
  assert.equal((await call(b)).ok, true);
  assert.equal((await call(b)).ok, true);
  assert.equal((await call({ ...b, permintaan: crypto.randomUUID() })).ok, false);
  assert.equal((await baca()).aplikasi.at(-1).versi, 1);
});

test('Periode, pemantauan dan notifikasi berversi; tidak menulis setelah sesi dicabut',async t=>{
 const {call,sql,env,verify}=await sekolah(t);
 env.ADMIN_KEY=crypto.randomUUID();verify('sdn05','admin_login');
 const {token:password}=await call({action:'admin_login',password:env.ADMIN_KEY,turnstile:'uji'});assert.ok(password);
 const base={password};
 const b={...base,action:'admin_periode',tahunAjaran:'2026/2027',semester:2,tahunBOS:2027,tahunRapor:2026,versi:0,permintaan:crypto.randomUUID()};
 assert.equal((await call({...b,tahunAjaran:'2026/2028'})).ok,false);
 assert.equal((await call(b)).versi,1);
 assert.equal((await call(b)).versi,1);
 assert.equal((await call({...b,permintaan:crypto.randomUUID()})).kode,'KONFLIK_VERSI');
 sql.exec("INSERT INTO pengaduan(id,status,isi) VALUES('aduan-uji','Diterima','Privat'); INSERT INTO berita(id,status) VALUES('berita-uji','Draf');");
 const read=()=>call({...base,action:'admin_pusat'});
 const x=await read();
 assert.equal(x.periode.tahunBOS,2027);
 assert.equal(x.aplikasi[0].ringkasan.draf,1);
 assert.equal(x.aplikasi[1].ringkasan.aduanTerbuka,1);
 assert.equal(JSON.stringify(x).includes('Privat'),false);
 assert.equal(x.notifikasi[0].dibaca,false);
 const n={...base,action:'admin_notifikasi_baca',kunci:x.notifikasi[0].kunci,versi:0,permintaan:crypto.randomUUID()};
 assert.equal((await call(n)).ok,true);
 assert.equal((await call(n)).ok,true);
 assert.equal((await read()).notifikasi[0].dibaca,true);
 const batch=env.DB.batch.bind(env.DB);
 env.DB.batch=async stmts=>{env.DB.batch=batch;sql.exec('DELETE FROM admin_sessions');return batch(stmts)};
 assert.equal((await call({...b,versi:1,tahunBOS:2028,permintaan:crypto.randomUUID()})).ok,false);
 assert.equal(sql.prepare("SELECT count(*) n FROM versi_data WHERE scope='periode_admin'").get().n,1);
});
