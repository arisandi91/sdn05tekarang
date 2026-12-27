import test from 'node:test';
import assert from 'node:assert/strict';
import {sekolah} from './d1.mjs';
test('respons Google hilang: nomor tertahan, tampak pada agenda dan tidak dapat dihapus melalui mutasi biasa',async t=>{
 const {call,login,sql,env}=await sekolah(t);
 const pin=await login('esurat');
 sql.exec("UPDATE personel_meta SET kelompok='pimpinan' WHERE id='p'; INSERT INTO pengaturan_sistem(id,Key,Value) VALUES('unit','KODE_UNIT_SURAT','SDN.05');");
 env.GAS_URL='https://gas.example.invalid';
 const mock=globalThis.fetch;
 globalThis.fetch=async (url,opts)=>{if(url===env.GAS_URL)throw Error('Respons hilang');return mock(url,opts)};
 try{
   const b={action:'es_surat',pin,templateDocId:'uji',tanggalSurat:'2026-12-27',namaJenisSurat:'Undangan',ringkasanPerihal:'Uji'};
   const r=await call(b);assert.equal(r.kode,'REKONSILIASI_SURAT',JSON.stringify(r));
   const data=await call({action:'es_muat',pin});assert.equal(data.agendaKeluar.length,1);
   const row=data.agendaKeluar[0];assert.equal(row.Link_PDF,'');
   assert.equal((await call({action:'es_hapus',pin,tabel:'es_keluar',id:row.id,versiData:row.versiData})).ok,false);
   assert.equal(sql.prepare('SELECT count(*) n FROM agenda_surat_keluar').get().n,1);
 }finally{globalThis.fetch=mock;}
});
test('impor Dapodik tidak dapat mereset pegawai lama',async t=>{
 const {call,sql,env,verify}=await sekolah(t);
 env.ADMIN_KEY=crypto.randomUUID();verify('sdn05','admin_login');
 const {token:password}=await call({action:'admin_login',password:env.ADMIN_KEY,turnstile:'uji'});
 assert.ok(password);
 sql.prepare('INSERT INTO master_pegawai(id,Nama_Lengkap,Status_Aktif) VALUES(?,?,?)').run('lama','Pegawai lama','YA');
 const data={people:[{nama:'Uji',kelompok:'guru',jabatan:'Guru'}],stats:{l:1,p:1,rombel:1}};
 const preview=await call({action:'admin_dapodik_preview',password,data});assert.ok(preview.sidikPreview);
 const b={action:'admin_dapodik_simpan',password,data,preview:preview.sidikPreview,permintaan:crypto.randomUUID()};
 assert.equal((await call({...b,reset:true})).ok,false);
 assert.equal((await call(b)).ok,true);
 assert.equal((await call(b)).ok,true);
 assert.equal(sql.prepare("SELECT count(*) n FROM master_pegawai WHERE id='lama'").get().n,1);
});

test('Impor Dapodik menolak perubahan setelah pratinjau, identitas ganda dan revokasi sebelum batch',async t=>{
 const {call,sql,env,verify}=await sekolah(t);
 env.ADMIN_KEY=crypto.randomUUID();verify('sdn05','admin_login');
 const {token:password}=await call({action:'admin_login',password:env.ADMIN_KEY,turnstile:'uji'});
 const data={people:[{nama:'Uji',kelompok:'guru',jabatan:'Guru'}],stats:{l:1,p:1,rombel:1}};
 const preview=async d=>(await call({action:'admin_dapodik_preview',password,data:d})).sidikPreview;
 const b={action:'admin_dapodik_simpan',password,data,preview:await preview(data),permintaan:crypto.randomUUID()};
 assert.ok(b.preview);
 sql.exec("UPDATE master_pegawai SET Jabatan='Perubahan sah' WHERE id='p'");
 assert.equal((await call(b)).ok,false);
 assert.equal(sql.prepare("SELECT Jabatan FROM master_pegawai WHERE id='p'").get().Jabatan,'Perubahan sah');
 assert.equal(await preview({...data,people:[{nama:'A',kelompok:'guru',nip:'1000000000'},{nama:'B',kelompok:'guru',nip:'1000000000'}]}),undefined);
 b.preview=await preview(data);
 const batch=env.DB.batch.bind(env.DB);
 env.DB.batch=async stmts=>{env.DB.batch=batch;sql.exec('DELETE FROM admin_sessions');return batch(stmts)};
 assert.equal((await call(b)).ok,false);
 assert.equal(sql.prepare("SELECT count(*) n FROM versi_data WHERE scope='dapodik_import'").get().n,0);
 assert.equal(sql.prepare("SELECT count(*) n FROM setelan WHERE k='dapodik_stat'").get().n,0);
});
