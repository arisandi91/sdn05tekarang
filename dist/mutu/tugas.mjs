import { riwayat } from './riwayat.mjs';
import { matriks, internal } from './xlsx.mjs';
import { imporRapor } from './impor-rapor.mjs';
import { renderVisiMisi } from './form-visi-misi.mjs';
export const menu = { rapor: 'Rapor Pendidikan', visi_misi: 'Visi dan Misi' };
export async function render({ area, status, edit, call, el, field, ulang, tabel }) {
  if (tabel === 'visi_misi') return renderVisiMisi({ area, status, edit, call, el, field });
  const toolbar=el(area,'div','',{className:'pn-filter-bar'});
  const y = field(toolbar, 'Tahun rapor', 'tahun', 'number', new Date().getFullYear());
  const box = el(area, 'section','',{className:'pn-workspace'});
  function tampil(r,parent) {
    const angka=x=>x?.nilai==null?'Belum tersedia':x.nilai.toLocaleString('id-ID')+(x.satuan==='persen'?'%':'');
    const grid=el(parent,'div','',{className:'pn-indicator-grid'});
    for(const x of r.indikator){
      const card=el(grid,'article','',{className:'pn-indicator'});
      el(card,'h3',x.nama);
      el(card,'strong',angka(x.sekarang),{className:'pn-score'});
      if(x.capaian){const cap=el(card,'span',x.capaian,{className:'pn-capaian'});cap.dataset.level=/^baik\b/i.test(x.capaian)?'baik':/^sedang\b/i.test(x.capaian)?'sedang':'netral';}
      const row=el(card,'div','',{className:'pn-value-row'});el(row,'span','Tahun sebelumnya');el(row,'strong',angka(x.sebelumnya));
      if(x.perubahan)el(card,'p',x.perubahan,{className:'pn-trend'});
    }
    if(r.belumTersedia.length)el(parent,'p','Indikator belum tersedia: '+r.belumTersedia.join(', '),{className:'pn-intro'});
  }
  let seq = 0;
  async function baca() {
    const id = ++seq;
    box.replaceChildren();
    const tahun = Number(y.value);
    const { versi, ringkasan } = await call('laporan_baca', { tahun });
    if (id !== seq) return;
    status.textContent = versi ? 'Versi tersimpan ' + versi : 'Belum ada laporan.';
    riwayat({ box, el, call, edit, versi, baca, tahun });
    if (ringkasan) tampil(ringkasan, box);
    if (!edit) return;
    const f = el(box, 'form','',{className:'pn-section-card pn-upload-flow'});
    el(f,'h2','Unggah Rapor Pendidikan');
    const zone=el(f,'div','',{className:'pn-upload-zone'});
    const file = field(zone, 'Rapor Pendidikan XLSX', 'file', 'file');
    file.accept = '.xlsx';
    const preview = el(
      f,
      'div',
      'Pilih berkas untuk meninjau enam indikator utama. Berkas tetap di perangkat.',{className:'pn-preview',role:'status'},
    );
    const konfirmasi = field(f, 'Saya telah memeriksa identitas dan tahun rapor', 'konfirmasi', 'checkbox');
    const terbit = field(f, 'Terbitkan ringkasan di portal', 'terbit', 'checkbox');
    const btn = el(f, 'button', 'Simpan', { className:'a', aksi:'utama', disabled: true });
    const msg = el(f, 'p', '', { role: 'alert' });
    let baris,
      permintaan,
      read = 0;
    konfirmasi.onchange=()=>{btn.disabled=!baris||!konfirmasi.checked;};
    file.onchange = async () => {
      const ticket = ++read;
      baris=null;
      btn.disabled = true;
      konfirmasi.checked = terbit.checked = false;
      preview.replaceChildren();
      try {
        const { rows, metadata } = await matriks(file.files[0]);
        if (ticket !== read) return;
        const r = imporRapor(
          { '2. LAPORAN RAPOR': rows },
          { tahun, namaSekolah: 'SDN 05 Tekarang', konfirmasiIdentitas: true },
        );
        el(preview, 'h3', 'Pratinjau hasil impor');
        el(preview,'p',rows[0][0],{className:'pn-intro'});
        el(
          preview,
          'div',
          metadata.npsn.length ? 'NPSN sesuai' : 'NPSN tidak tercantum. Konfirmasi identitas sekolah.',
        );
        if (metadata.pembaruan) el(preview, 'div', metadata.pembaruan);
        tampil(r, preview);
        const localCard=el(preview,'section','',{className:'pn-section-card'});
        el(localCard,'h3','Rekomendasi dan lembar kerja internal');
        const toggle=el(localCard,'button','Buka lembar kerja internal',{aksi:'sekunder',type:'button'});
        const local=el(localCard,'div','',{hidden:true,className:'pn-disclosure-body'});
        local.id='lembar-kerja-internal';toggle.setAttribute('aria-controls',local.id);toggle.setAttribute('aria-expanded','false');
        toggle.onclick=()=>{local.hidden=!local.hidden;toggle.setAttribute('aria-expanded',String(!local.hidden));toggle.textContent=local.hidden?'Buka lembar kerja internal':'Tutup lembar kerja internal';};
        el(local, 'p', 'Ditampilkan di perangkat ini. Baris contoh dilewati.');
        const sheet = field(local, 'Lembar kerja', 'sheet', internal, internal[1]);
        const load = el(local, 'button', 'Baca lembar kerja', { className:'btn-ubah', aksi:'pendukung', type: 'button' });
        const result = el(local, 'div');
        load.onclick = async () => {
          load.disabled = true;
          result.textContent = 'Membaca…';
          const judul = sheet.value;
          try {
            const { rows } = await matriks(file.files[0], judul);
            result.replaceChildren();
            const cari = field(result, 'Cari pada lembar kerja', 'cari', 'search');
            const list = el(result, 'div');
            const update = () => {
              const q = cari.value.toLowerCase();
              const filtered = rows
                .map((r) => r.filter(Boolean).join(' · '))
                .filter((t) => t.toLowerCase().includes(q));
              list.replaceChildren();
              el(list, 'strong', judul + ' · ' + filtered.length + ' baris, maksimum 100 baris ditampilkan');
              for (const text of filtered.slice(0, 100)) el(list, 'p', text);
            };
            cari.oninput = update;
            update();
          } catch (err) {
            result.textContent = err.message;
          } finally {
            load.disabled = false;
          }
        };

        // Kirim judul/header dan enam skor saja; jangan kirim rekomendasi atau metadata internal.
        baris = rows.map((row, i) =>
          i < 6
            ? (i===0?[row[0]]:[])
            : i === 6
              ? [row[0], row[1], row[2], row[3], '', row[5], row[6]]
              : [row[0], '', '', row[3], '', '', row[6]],
        );
        permintaan = crypto.randomUUID();
        btn.disabled = !konfirmasi.checked;
      } catch (err) {
        preview.textContent = err.message;
      }
    };
    terbit.onchange=()=>{permintaan=crypto.randomUUID();};
    f.onsubmit = async (e) => {
      e.preventDefault();
      if (!konfirmasi.checked || !baris || btn.disabled) {
        msg.textContent = 'Periksa identitas, tahun dan pratinjau.';
        return;
      }
      btn.disabled = true;
      try {
        await call('laporan_simpan', {
          tahun,
          versi,
          permintaan,
          terbit: terbit.checked,
          data: { baris, konfirmasi: true },
        });
        await baca();
      } catch (err) {
        msg.textContent = err.message;
        btn.disabled = false;
      }
    };
  }
  y.onchange = () => baca().catch((e) => (status.textContent = e.message));
  await baca();
}
