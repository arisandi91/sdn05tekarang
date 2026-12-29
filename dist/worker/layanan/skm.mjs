// Fungsi murni bersama untuk pratinjau dan validasi ulang di Worker.
export function wajib(ok, pesan = 'Format data tidak didukung.') {
  if (!ok) throw new Error(pesan);
}
export const npsn = '30100630';
export const standar = [
  ['Legalisasi ijazah', 'Hari kerja 07.30–15.30 WIB (jam pelayanan)'],
  ['Surat keterangan', 'Hari kerja 07.30–15.30 WIB (jam pelayanan)'],
  ['Dapodik', '1 × 24 jam'],
  ['Mutasi siswa', '30 menit'],
  ['Pengambilan rapor', '60 menit'],
];
export const usulan = [
  'SPMB',
  'Informasi dan konsultasi pendidikan',
  'Penggantian dokumen sesuai kewenangan',
  'Administrasi PIP (tanpa jaminan bantuan)',
  'Pengaduan, kritik dan saran',
];
export const unsur = [
  [
    'Persyaratan',
    'Seberapa sesuai persyaratan dengan layanan?',
    'Tidak sesuai|Kurang sesuai|Sesuai|Sangat sesuai',
  ],
  ['Prosedur', 'Seberapa mudah prosedurnya?', 'Tidak mudah|Kurang mudah|Mudah|Sangat mudah'],
  ['Waktu penyelesaian', 'Seberapa cepat layanan selesai?', 'Tidak cepat|Kurang cepat|Cepat|Sangat cepat'],
  ['Biaya/tarif', 'Bagaimana biaya layanan?', 'Sangat mahal|Cukup mahal|Murah|Gratis'],
  [
    'Produk layanan',
    'Apakah hasil sesuai standar layanan?',
    'Tidak sesuai|Kurang sesuai|Sesuai|Sangat sesuai',
  ],
  ['Kompetensi', 'Seberapa kompeten petugas?', 'Tidak kompeten|Kurang kompeten|Kompeten|Sangat kompeten'],
  [
    'Perilaku',
    'Bagaimana kesopanan dan keramahan petugas?',
    'Tidak sopan|Kurang sopan|Sopan dan ramah|Sangat sopan dan ramah',
  ],
  [
    'Pengaduan',
    'Bagaimana penanganan pengaduan dan masukan?',
    'Tidak ada|Ada tetapi tidak berfungsi|Kurang maksimal|Dikelola dengan baik',
  ],
  ['Sarana dan prasarana', 'Bagaimana kualitas sarana dan prasarana?', 'Buruk|Cukup|Baik|Sangat baik'],
];
export function validNilai(x) {
  return Array.isArray(x) && x.length === 9 && x.every((v) => Number.isInteger(v) && v >= 1 && v <= 4);
}
export function mutuIKM(n) {
  return n >= 88.31 ? 'A' : n >= 76.61 ? 'B' : n >= 65 ? 'C' : 'D';
}
export function ikm(rows) {
  if (!rows.length) return null;
  const distribusi = unsur.map(() => [0, 0, 0, 0]);
  let total = 0;
  for (const { nilai } of rows) {
    wajib(validNilai(nilai), 'Jawaban tidak lengkap.');
    nilai.forEach((v, i) => {
      distribusi[i][v - 1]++;
      total += v;
    });
  }
  const jumlah = rows.length;
  const rata = distribusi.map(
    (xs) => Math.round((xs.reduce((a, v, i) => a + v * (i + 1), 0) * 100) / jumlah) / 100,
  );
  const indeks = Math.round((total * 2500) / (jumlah * 9)) / 100;
  return {
    jumlah,
    rata,
    distribusi,
    indeks,
    mutu: mutuIKM(indeks),
    prioritas: rata.indexOf(Math.min(...rata)),
  };
}
export function periodeWIB(ms) {
  const d = new Date(ms + 7 * 3600000);
  return d.getUTCFullYear() + '-S' + (d.getUTCMonth() < 6 ? 1 : 2);
}
export async function panelIKM({ area, status, edit, call, el, field }) {
  const now = periodeWIB(Date.now());
  const toolbar=el(area,'div','',{className:'pn-filter-bar'});
  const y = field(toolbar, 'Tahun', 'tahun', 'number', now.slice(0, 4));
  const s = field(toolbar, 'Periode', 'periode', ['S1', 'S2', 'Tahunan'], now.slice(-2));
  const box = el(area, 'article','',{className:'pn-section-card'});
  let seq = 0;
  async function baca() {
    const id = ++seq;
    box.replaceChildren();
    const periode = y.value + (s.value === 'Tahunan' ? '' : '-' + s.value);
    const { hasil, layak, layanan, tindak,dikecualikan,konfigurasi } = await call('skm_rekap', { periode });
    if (id !== seq) return;
    status.textContent = hasil
      ? hasil.jumlah + ' respons · IKM ' + hasil.indeks + ' · Mutu ' + hasil.mutu
      : 'Belum ada respons.';
    if(konfigurasi){
      el(box,'p','Penerimaan survei: '+(konfigurasi.aktif?'Dibuka':'Ditutup'));
      if(edit){
        const btn=el(box,'button',konfigurasi.dibuka?'Tutup survei':'Buka survei',{aksi:'utama',disabled:!konfigurasi.siap});
        const permintaan=crypto.randomUUID();
        btn.onclick=async()=>{if(!confirm('Ubah status penerimaan SKM publik?'))return;btn.disabled=true;try{await call('skm_atur',{dibuka:!konfigurasi.dibuka,versi:konfigurasi.versi,konfirmasi:true,permintaan});await baca();}catch(e){status.textContent=e.message;btn.disabled=false;}};
      }
    }
    if(typeof dikecualikan==='number')el(box,'p','Respons dikecualikan: '+dikecualikan);
    if(edit&&konfigurasi){
      const detail=el(box,'section','',{className:'pn-section-card'});
      el(detail,'h3','Pemeriksaan respons privat');
      const toggle=el(detail,'button','Periksa respons privat',{type:'button',aksi:'sekunder'});
      const daftar=el(detail,'div','',{className:'pn-disclosure-body',hidden:true,id:'respons-privat'});
      toggle.setAttribute('aria-controls',daftar.id);toggle.setAttribute('aria-expanded','false');
      let offset=0,loaded=false;
      async function muat(){
        const r=await call('skm_respons',{periode,offset});if(id!==seq)return;
        daftar.replaceChildren();
        if(!r.rows.length)el(daftar,'p','Belum ada respons.');
        for(const row of r.rows){
          const item=el(daftar,'article');
          el(item,'strong',(standar[row.layanan]?.[0]||'Layanan')+' · '+row.periode);
          el(item,'p',new Date(row.ms).toLocaleString('id-ID',{timeZone:'Asia/Jakarta'})+' WIB');
          el(item,'p','Nilai asli: '+row.nilai.join(', '));
          if(row.saran)el(item,'p',row.saran);
          if(row.alasan)el(item,'p','Dikecualikan: '+row.alasan);
          else{
            const form=el(item,'form'),alasan=field(form,'Alasan pengecualian (respons tidak sah)','alasan','textarea');
            alasan.minLength=10;alasan.maxLength=500;alasan.required=true;
            const b=el(form,'button','Kecualikan respons',{aksi:'hapus',type:'submit'});
            const msg=el(form,'p','',{role:'status'});
            let permintaan=crypto.randomUUID();
            alasan.oninput=()=>{permintaan=crypto.randomUUID();};
            form.onsubmit=async e=>{e.preventDefault();if(!confirm('Kecualikan respons ini dari rekap? Nilai asli tetap tersimpan.'))return;b.disabled=true;try{await call('skm_kecualikan',{periode,id:row.id,alasan:alasan.value,konfirmasi:true,permintaan});await baca();}catch(e){msg.textContent=e.message;b.disabled=false;}};
          }
        }
        const pindah=n=>{offset=n;muat().catch(e=>{status.textContent=e.message;});};
        if(offset)el(daftar,'button','Sebelumnya',{aksi:'pendukung',onclick:()=>pindah(Math.max(0,offset-20))});
        if(r.berikut)el(daftar,'button','Berikutnya',{aksi:'pendukung',onclick:()=>pindah(offset+20)});
      }
      toggle.onclick=()=>{daftar.hidden=!daftar.hidden;toggle.setAttribute('aria-expanded',String(!daftar.hidden));toggle.textContent=daftar.hidden?'Periksa respons privat':'Tutup respons privat';if(!daftar.hidden&&!loaded){loaded=true;muat().catch(e=>{loaded=false;status.textContent=e.message;});}};
    }
    if (!hasil) return;
    const metrik=el(box,'div','',{className:'pn-kpi-grid'});
    for(const [label,value] of [['Indeks kepuasan masyarakat',hasil.indeks],['Mutu pelayanan',hasil.mutu],['Respons valid',hasil.jumlah]]){const card=el(metrik,'article','',{className:'pn-kpi'});el(card,'span',label);el(card,'strong',String(value));}
    el(box, 'strong', 'Prioritas evaluasi — ' + unsur[hasil.prioritas][0]);
    hasil.rata.forEach((v, i) =>
      el(box, 'p', unsur[i][0] + ' · ' + v + ' · Jumlah jawaban 1–4 — ' + hasil.distribusi[i].join(', ')),
    );
    for (const x of layanan)
      el(
        box,
        'p',
        x.nama + ' — ' + (x.hasil ? x.hasil.jumlah + ' respons · IKM ' + x.hasil.indeks : 'Belum tersedia'),
      );
    el(box, 'button', 'Ekspor CSV', { aksi:'pendukung',
      onclick: () => {
        const url = URL.createObjectURL(
          new Blob(['\ufeff', csvIKM(periode, hasil, layanan)], { type: 'text/csv;charset=utf-8' }),
        );
        const a = document.createElement('a');
        a.href = url;
        a.download = 'IKM-' + periode + '.csv';
        a.click();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
      },
    });
    el(box, 'button', 'Cetak laporan', { aksi:'pendukung',onclick: () => window.print() });
    if (edit) {
      const f = el(box, 'form');
      const note = field(f, 'Rencana tindak lanjut internal', 'tindak', 'textarea', tindak?.isi || '');
      note.maxLength = 1500;
      note.required = true;
      const save = el(f, 'button', 'Simpan tindak lanjut',{aksi:'utama',type:'submit'});
      const msg = el(f, 'p', '', { role: 'status' });
      let versi = tindak?.versi || 0,
        permintaan = crypto.randomUUID();
      note.oninput = () => (permintaan = crypto.randomUUID());
      f.onsubmit = async (e) => {
        e.preventDefault();
        save.disabled = note.disabled = true;
        try {
          const x = await call('skm_tindak', { catatan: note.value, periode, versi, permintaan });
          versi = x.versi;
          permintaan = crypto.randomUUID();
          msg.textContent = 'Tindak lanjut tersimpan.';
        } catch (err) {
          msg.textContent = err.message;
        } finally {
          save.disabled = note.disabled = false;
        }
      };
    } else if (tindak) el(box, 'p', 'Tindak lanjut — ' + tindak.isi);
    if (edit && layak) {
      const btn = el(box, 'button', 'Terbitkan agregat semester',{aksi:'utama'});
      btn.onclick = async () => {
        btn.disabled = true;
        try {
          await call('skm_terbit', { periode });
          btn.textContent = 'Sudah terbit';
        } catch (err) {
          status.textContent = err.message;
          btn.disabled = false;
        }
      };
    }
  }
  y.onchange = s.onchange = () => baca().catch((err) => (status.textContent = err.message));
  await baca();
}

export function csvIKM(periode, hasil, layanan) {
  const aman = (v) => {
    let s = String(v ?? '').replace(/[\r\n\t]/g, ' ');
    if (/^\s*[=+@-]/.test(s)) s = "'" + s;
    return '"' + s.replaceAll('"', '""') + '"';
  };
  const rows = [
    ['Periode', 'Layanan', 'Respons', 'IKM', 'Mutu'],
    [periode, 'Semua', hasil.jumlah, hasil.indeks, hasil.mutu],
    ...layanan.map((x) => [periode, x.nama, x.hasil?.jumlah ?? 0, x.hasil?.indeks, x.hasil?.mutu]),
    [],
    ['Unsur', 'Rata-rata', 'Nilai 1', 'Nilai 2', 'Nilai 3', 'Nilai 4'],
    ...hasil.rata.map((v, i) => [unsur[i][0], v, ...hasil.distribusi[i]]),
  ];
  return rows.map((row) => row.map(aman).join(';')).join('\r\n');
}
