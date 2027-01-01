import {admin,audit} from './kendali.mjs';
import {validasiKop} from '../belutmetik/kop.mjs';
export async function bacaKop(db){
 const row=await db.prepare("SELECT versi,isi FROM versi_data WHERE scope='kop' AND objek='sekolah' ORDER BY versi DESC LIMIT 1").first();
 return row?{ok:true,versi:row.versi,data:validasiKop(JSON.parse(row.isi))}:{ok:true,versi:0,data:null};
}
export async function simpanKop(db,b,digest){
 if(!Number.isSafeInteger(b.versi)||b.versi<0||b.versi>=Number.MAX_SAFE_INTEGER||!/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/.test(b.permintaan||'')||b.konfirmasi!==true)return {ok:false,error:'Periksa versi dan konfirmasi.'};
 let data;try{data=validasiKop(b.data);}catch(e){return {ok:false,error:e.message};}
 const isi=JSON.stringify(data),now=Date.now();
 const [x]=await db.batch([
 db.prepare("INSERT OR IGNORE INTO versi_data SELECT 'kop','sekolah',?,?,'super',?,? WHERE (SELECT COALESCE(MAX(versi),0) FROM versi_data WHERE scope='kop' AND objek='sekolah')=? AND EXISTS(SELECT 1 FROM admin_sessions WHERE token=? AND expires>?)").bind(b.versi+1,now,isi,b.permintaan,b.versi,digest,now),
 audit(db,admin,'admin','kop_terbit','sekolah','berhasil',true)]);
 if(x.meta.changes)return {ok:true,versi:b.versi+1,data};
 const retry=await db.prepare("SELECT 1 FROM versi_data WHERE scope='kop' AND objek='sekolah' AND versi=? AND permintaan=? AND isi=? AND EXISTS(SELECT 1 FROM admin_sessions WHERE token=? AND expires>?)").bind(b.versi+1,b.permintaan,isi,digest,now).first();
 return retry?{ok:true,versi:b.versi+1,data}:{ok:false,kode:'KONFLIK_VERSI',error:'Kop atau sesi berubah. Muat ulang.'};
}
