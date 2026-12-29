import { admin, audit } from './kendali.mjs';
const aplikasi = ['humas', 'layanan', 'esurat', 'bmd', 'bos', 'mutu'];
const gagal=error=>({ok:false,error});
const konflik=()=>({ok:false,kode:'KONFLIK_VERSI',error:'Data berubah. Buka kembali menu sebelum menyimpan.'});
const uuid=v=>typeof v==='string'&&/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i.test(v);
const tanggal=v=>typeof v==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(v)&&Number.isFinite(Date.parse(v))&&new Date(v).toISOString().slice(0,10)===v;
export async function pusat(db, b, digest) {
  const guard='EXISTS(SELECT 1 FROM admin_sessions WHERE token=? AND expires>?)';
  const args=()=>[digest,Date.now()];
  const versiValid=v=>Number.isSafeInteger(v)&&v>=0;
  async function versiSimpan(scope,objek,versi,isi,permintaan,action){
    if(!versiValid(versi)||!uuid(permintaan))return gagal('Periksa versi dan permintaan.');
    const [x]=await db.batch([
      db.prepare('INSERT OR IGNORE INTO versi_data SELECT ?,?,?,?,\'super\',?,? WHERE (SELECT COALESCE(MAX(versi),0) FROM versi_data WHERE scope=? AND objek=?)=? AND '+guard).bind(scope,objek,versi+1,Date.now(),isi,permintaan,scope,objek,versi,...args()),
      audit(db,admin,'admin',action,objek,'berhasil',true)
    ]);
    if(x.meta.changes||await db.prepare('SELECT 1 FROM versi_data WHERE scope=? AND objek=? AND versi=? AND permintaan=? AND isi=? AND '+guard).bind(scope,objek,versi+1,permintaan,isi,...args()).first())return {ok:true,versi:versi+1};
    return konflik();
  }
  if(b.action==='admin_periode'){
    const {tahunAjaran,semester,tahunBOS,tahunRapor,versi,permintaan}=b;
    const cocok=typeof tahunAjaran==='string'&&/^20\d{2}\/20\d{2}$/.test(tahunAjaran)&&Number(tahunAjaran.slice(5))===Number(tahunAjaran.slice(0,4))+1;
    if(!cocok||![1,2].includes(semester)||![tahunBOS,tahunRapor].every(y=>Number.isInteger(y)&&y>=2022&&y<=2100))return gagal('Periksa tahun pelajaran, semester, tahun anggaran dan tahun Rapor.');
    return versiSimpan('periode_admin','sekolah',versi,JSON.stringify({tahunAjaran,semester,tahunBOS,tahunRapor}),permintaan,'atur_periode');
  }
  if(b.action==='admin_notifikasi_baca'){
    if(typeof b.kunci!=='string'||!/^aduan\/\d+\/\d+$|^evaluasi\/(humas|layanan|esurat|bmd|bos|mutu)\/\d+$/.test(b.kunci))return gagal('Notifikasi tidak valid.');
    return versiSimpan('notifikasi_admin',b.kunci,b.versi,JSON.stringify({dibaca:true}),b.permintaan,'baca_notifikasi');
  }
  if (b.action === 'admin_sesi') {
    const { results } = await db
      .prepare(
        `SELECT a.id,p.Nama_Lengkap nama,count(*) jumlah,max(s.expires) akhir FROM akun_sesi s JOIN akun_pegawai a ON a.id=s.id AND a.versi=s.versi JOIN master_pegawai p ON p.id=a.id WHERE s.expires>? GROUP BY a.id,p.Nama_Lengkap ORDER BY nama LIMIT 200`,
      )
      .bind(Date.now())
      .all();
    return { ok: true, data: results };
  }
  if (b.action === 'admin_cabut_sesi') {
    if (typeof b.id !== 'string' || !b.id || b.konfirmasi !== true)
      return { ok: false, error: 'Periksa konfirmasi pencabutan.' };
    const [x] = await db.batch([
      db
        .prepare(
          'UPDATE akun_pegawai SET versi=? WHERE id=? AND (EXISTS(SELECT 1 FROM akun_sesi WHERE id=?) OR EXISTS(SELECT 1 FROM akun_pindah WHERE id=?)) AND '+guard,
        )
        .bind(crypto.randomUUID(), b.id, b.id, b.id,...args()),
      audit(db, admin, 'admin', 'cabut_sesi', b.id, 'berhasil', true),
      db.prepare('DELETE FROM akun_sesi WHERE id=? AND '+guard).bind(b.id,...args()),
      db.prepare('DELETE FROM akun_pindah WHERE id=? AND '+guard).bind(b.id,...args()),
    ]);
    return { ok: true, berubah: !!x.meta.changes };
  }
  if (b.action === 'admin_cadangan_bmd') {
    if (b.konfirmasi !== true) return { ok: false, error: 'Konfirmasi ekspor privat diperlukan.' };
    const [settings, rows] = await db.batch([
      db.prepare("SELECT k,v FROM setelan WHERE k IN ('bmd_rev','bmd_ttd')"),
      db.prepare('SELECT isi FROM bmd_barang ORDER BY urut'),
      audit(db, admin, 'admin', 'ekspor_cadangan', 'bmd'),
    ]);
    const map = Object.fromEntries(settings.results.map((x) => [x.k, x.v]));
    return {
      ok: true,
      data: {
        format: 'sdn05-bmd-1',
        waktu: Date.now(),
        rev: Number(map.bmd_rev || 0),
        ttd: JSON.parse(map.bmd_ttd || '{}'),
        barang: rows.results.map((x) => JSON.parse(x.isi)),
      },
    };
  }
  if (b.action === 'admin_evaluasi') {
    const { scope, catatan, versi, permintaan, selesai } = b;
    if (
      !aplikasi.includes(scope) ||
      typeof catatan !== 'string' ||
      !catatan.trim() ||
      catatan.length > 1000 ||
      !Number.isSafeInteger(versi) ||
      versi < 0 ||
      typeof selesai !== 'boolean' ||
      typeof permintaan !== 'string' ||
      !/^[a-f0-9-]{36}$/.test(permintaan)
    )
      return { ok: false, error: 'Periksa catatan dan versi.' };
    const tambahan={penanggungJawab:b.penanggungJawab??'',tenggat:b.tenggat??'',bukti:b.bukti??''};
    if(typeof tambahan.penanggungJawab!=='string'||tambahan.penanggungJawab.length>180||typeof tambahan.bukti!=='string'||tambahan.bukti.length>500||(tambahan.tenggat!==''&&!tanggal(tambahan.tenggat)))return gagal('Periksa penanggung jawab, tenggat dan bukti.');
    if(selesai&&Object.hasOwn(b,'bukti')&&!tambahan.bukti.trim())return gagal('Isi bukti penyelesaian.');
    return versiSimpan('evaluasi',scope,versi,JSON.stringify({catatan:catatan.trim(),selesai,penanggungJawab:tambahan.penanggungJawab.trim(),tenggat:tambahan.tenggat,bukti:tambahan.bukti.trim()}),permintaan,'evaluasi');

  }
  const now = Date.now();
  const [summary, events, sessions, notes, periode, metrik, laporan, read] = await db.batch([
    db
      .prepare(
        `SELECT (SELECT COUNT(*) FROM akun_pegawai) akun,(SELECT COUNT(*) FROM admin_sessions WHERE expires>?) admin,
 EXISTS(SELECT 1 FROM setelan WHERE k='bmd_cadangan') cadangan,
 (SELECT COUNT(*) FROM pengaduan WHERE status='Diterima') aduan`,
      )
      .bind(now),
    db.prepare('SELECT scope,max(ms) ms FROM audit_log GROUP BY scope'),
    db
      .prepare(
        'SELECT scope,count(*) n FROM (SELECT scope FROM akun_sesi WHERE expires>? UNION ALL SELECT scope FROM super_sesi WHERE expires>?) GROUP BY scope',
      )
      .bind(now, now),
    db.prepare(
      "SELECT objek,versi,isi FROM versi_data v WHERE scope='evaluasi' AND versi=(SELECT MAX(versi) FROM versi_data w WHERE w.scope=v.scope AND w.objek=v.objek)",
    ),
    db.prepare("SELECT versi,isi FROM versi_data WHERE scope='periode_admin' AND objek='sekolah' ORDER BY versi DESC LIMIT 1"),
    db.prepare(`SELECT
      (SELECT count(*) FROM berita WHERE lower(COALESCE(NULLIF(status,''),'Terbit'))='terbit') berita,
      (SELECT count(*) FROM berita WHERE status='Draf') draf,
      (SELECT count(*) FROM pengumuman) pengumuman,
      (SELECT count(*) FROM kalender) agenda,
      (SELECT count(*) FROM agenda_surat_masuk) suratMasuk,
      (SELECT count(*) FROM agenda_surat_keluar) suratKeluar,
      (SELECT count(*) FROM arsip_digital) arsip,
      (SELECT count(*) FROM agenda_surat_keluar WHERE COALESCE(Link_PDF,'')='') suratTertahan,
      (SELECT count(*) FROM bmd_barang) aset,
      (SELECT count(*) FROM buku_tamu)+(SELECT count(*) FROM btk)+(SELECT count(*) FROM btkp) tamu,
      (SELECT count(*) FROM pengaduan WHERE status IN ('Diterima','Diproses')) aduanTerbuka,
      (SELECT COALESCE(max(urut),0) FROM pengaduan WHERE status IN ('Diterima','Diproses')) aduanTerakhir,
      (SELECT count(*) FROM respons_skm) responsSKM`),
    db.prepare("SELECT scope,objek,versi,ms,isi FROM versi_data v WHERE (scope='bos' OR (scope='mutu' AND objek GLOB '[0-9][0-9][0-9][0-9]')) AND versi=(SELECT MAX(w.versi) FROM versi_data w WHERE w.scope=v.scope AND w.objek=v.objek) ORDER BY objek DESC LIMIT 60"),
    db.prepare("SELECT objek,versi FROM versi_data WHERE scope='notifikasi_admin' ORDER BY ms DESC LIMIT 100"),
  ]);
  const m=metrik.results[0],p=periode.results[0];
  const periodeData=p?{versi:p.versi,...JSON.parse(p.isi)}:{versi:0};
  const latest=scope=>laporan.results.filter(x=>x.scope===scope).map(x=>{
    const item=JSON.parse(x.isi),d=item.ringkasan||{};
    return scope==='bos'?{periode:x.objek,ms:x.ms,pagu:d.pagu??null,penerimaan:d.penerimaan?.total??null,realisasi:d.realisasi??null,lengkap:d.lengkap??null}:{periode:x.objek,ms:x.ms,indikator:d.indikator?.length??null};
  });
  const notifikasi=[];
  if(m.aduanTerbuka)notifikasi.push({kunci:'aduan/'+m.aduanTerakhir+'/'+m.aduanTerbuka,judul:'Pengaduan terbuka',detail:m.aduanTerbuka+' pengaduan menunggu penyelesaian.'});
  for(const x of notes.results){const n=JSON.parse(x.isi);if(!n.selesai)notifikasi.push({kunci:'evaluasi/'+x.objek+'/'+x.versi,judul:'Tindak lanjut '+x.objek,detail:n.catatan});}
  const ringkasan={
    humas:{berita:m.berita,draf:m.draf,pengumuman:m.pengumuman,agenda:m.agenda},
    esurat:{masuk:m.suratMasuk,keluar:m.suratKeluar,arsip:m.arsip,tertahan:m.suratTertahan},
    bmd:{aset:m.aset},
    layanan:{tamu:m.tamu,aduanTerbuka:m.aduanTerbuka,responsSKM:m.responsSKM},
    bos:{laporan:latest('bos')},mutu:{laporan:latest('mutu')}
  };
  return {
    ok: true,
    ...summary.results[0],
    waktu:now,periode:periodeData,notifikasi:notifikasi.map(n=>({...n,dibaca:read.results.some(x=>x.objek===n.kunci)})),
    aplikasi: aplikasi.map((scope) => {
      const note = notes.results.find((x) => x.objek === scope);
      return {
        scope,ringkasan:ringkasan[scope],
        ms: events.results.find((x) => x.scope === scope)?.ms ?? null,
        sesi: sessions.results.find((x) => x.scope === scope)?.n ?? 0,
        versi: note?.versi ?? 0,
        ...JSON.parse(note?.isi ?? '{}'),
      };
    }),
  };
}
