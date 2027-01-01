import { riwayat } from './riwayat.mjs';
export const menu = { ringkas: 'Ringkasan BOS', rkas: 'Unggah ARKAS', belanja: 'Unggah Pembelanjaan', penerimaan: 'Input Penerimaan Dana' };
export async function render({ area, status, tabel, edit, el, field, call }) {
  const toolbar=el(area,'div','',{className:'pn-filter-bar'});
  const y = field(toolbar, 'Tahun anggaran', 'tahun', 'number', new Date().getFullYear());
  const s = field(toolbar, 'Sumber dana', 'sumber', ['BOS Reguler', 'BOS Kinerja'], 'BOS Reguler');
  const box = el(area, 'section','',{className:'pn-workspace'});
  const uang = (x) => (x == null ? 'Belum tersedia' : 'Rp' + x.toLocaleString('id-ID'));
  let seq = 0;
  async function baca() {
    const id = ++seq;
    const tahun = Number(y.value),
      sumber = s.value;
    box.replaceChildren();
    const { versi, ringkasan: r } = await call('laporan_baca', { tahun, sumber });
    if (id !== seq) return;
    status.textContent = versi ? 'Versi tersimpan: ' + versi : 'Belum ada laporan.';
    if (['rkas','belanja'].includes(tabel)) {
      if (!edit) { el(box,'p','Anda memiliki akses baca. Unggah dokumen memerlukan izin Pengelola.');return; }
      return (await import('./impor.mjs')).impor({ box, el, field, sumber, tahun, versi, r, call, baca, mode:tabel });
    }
    if (tabel === 'ringkas') {
      el(box,'p','Pantau anggaran, dana yang diterima, dan realisasi berdasarkan dokumen yang telah disimpan.',{className:'pn-intro'});
      const grid=el(box,'div','',{className:'pn-kpi-grid'});
      for(const [label,value] of [['Pagu RKAS',r?.pagu],['Penerimaan aktual',r?.penerimaan?.total],['Realisasi belanja',r?.realisasi],['Sisa anggaran',r?.sisa]]){
        const card=el(grid,'article','',{className:'pn-kpi'});
        el(card,'span',label);el(card,'strong',uang(value));
      }
      const tahap=el(box,'article','',{className:'pn-section-card'});el(tahap,'h2','Alokasi anggaran per tahap');
      for(const [label,value] of [['Tahap I',r?.tahap?.tahap1],['Tahap II',r?.tahap?.tahap2]]) {
 const line=el(tahap,'div','',{className:'pn-value-row'});el(line,'span',label);el(line,'strong',uang(value));
 if(value!=null&&r?.pagu>0)el(tahap,'progress','',{value,max:r.pagu,ariaLabel:label});
}
      if(r?.revisi)el(tahap,'p','RKAS '+r.revisi.jenis+' · '+r.revisi.tanggal);
      if(r?.pagu>0&&r?.realisasi!=null){
        const p=el(box,'article');el(p,'h2','Realisasi terhadap pagu');
        el(p,'progress','',{value:r.realisasi,max:r.pagu});
        el(p,'p',(100*r.realisasi/r.pagu).toLocaleString('id-ID',{maximumFractionDigits:1})+'% dari pagu');
      }
      const months=Array.from({length:12},(_,i)=>r?.bulan?.find(x=>x.bulan===i+1)||{bulan:i+1,realisasi:null});
      el(box,'h2','Kelengkapan laporan bulanan');
      el(box,'p',months.filter(x=>x.realisasi!=null).length+' dari 12 bulan tersedia. Bulan nihil berbeda dari belum tersedia.');
      const monthGrid=el(box,'div','',{className:'pn-bos-bulan'});
      for(const x of months){const card=el(monthGrid,'article');el(card,'span',new Date(Date.UTC(2026,x.bulan-1,1)).toLocaleDateString('id-ID',{month:'short',timeZone:'UTC'}));el(card,'strong',x.realisasi===0?'Rp0 · Nihil':uang(x.realisasi));}
      riwayat({ box, el, call, edit, versi, baca, tahun, sumber });
      return;
    }
    el(box,'p','Penerimaan aktual · '+uang(r?.penerimaan?.total),{className:'pn-intro'});
    if (!edit) {
      for (const x of r?.penerimaan?.rincian || [])
        el(box, 'p', x.tanggal + ' · Tahap ' + x.tahap + ' · ' + uang(x.nominal));
      return;
    }
    const form = el(box, 'form','',{className:'pn-section-card'});
    el(form,'h2','Daftar pencairan dana');
    const daftar = el(form, 'div');
    let permintaan = crypto.randomUUID(), sidikTerakhir='';
    function tambah(x = {}) {
      const row = el(daftar, 'article','',{className:'pn-receipt-row'});
      for (const [k, type, title] of [
        ['tanggal', 'date', 'Tanggal diterima'],
        ['tahap', ['1', '2'], 'Tahap'],
        ['nominal', 'number', 'Nominal rupiah'],
      ]) {
        const n = field(row, title, k, type, x[k] ?? (k === 'tahap' ? 1 : ''));
        n.required = true;
        if (k === 'nominal') n.min = 1;
      }
      el(row, 'button', 'Keluarkan dari daftar', {
        className:'btn-hapus', aksi:'hapus', type: 'button',
        onclick: () => {
          row.remove();
          permintaan = crypto.randomUUID();
        },
      });
    }
    for (const x of r?.penerimaan?.rincian || []) tambah(x);
    el(form, 'button', 'Tambah pencairan', { className:'a', aksi:'utama', type: 'button', onclick: () => tambah() });
    el(
      form,
      'p',
      'Catat dana yang benar-benar diterima. Saldo awal dan pemindahan antarrekening tidak dihitung.',
    );
    const siapTerbit=Number.isSafeInteger(r?.pagu)&&r.pagu>=0;
    el(form,'p',siapTerbit?'Simpan dan terbitkan memperbarui ringkasan RKAS, penerimaan, dan realisasi pada portal. Pilih Simpan privat jika belum siap diterbitkan.':'Penerimaan dapat disimpan secara privat. Unggah RKAS terlebih dahulu agar ringkasan dapat diterbitkan.',{className:'pn-intro'});
    const actions=el(form,'div','',{className:'pn-penerimaan-actions'});
    const publish=el(actions,'button','Simpan dan terbitkan',{aksi:'utama',type:'submit',disabled:!siapTerbit});
    const btn=el(actions,'button','Simpan privat',{aksi:siapTerbit?'sekunder':'utama',type:'submit'});
    const msg = el(form, 'p', '', { role: 'alert' });
    form.oninput = () => (permintaan = crypto.randomUUID());
    form.onsubmit = async (e) => {
      e.preventDefault();
      const penerimaan = Array.from(daftar.children, (row) => {
        const [a, b, c] = row.querySelectorAll('input,select');
        return { tanggal: a.value, tahap: Number(b.value), nominal: Number(c.value) };
      });
      if (!penerimaan.length) {
        msg.textContent = 'Tambahkan pencairan terlebih dahulu.';
        return;
      }
      const terbit=e.submitter===publish;
      if(terbit&&!siapTerbit){msg.textContent='Lengkapi RKAS sebelum publikasi.';return;}
      const sidik=JSON.stringify([terbit,penerimaan]);
      if(sidikTerakhir&&sidikTerakhir!==sidik)permintaan=crypto.randomUUID();
      sidikTerakhir=sidik;
      btn.disabled=publish.disabled=true;msg.textContent='';
      try {
        await call('laporan_simpan', {
          tahun,
          sumber,
          versi,
          permintaan,
          terbit,
          data: { hanyaPenerimaan: true, penerimaan },
        });
        await baca();
      } catch (err) {
        msg.textContent = err.message;
        btn.disabled = false;publish.disabled=!siapTerbit;
      }
    };
  }
  y.onchange = s.onchange = () => baca().catch((e) => (status.textContent = e.message));
  await baca();
}
