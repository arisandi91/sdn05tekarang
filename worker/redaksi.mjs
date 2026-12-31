import { audit } from './kendali.mjs';
import { ikm, validNilai } from '../layanan/skm.mjs';
const daftar = {
  humas: ['berita', 'pengumuman', 'kalender', 'slider'],
  layanan: ['buku_tamu', 'btk', 'btkp', 'pengaduan', 'survei'],
};
const gagal = (error) => ({ ok: false, error });
const konflik = (error='Data berubah. Muat ulang terlebih dahulu.')=>({ok:false,kode:'KONFLIK_VERSI',error});
const tanggal = (s) =>
  /^\d{4}-\d\d-\d\d$/.test(s) &&
  Number.isFinite(Date.parse(s)) &&
  new Date(s).toISOString().slice(0, 10) === s;
export async function redaksi(db, actor, b, { K, sha, waktu, foto, cetakTandaTangan }) {
  const { scope, tabel: t, action } = b;
  if(actor?.layanan&&scope==='layanan'&&action==='operasi_baca'&&t==='ringkasan'){
    const data=await db.prepare('SELECT (SELECT count(*) FROM buku_tamu) buku_tamu,(SELECT count(*) FROM btk) btk,(SELECT count(*) FROM btkp) btkp,(SELECT count(*) FROM pengaduan) pengaduan,(SELECT count(*) FROM respons_skm) skm').first();
    return {ok:true,data};
  }
  if (actor && scope === 'humas' && action === 'operasi_baca' && t === 'ringkasan') {
    const data = await db
      .prepare(
        'SELECT (SELECT count(*) FROM berita) berita,(SELECT count(*) FROM pengumuman) pengumuman,(SELECT count(*) FROM kalender) kalender,(SELECT count(*) FROM slider) slider',
      )
      .first();
    return { ok: true, data };
  }
  if (actor && scope === 'humas' && action === 'operasi_baca' && t === 'dokumentasi') {
    const kini=new Date(Date.now()+7*3600000).toISOString().slice(0,10);
    const {results}=await db.prepare("SELECT judul,gambar,'Berita' asal,CASE WHEN lower(COALESCE(NULLIF(status,''),'Terbit'))='terbit' AND (tanggal NOT GLOB '????-??-??' OR tanggal<=? OR tanggal IS NULL) THEN 1 ELSE 0 END publik FROM berita WHERE gambar LIKE 'https://%' UNION ALL SELECT judul,gambar,'Slider' asal,CASE WHEN aktif=1 THEN 1 ELSE 0 END publik FROM slider WHERE gambar LIKE 'https://%' LIMIT 100").bind(kini).all();
    return {ok:true,data:actor.humas===1?results:results.filter(x=>x.publik===1)};
  }
  if (!actor || !Object.hasOwn(daftar, scope) || !daftar[scope].includes(t))
    return gagal('Akses tidak tersedia.');
  const edit = actor[scope] === 1;
  const digest = (r) => sha(JSON.stringify(r));
  if (action === 'operasi_baca') {
    if (t === 'survei') {
      if (!/^20\d\d$/.test(String(b.tahun)) || !Number.isInteger(b.tahun)) return gagal('Pilih tahun.');
      const { results } = await db
        .prepare('SELECT u1,u2,u3,u4,u5,u6,u7,u8,u9 FROM survei WHERE tahun=? LIMIT 5001')
        .bind(String(b.tahun))
        .all();
      if (results.length > 5000) return gagal('Periode terlalu besar.');
      const nilai = results.map((r) => Object.values(r).map(Number)).filter(validNilai);
      return {
        ok: true,
        n: results.length,
        ikm: ikm(nilai.map((nilai) => ({ nilai }))),
        dilewati: results.length - nilai.length,
        rows: [],
      };
    }
    const tamu = scope === 'layanan' && ['buku_tamu','btk','btkp'].includes(t);
    const cetak = b.cetak === true;
    if (cetak && (!tamu || !edit)) return gagal('Izin Pengelola diperlukan untuk mencetak.');
    const where = [], args = [];
    if (tamu) {
      const y = b.tahun ?? 0, m = b.bulan ?? 0, q = b.cari ?? '';
      if (!Number.isInteger(y) || (y !== 0 && (y < 1900 || y > 2100)) ||
          !Number.isInteger(m) || m < 0 || m > 12 || typeof q !== 'string' || q.length > 100)
        return gagal('Filter buku tamu tidak valid.');
      if (y) { where.push("CASE WHEN substr(created_at,3,1)='/' THEN substr(created_at,7,4) ELSE substr(created_at,1,4) END=?"); args.push(String(y)); }
      if (m) { where.push("CASE WHEN substr(created_at,3,1)='/' THEN substr(created_at,4,2) ELSE substr(created_at,6,2) END=?"); args.push(String(m).padStart(2,'0')); }
      if (q.trim()) {
        const cols=['nama','asal','jabatan',...(t==='buku_tamu'?['permasalahan','saran']:['maksud','temuan','tindak_lanjut']),'keterangan'];
        where.push("instr(lower("+cols.map(k=>"COALESCE("+k+",'')").join("||' '||")+"),lower(?))>0"); args.push(q.trim());
      }
    }
    const kondisi = where.length ? ' WHERE ' + where.join(' AND ') : '';
    const count = db.prepare('SELECT count(*) n FROM ' + t + kondisi).bind(...args);
    if (!edit && scope === 'layanan') return {ok:true,n:(await count.first()).n,rows:[]};
    const offset = Number.isSafeInteger(b.offset) && b.offset > 0 ? b.offset : 0;
    const limit = 20;
    const [jumlah, data] = await db.batch([count,db.prepare('SELECT * FROM '+t+kondisi+' ORDER BY '+(t==='slider'?'urutan,id':'urut DESC')+' LIMIT ? OFFSET ?').bind(...args,limit,offset)]);
    const n = jumlah.results[0].n, results = data.results;
    if (cetak) {
      if (n > 500) return gagal('Pilih periode atau pencarian dengan maksimal 500 entri untuk dicetak.');
      const tanda = await cetakTandaTangan(results);
      const rows = results.map((r,i)=>Object.fromEntries([
        ...['id','created_at','nama','asal','jabatan','maksud','permasalahan','temuan','saran','tindak_lanjut','keterangan'].map(k=>[k,r[k]??'']),
        ['adaTandaTangan',!!r.tanda_tangan],['tandaTangan',tanda[i]||'']
      ]));
      return {ok:true,cetak:true,n,rows};
    }
    const rows = await Promise.all(
      results.map(async (r) => {
        if (!edit) return { judul: r.judul, status: r.status, tanggal: r.tanggal || r.tanggal_mulai };
        const versi = await digest(r);
        const adaTandaTangan=scope==='layanan'&&!!r.tanda_tangan;
        delete r.tanda_tangan;
        return { ...r, versi, ...(adaTandaTangan?{adaTandaTangan}:{}) };
      }),
    );
    return { ok: true, n, rows };
  }
  if (!edit || t === 'survei') return gagal('Izin Pengelola diperlukan.');
  // Otorisasi ulang dalam pernyataan mutasi yang sama, bukan hanya sebelum batch.
  const token = await sha('pegawai:' + scope + ':' + b.pin);
  const guard = actor.superAdmin
    ? "EXISTS(SELECT 1 FROM super_sesi WHERE token=? AND scope=? AND expires>?)"
    : "EXISTS(SELECT 1 FROM akun_sesi s JOIN akun_pegawai a ON a.id=s.id AND a.versi=s.versi JOIN master_pegawai p ON p.id=a.id JOIN personel_meta m ON m.id=a.id WHERE s.token=? AND s.scope=? AND s.expires>? AND a.id=? AND a." + scope + "=1 AND UPPER(COALESCE(p.Status_Aktif,'YA'))='YA' AND m.kelompok IN ('pimpinan','guru','tendik'))";
  const args = () => actor.superAdmin ? [token, scope, Date.now()] : [token, scope, Date.now(), actor.id];
  const d = b.data;
  if (!d || typeof d.id !== 'string' || !/^[-a-zA-Z0-9_]{1,100}$/.test(d.id))
    return gagal('Identitas tidak valid.');
  const old = await db
    .prepare('SELECT * FROM ' + t + ' WHERE id=?')
    .bind(d.id)
    .first();
  if ((old ? await digest(old) : '') !== b.versi) return konflik();
  if (action === 'operasi_hapus') {
    if (scope !== 'humas' || b.konfirmasi !== true || !old)
      return gagal('Konfirmasi dan data terkini diperlukan.');
    const [result] = await db.batch([
      db
        .prepare(
          'DELETE FROM ' +
            t +
            ' WHERE ' +
            Object.keys(old)
              .map((k) => k + ' IS ?')
              .join(' AND ') + ' AND ' + guard,
        )
        .bind(...Object.values(old), ...args()),
      db
        .prepare("INSERT INTO versi_data SELECT 'arsip_humas',?,1,?,?,?,? WHERE changes()=1")
        .bind(t + '/' + crypto.randomUUID(), Date.now(), actor.id, JSON.stringify(old), crypto.randomUUID()),
      audit(db, actor, scope, 'hapus_' + t, d.id, 'berhasil', true),
    ]);
    return result.meta.changes ? { ok: true } : konflik();
  }
  const txt = (k, max = 10000) => (typeof d[k] === 'string' ? d[k].trim().slice(0, max) : '');
  let fields = {};
  if (scope === 'layanan') {
    if (!old) return gagal('Pilih entri.');
    if (t === 'pengaduan') {
      if (!['Diterima', 'Diproses', 'Selesai'].includes(d.status) || !txt('tanggapan'))
        return gagal('Periksa status dan tanggapan.');
      fields = { status: d.status, tanggapan: txt('tanggapan'), updated_at: waktu() };
    } else fields = { keterangan: txt('keterangan') };
  } else {
    const judul = txt('judul', 180);
    if (!judul) return gagal('Judul wajib diisi.');
    if (t === 'slider') {
      const urutan = Number(d.urutan);
      if (!Number.isInteger(urutan) || urutan < 1 || urutan > 99 || (!old && !d.foto))
        return gagal('Periksa urutan dan foto.');
      fields = {
        judul,
        urutan,
        aktif: d.aktif === true ? 1 : 0,
        gambar: d.foto ? await foto(d.foto, t) : old.gambar,
      };
    } else {
      fields = Object.fromEntries(K[t].split(' ').map((k) => [k, txt(k)]));
      fields.judul = judul;
      if (t === 'kalender') {
        fields.tanggal_selesai ||= fields.tanggal_mulai;
        if (
          !tanggal(fields.tanggal_mulai) ||
          !tanggal(fields.tanggal_selesai) ||
          fields.tanggal_selesai < fields.tanggal_mulai
        )
          return gagal('Periksa tanggal kegiatan.');
      } else {
        if (!fields.isi || !['Draf', 'Terbit', 'Selesai'].includes(fields.status))
          return gagal('Periksa isi dan status.');
        if (t === 'pengumuman') {
          if (
            !tanggal(fields.tanggal) ||
            (fields.batas && (!tanggal(fields.batas) || fields.batas < fields.tanggal)) ||
            !['Biasa', 'Penting', 'Segera'].includes(fields.sifat)
          )
            return gagal('Periksa tanggal dan sifat pengumuman.');
        } else {
          fields.tanggal ||= new Date(Date.now() + 7 * 3600000).toISOString().slice(0, 10);
          if (!tanggal(fields.tanggal) && fields.tanggal!==old?.tanggal) return gagal('Periksa tanggal berita.');
          fields.ringkasan = fields.isi.replace(/\s+/g, ' ').slice(0, 165);
          fields.gambar = d.foto ? await foto(d.foto, t) : old?.gambar || '';
        }
      }
      if (!old) fields.created_at = waktu();
    }
  }
  const cols = Object.keys(fields),
    values = Object.values(fields);
  const stmt = old
    ? db
        .prepare(
          'UPDATE ' +
            t +
            ' SET ' +
            cols.map((k) => k + '=?').join(',') +
            ' WHERE ' +
            Object.keys(old)
              .map((k) => k + ' IS ?')
              .join(' AND ') + ' AND ' + guard,
        )
        .bind(...values, ...Object.values(old), ...args())
    : db
        .prepare(
          'INSERT OR IGNORE INTO ' +
            t +
            '(id,' +
            cols.join(',') +
            ') SELECT ?,' +
            cols.map(() => '?').join(',') +
            ' WHERE ' + guard,
        )
        .bind(d.id, ...values, ...args());
  const [result] = await db.batch([
    stmt,
    audit(db, actor, scope, (old ? 'ubah_' : 'buat_') + t, d.id, 'berhasil', true),
  ]);
  return result.meta.changes ? { ok: true } : konflik('Konflik saat menyimpan. Muat ulang.');
}
