import test from 'node:test';
import assert from 'node:assert/strict';
import {sekolah} from './d1.mjs';
test('izin dicabut tepat sebelum transaksi BMD, Surat, BOS, Mutu dan SKM',async t=>{
 const {call,login,sql,env}=await sekolah(t);
 const pin={};
 for(const s of ['bmd','esurat','bos','mutu','layanan'])pin[s]=await login(s);
 const revoke=scope=>{
   const batch=env.DB.batch.bind(env.DB);
   env.DB.batch=async stmts=>{env.DB.batch=batch;sql.prepare('DELETE FROM akun_sesi WHERE scope=?').run(scope);return batch(stmts)};
 };
 const cases=[
  ['bmd',{aksi:'simpan',pin:pin.bmd,rev:0,barang:[{nama:'Meja uji'}]},'bmd_barang'],
  ['esurat',{action:'es_masuk',pin:pin.esurat,permintaan:crypto.randomUUID(),perihal:'Uji'},'agenda_surat_masuk'],
  ['bos',{action:'laporan_simpan',scope:'bos',pin:pin.bos,tahun:2026,sumber:'BOS Reguler',versi:0,permintaan:crypto.randomUUID(),terbit:false,data:{hanyaPenerimaan:true,penerimaan:[{tanggal:'2026-01-31',tahap:1,nominal:100}]}},'versi_data'],
  ['mutu',{action:'laporan_simpan',scope:'mutu',pin:pin.mutu,tahun:2026,versi:0,permintaan:crypto.randomUUID(),terbit:true,data:{konfirmasi:true,baris:[['SDN 05 Tekarang 2026'],[],[],[],[],[],['Kode','Indikator','Capaian','Skor','','Perubahan','Skor'],['A.1','','','80%']]}},'versi_data'],
  ['layanan',{action:'skm_tindak',scope:'layanan',pin:pin.layanan,periode:'2025-S1',versi:0,permintaan:crypto.randomUUID(),catatan:'Uji'},'versi_data']
 ];
 for(const [scope,b,table] of cases){
   const n=sql.prepare('SELECT count(*) n FROM '+table).get().n;
   const audit=sql.prepare('SELECT count(*) n FROM audit_log').get().n;
   revoke(scope);
   const r=await call(b);
   assert.ok(r.ok===false||r.error,scope+': '+JSON.stringify(r));
   assert.equal(sql.prepare('SELECT count(*) n FROM '+table).get().n,n,scope);
   assert.equal(sql.prepare('SELECT count(*) n FROM audit_log').get().n,audit,scope);
 }
});
