import {defaultKatalog,defaultMaklumat,validDokumen} from '../layanan/katalog.mjs';
import {audit,penjagaMutasi} from './kendali.mjs';
const gagal=error=>({ok:false,error});
export async function bacaKatalog(db,privat=false){
 const katalog=defaultKatalog(),maklumat=defaultMaklumat();
 const {results}=await db.prepare("SELECT v.objek,v.versi,v.isi FROM versi_data v WHERE v.scope='standar_layanan' AND v.versi=(SELECT MAX(x.versi) FROM versi_data x WHERE x.scope=v.scope AND x.objek=v.objek)").all();
 for(const row of results){
  const data=JSON.parse(row.isi);
  if(row.objek==='maklumat')Object.assign(maklumat,data,{versi:row.versi});
  else if(/^\d$/.test(row.objek)&&katalog[Number(row.objek)])Object.assign(katalog[Number(row.objek)],data,{versi:row.versi});
 }
 return {ok:true,katalog,maklumat:privat||maklumat.disahkan?maklumat:defaultMaklumat()};
}
export async function kelolaKatalog(db,actor,b,digest){
 if(!actor?.layanan||b.scope!=='layanan')return gagal('Akses ditolak.');
 if(b.action==='standar_baca')return bacaKatalog(db,true);
 if(b.action!=='standar_simpan'||actor.layanan!==1||b.konfirmasi!==true||!Number.isSafeInteger(b.versi)||b.versi<0||!(/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/.test(b.permintaan||'')))return gagal('Izin atau konfirmasi tidak valid.');
 const objek=String(b.objek),maklumat=objek==='maklumat';
 if(!maklumat&&!/^[0-9]$/.test(objek))return gagal('Jenis layanan tidak valid.');
 let data;try{data=validDokumen(b.data,maklumat);}catch(e){return gagal(e.message);}
 const isi=JSON.stringify(data),izin=penjagaMutasi(actor,'layanan',digest);
 const [r]=await db.batch([db.prepare("INSERT OR IGNORE INTO versi_data SELECT 'standar_layanan',?,?,?,?,?,? WHERE (SELECT COALESCE(MAX(versi),0) FROM versi_data WHERE scope='standar_layanan' AND objek=?)=? AND "+izin.sql).bind(objek,b.versi+1,Date.now(),actor.id,isi,b.permintaan,objek,b.versi,...izin.args),audit(db,actor,'layanan','simpan_standar',objek,'berhasil',true)]);
 if(r.meta.changes||await db.prepare("SELECT 1 FROM versi_data WHERE scope='standar_layanan' AND objek=? AND versi=? AND aktor=? AND isi=? AND permintaan=? AND "+izin.sql).bind(objek,b.versi+1,actor.id,isi,b.permintaan,...izin.args).first())return {ok:true,versi:b.versi+1};
 return gagal('Dokumen atau izin berubah. Muat ulang.');
}
