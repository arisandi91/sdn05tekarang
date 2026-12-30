import test from 'node:test';
import assert from 'node:assert/strict';
import {sekolah} from './d1.mjs';
test('BOS: koreksi salah unggah menjaga periode, penerimaan, publikasi, versi dan izin',async t=>{
 const {login,call,sql}=await sekolah(t),pin=await login('bos');
 const ident={tahun:2026,npsn:'30100630',namaSekolah:'SDN 05 Tekarang',sumber:'BOS Reguler'};
 const angka={total:1000,tahap1:400,tahap2:600};
 const rkas={...ident,halamanLengkap:true,tabelValid:true,totalPenerimaan:1000,totalBelanja:angka,baris:[
   ...['01','01.01','01.01.01'].map(kode=>({kode,jenis:'kelompok',...angka})),
   {kode:'01.01.01',jenis:'rincian',rekening:'5.1.1',...angka}
 ]};
 const base={scope:'bos',action:'laporan_simpan',pin,tahun:2026,sumber:ident.sumber};
 const simpan=(versi,data,terbit=false,permintaan=crypto.randomUUID())=>call({...base,versi,data,terbit,permintaan});
 const baca=()=>call({...base,action:'laporan_baca'});
 const m=(bulan,n)=>({...ident,bulan,anggaran:1000,konfirmasiSumber:true,halamanLengkap:true,tabelValid:true,totalTercetak:n||null,baris:n?[{tanggal:'01-'+String(bulan).padStart(2,'0')+'-2026',noBku:'UJI',uraian:'Sintetis',realisasi:n,jumlah:n,sisa:1000-n}]:[]});
 const penerimaan=[{tanggal:'2026-01-01',nominal:200,tahap:1}];
 const a=await simpan(0,{hanyaPenerimaan:true,penerimaan});assert.equal(a.ok,true,a.error);
 const plan={rkas,bulanan:[],revisi:{jenis:'Perubahan',tanggal:'2026-06-01'}};
 assert.equal((await simpan(1,plan,true)).ok,true);
 assert.equal((await simpan(2,{bulanan:[m(1,100),m(2,0)]},true)).ok,true);
 assert.equal((await simpan(3,{koreksi:{aksi:'hapus_rkas'}})).ok,false);
 assert.equal((await simpan(3,{bulanan:[m(1,50)],gantiBulan:2})).ok,false);
 assert.equal((await simpan(3,{bulanan:[m(2,50)],gantiBulan:2})).ringkasan.realisasi,150);
 assert.equal((await simpan(4,{...plan,revisi:{jenis:'Awal',tanggal:'2026-01-01'}})).ok,false);
 const ganti=await simpan(4,{...plan,revisi:{jenis:'Awal',tanggal:'2026-01-01'},gantiRkas:true});assert.equal(ganti.ok,true,ganti.error);assert.equal(ganti.ringkasan.realisasi,150);
 const k={koreksi:{aksi:'hapus_bulan',bulan:2}},id=crypto.randomUUID();
 const h=await simpan(5,k,false,id);assert.equal(h.ok,true,h.error);assert.equal(h.ringkasan.realisasi,100);assert.equal(h.ringkasan.bulan[1].realisasi,null);
 assert.deepEqual(await simpan(5,k,false,id),h);
 assert.equal((await simpan(5,k)).ok,false);
 assert.equal((await call('transparansi')).data[0].bulan[1].realisasi,0);
 assert.equal((await simpan(6,k)).ok,false);
 assert.equal((await simpan(6,{koreksi:{aksi:'hapus_bulan',bulan:1},hanyaPenerimaan:true,penerimaan:[]})).ok,false);
 const h2=await simpan(6,{koreksi:{aksi:'hapus_bulan',bulan:1}},true);
 assert.equal(h2.ok,true,h2.error);assert.equal(h2.ringkasan.realisasi,null);assert.equal(h2.ringkasan.sisa,null);assert.equal(h2.ringkasan.penerimaan.total,200);
 assert.equal((await call('transparansi')).data[0].realisasi,null);
 assert.equal((await simpan(7,{koreksi:{aksi:'hapus_rkas'}},true)).ok,false);
 const clear=await simpan(7,{koreksi:{aksi:'hapus_rkas'}});assert.equal(clear.ok,true,clear.error);assert.equal(clear.ringkasan.pagu,undefined);assert.equal(clear.ringkasan.penerimaan.total,200);
 assert.equal(sql.prepare("SELECT count(*) n FROM versi_data WHERE scope='bos'").get().n,8);
 assert.equal(sql.prepare("SELECT count(*) n FROM audit_log WHERE aksi='koreksi_hapus_bulan'").get().n,2);
 assert.equal((await baca()).versi,8);
 sql.exec("update akun_pegawai set bos=2");
 assert.equal((await simpan(8,plan)).ok,false);
 assert.equal((await simpan(8,{koreksi:{aksi:'hapus_rkas'}})).ok,false);
});
