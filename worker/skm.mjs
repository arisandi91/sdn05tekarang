import { ikm, periodeWIB, standar, validNilai } from '../layanan/skm.mjs';
import { audit, penjagaMutasi } from './kendali.mjs';
import {bacaKatalog} from './katalog.mjs';
const gagal = (error) => ({ ok: false, error });
const uuid = (v) => typeof v === 'string' && /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/.test(v);
const siap=e=>!!e.TURNSTILE_SITEKEY&&!!e.TURNSTILE_SECRET;
async function konfigurasi(e){
 const r=await e.DB.prepare("SELECT versi,isi FROM versi_data WHERE scope='skm_config' AND objek='sekolah' ORDER BY versi DESC LIMIT 1").first();
 const dibuka=r?JSON.parse(r.isi).dibuka===true:e.SKM_AKTIF==='1';
 return {versi:r?.versi||0,dibuka,aktif:dibuka&&siap(e),siap:siap(e)};
}
const ambang = (e) => Math.max(10, Number.isSafeInteger(Number(e.SKM_MINIMUM)) ? Number(e.SKM_MINIMUM) : 10);
export async function info(e) {
  const dibuka = (await konfigurasi(e)).aktif;
  const { results } = await e.DB.prepare(
    "SELECT objek,versi,ms,isi FROM versi_data WHERE scope='skm' ORDER BY objek DESC LIMIT 12",
  ).all();
  return {
    ok: true,
    aktif: dibuka,
    katalog:(await bacaKatalog(e.DB)).katalog,
    ...(dibuka ? { sitekey: e.TURNSTILE_SITEKEY } : {}),
    data: results
      .map((x) => {
        const { jumlah, indeks, mutu, rata } = JSON.parse(x.isi);
        return { periode: x.objek, ms: x.ms, versi: x.versi, jumlah, indeks, mutu, rata };
      })
      .filter((x) => x.jumlah >= ambang(e)),
  };
}
export async function kirim(e, b, sha) {
  const { layanan, nilai, id, perangkat, saran = '' } = b;
  const config=await konfigurasi(e);
  if (!config.aktif) return gagal('Survei belum dibuka.');
  if (
    !Number.isInteger(layanan) ||
    layanan < 0 ||
    layanan >= standar.length ||
    !validNilai(nilai) ||
    !uuid(id) ||
    !uuid(perangkat) ||
    typeof saran !== 'string' ||
    saran.length > 1000 ||
    typeof b.turnstile !== 'string' ||
    !b.turnstile
  )
    return gagal('Periksa layanan, sembilan jawaban, dan verifikasi.');
  const cek = await (
    await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      body: new URLSearchParams({ secret: e.TURNSTILE_SECRET, response: b.turnstile }),
    })
  ).json();
  if (!cek.success || cek.hostname !== 'layanan.sdn05tekarang.sch.id' || cek.action !== 'skm_kirim')
    return gagal('Verifikasi gagal.');
  const now = Date.now(),
    periode = periodeWIB(now),
    device = await sha('skm/' + perangkat),
    data = JSON.stringify(nilai);
  const x = await e.DB.prepare(
    'INSERT OR IGNORE INTO respons_skm SELECT ?,?,?,?,?,?,? WHERE NOT EXISTS(SELECT 1 FROM respons_skm WHERE perangkat=? AND ms>? AND layanan=?) AND (SELECT COALESCE(MAX(versi),0) FROM versi_data WHERE scope=\'skm_config\' AND objek=\'sekolah\')=?',
  )
    .bind(id, now, periode, layanan, data, saran.trim(), device, device, now - 600000, layanan,config.versi)
    .run();
  if (
    x.meta.changes ||
    (await e.DB.prepare(
      'SELECT 1 FROM respons_skm WHERE id=? AND perangkat=? AND layanan=? AND nilai=? AND saran=?',
    )
      .bind(id, device, layanan, data, saran.trim())
      .first())
  )
    return { ok: true };
  return gagal('Respons baru saja diterima. Tunggu sebelum mengisi layanan yang sama.');
}
export async function rekap(e, actor, b, digest) {
  const { periode } = b;
  if(!actor?.layanan||b.scope!=='layanan')return gagal('Periksa hak akses.');
  const db=e.DB;
  if(b.action==='skm_atur'){
    if(actor.layanan!==1||typeof b.dibuka!=='boolean'||b.konfirmasi!==true||!Number.isSafeInteger(b.versi)||b.versi<0||!uuid(b.permintaan)||b.dibuka&&!siap(e))return gagal('Periksa izin, verifikasi dan konfirmasi pengaturan.');
    const izin=penjagaMutasi(actor,'layanan',digest),isi=JSON.stringify({dibuka:b.dibuka});
    const [x]=await db.batch([db.prepare("INSERT OR IGNORE INTO versi_data SELECT 'skm_config','sekolah',?,?,?,?,? WHERE (SELECT COALESCE(MAX(versi),0) FROM versi_data WHERE scope='skm_config' AND objek='sekolah')=? AND "+izin.sql).bind(b.versi+1,Date.now(),actor.id,isi,b.permintaan,b.versi,...izin.args),audit(db,actor,'layanan','atur_skm','sekolah','berhasil',true)]);
    if(x.meta.changes||await db.prepare("SELECT 1 FROM versi_data WHERE scope='skm_config' AND objek='sekolah' AND versi=? AND aktor=? AND isi=? AND permintaan=? AND "+izin.sql).bind(b.versi+1,actor.id,isi,b.permintaan,...izin.args).first())return {ok:true,konfigurasi:await konfigurasi(e)};
    return gagal('Pengaturan berubah. Muat ulang.');
  }
  if (
    !actor?.layanan ||
    b.scope !== 'layanan' ||
    typeof periode !== 'string' ||
    !/^20\d\d(-S[12])?$/.test(periode)
  )
    return gagal('Periksa hak akses dan periode.');
  const a=periode.length===4?periode+'-S1':periode, z=periode.length===4?periode+'-S2':periode;
  if(b.action==='skm_respons'){
    if(actor.layanan!==1)return gagal('Izin Pengelola diperlukan.');
    const offset=Number.isSafeInteger(b.offset)&&b.offset>=0?b.offset:0;
    const {results}=await db.prepare("SELECT r.id,r.ms,r.periode,r.layanan,r.nilai,r.saran,x.alasan FROM respons_skm r LEFT JOIN skm_pengecualian x ON x.id=r.id WHERE r.periode IN (?,?) ORDER BY r.ms DESC,r.id LIMIT 21 OFFSET ?").bind(a,z,offset).all();
    return {ok:true,rows:results.slice(0,20).map(r=>({...r,nilai:JSON.parse(r.nilai)})),berikut:results.length>20};
  }
  if(b.action==='skm_kecualikan'){
    if(actor.layanan!==1||b.konfirmasi!==true||!uuid(b.permintaan)||typeof b.id!=='string'||b.id.length>100||typeof b.alasan!=='string'||b.alasan.trim().length<10||b.alasan.length>500)return gagal('Alasan dan konfirmasi diperlukan.');
    const izin=penjagaMutasi(actor,'layanan',digest),alasan=b.alasan.trim();
    const [x]=await db.batch([db.prepare("INSERT OR IGNORE INTO skm_pengecualian SELECT r.id,r.periode,?,?,?,? FROM respons_skm r WHERE r.id=? AND r.periode IN (?,?) AND NOT EXISTS(SELECT 1 FROM versi_data v WHERE v.scope='skm' AND v.objek=r.periode) AND "+izin.sql).bind(alasan,actor.id,Date.now(),b.permintaan,b.id,a,z,...izin.args),audit(db,actor,'layanan','kecualikan_skm',b.id,'berhasil',true)]);
    if(x.meta.changes||await db.prepare("SELECT 1 FROM skm_pengecualian WHERE id=? AND periode IN (?,?) AND aktor=? AND alasan=? AND permintaan=? AND "+izin.sql).bind(b.id,a,z,actor.id,alasan,b.permintaan,...izin.args).first())return {ok:true};
    return gagal('Respons sudah dikecualikan, periode sudah terbit, atau izin berubah.');
  }
  if (b.action === 'skm_tindak') {
    const { versi, catatan, permintaan } = b;
    if (
      actor.layanan !== 1 ||
      !Number.isSafeInteger(versi) ||
      versi < 0 ||
      typeof catatan !== 'string' ||
      !catatan.trim() ||
      catatan.length > 1500 ||
      !uuid(permintaan)
    )
      return gagal('Periksa izin, catatan, dan versi.');
    const izin=penjagaMutasi(actor,'layanan',digest);
    const [x] = await db.batch([
      db
        .prepare(
          "INSERT OR IGNORE INTO versi_data SELECT 'skm_tindak',?,?,?,?,?,? WHERE (SELECT COALESCE(MAX(versi),0) FROM versi_data WHERE scope='skm_tindak' AND objek=?)=? AND "+izin.sql,
        )
        .bind(periode, versi + 1, Date.now(), actor.id, catatan.trim(), permintaan, periode, versi,...izin.args),
      audit(db, actor, 'layanan', 'skm_tindak', periode, 'berhasil', true),
    ]);
    if (
      !x.meta.changes &&
      !(await db
        .prepare(
          "SELECT 1 FROM versi_data WHERE scope='skm_tindak' AND objek=? AND versi=? AND aktor=? AND permintaan=? AND isi=? AND "+izin.sql,
        )
        .bind(periode, versi + 1, actor.id, permintaan, catatan.trim(),...izin.args)
        .first())
    )
      return gagal('Catatan berubah. Muat ulang.');
    return { ok: true, versi: versi + 1 };
  }
  const { results } = await db
    .prepare('SELECT r.nilai,r.layanan,x.id AS pengecualian FROM respons_skm r LEFT JOIN skm_pengecualian x ON x.id=r.id WHERE r.periode IN (?,?) LIMIT 10001')
    .bind(a,z)
    .all();
  if (results.length > 10000) return gagal('Periode melebihi kapasitas laporan.');
  const rows=results.filter(x=>!x.pengecualian).map(x=>({...x,nilai:JSON.parse(x.nilai)}));
  const dikecualikan=results.length-rows.length;
  const hasil = ikm(rows);
  const layak =
    periode.length === 7 &&
    periode < periodeWIB(Date.now()) &&
    !!hasil &&
    hasil.jumlah >= ambang(e);
  if (b.action === 'skm_rekap')
    return {
      ok: true,
      hasil,
      layak,dikecualikan,konfigurasi:await konfigurasi(e),
      tindak:
        (await db
          .prepare(
            "SELECT versi,isi FROM versi_data WHERE scope='skm_tindak' AND objek=? ORDER BY versi DESC LIMIT 1",
          )
          .bind(periode)
          .first()) || null,
      layanan: standar.map((s, i) => ({ nama: s[0], hasil: ikm(rows.filter((r) => r.layanan === i)) })),
    };
  if (b.action!=='skm_terbit'||!layak || actor.layanan !== 1)
    return gagal('Publikasi membutuhkan izin Pengelola dan semester selesai dengan cukup respons.');
  const { jumlah, indeks, mutu, rata } = hasil;
  const izin=penjagaMutasi(actor,'layanan',digest);
  const [r] = await db.batch([
    db
      .prepare("INSERT OR IGNORE INTO versi_data SELECT 'skm',?,1,?,?,?,? WHERE (SELECT count(*) FROM respons_skm WHERE periode=?)=? AND (SELECT count(*) FROM skm_pengecualian WHERE periode=?)=? AND "+izin.sql)
      .bind(periode, Date.now(), actor.id, JSON.stringify({ jumlah, indeks, mutu, rata }), periode,periode,results.length,periode,dikecualikan,...izin.args),
    audit(db, actor, 'layanan', 'terbit_skm', periode, 'berhasil', true),
  ]);
  if(!r.meta.changes&&!(await db.prepare("SELECT 1 FROM versi_data WHERE scope='skm' AND objek=? AND "+izin.sql).bind(periode,...izin.args).first()))return gagal('Izin berubah. Masuk kembali.');
  return { ok: true, baru: !!r.meta.changes };
}
