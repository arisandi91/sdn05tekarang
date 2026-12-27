import test from 'node:test';
import assert from 'node:assert/strict';
import {sekolah} from './d1.mjs';

test('Layanan lama dan baru menggunakan versi sama; kolom privat dan jawaban survei tidak dapat dimutasi',async t=>{
 const {call,login,sql,env,verify}=await sekolah(t);
 env.ADMIN_KEY=crypto.randomUUID();verify('sdn05','admin_login');
 const {token:password}=await call({action:'admin_login',password:env.ADMIN_KEY,turnstile:'uji'});assert.ok(password);
 const pin=await login('layanan');
 for(const tabel of ['pengaduan','buku_tamu','btk','btkp']){
   sql.prepare('INSERT INTO '+tabel+'(id,nama) VALUES(?,?)').run('uji','Nama tetap');
   const {data:[old]}=await call({action:'admin_list',password,tabel});
   const b={action:'operasi_baca',scope:'layanan',pin,tabel};
   const {rows:[row]}=await call(b);assert.equal(old.versi,row.versi);
   const update=tabel==='pengaduan'?{status:'Diproses',tanggapan:'Awal'}:{keterangan:'Awal'};
   const request={action:'admin_update',password,tabel,id:'uji',versi:old.versi,update};
   assert.equal((await call({...request,update:{...update,nama:'Tidak boleh'}})).ok,false);
   assert.equal((await call({...request,versi:undefined})).kode,'KONFLIK_VERSI');
   assert.equal((await call(request)).ok,true);
   assert.equal((await call(request)).kode,'KONFLIK_VERSI');
   assert.equal((await call({...b,action:'operasi_simpan',versi:row.versi,data:{id:'uji',...update}})).kode,'KONFLIK_VERSI');
   assert.equal(sql.prepare('SELECT nama FROM '+tabel).get().nama,'Nama tetap');
   assert.equal(sql.prepare('SELECT count(*) n FROM audit_log WHERE aksi=?').get('ubah_'+tabel).n,1);
 }
 assert.equal((await call({action:'admin_update',password,tabel:'survei',id:'x',update:{u1:4}})).ok,false);
 const {data:[row]}=await call({action:'admin_list',password,tabel:'buku_tamu'});
 const batch=env.DB.batch.bind(env.DB);
 env.DB.batch=async stmts=>{env.DB.batch=batch;sql.exec('DELETE FROM admin_sessions');return batch(stmts)};
 assert.equal((await call({action:'admin_update',password,tabel:'buku_tamu',id:row.id,versi:row.versi,update:{keterangan:'Tidak boleh'}})).kode,'KONFLIK_VERSI');
 assert.equal(sql.prepare('SELECT keterangan FROM buku_tamu').get().keterangan,'Awal');
});
