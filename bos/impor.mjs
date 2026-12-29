import { halaman, rkasPdf, rincianPdf } from './ekstrak.mjs';
import { rekapBelanja, gabungRekap } from './validasi-rincian-belanja.mjs';
export function impor({ box, el, field, sumber, tahun, versi, r, call, baca }) {
  const f = el(box, 'form');
  el(
    f,
    'p',
    'Di ARKAS, pilih Kertas Kerja RKAS per Tahap I dan II. RKAS dapat disimpan sendiri. Setelah RKAS tersimpan, unggah Buku Pembantu Rincian Objek Belanja hanya untuk bulan yang tersedia, termasuk bulan nihil. Dokumen yang sudah tersimpan tidak perlu diunggah kembali.',
  );
  const rkas = field(f, 'RKAS per Tahap (PDF)', 'rkas', 'file');
  const bulanan = field(f, 'Buku Pembantu Rincian Objek Belanja bulanan (PDF)', 'bulanan', 'file');
  rkas.accept = bulanan.accept = '.pdf';
  bulanan.multiple = true;
  const jenis=field(f,'Jenis RKAS','jenisRevisi',['Awal','Pergeseran','Perubahan'],r?.revisi?.jenis||'Awal');
  const pengesahan=field(f,'Tanggal pengesahan RKAS','tanggalPengesahan','date',r?.revisi?.tanggal||'');
  pengesahan.required=false;
  jenis.disabled=pengesahan.disabled=true;
  const cek = el(f, 'button', 'Periksa dokumen', { type: 'button', aksi:'pendukung' });
  const pesan = el(f, 'div', '', { role: 'status' });
  const konfirmasi = field(
    f,
    'Saya memeriksa pagu, sumber dana, periode, dan cakupan.',
    'konfirmasi',
    'checkbox',
  );
  const terbit = field(f, 'Terbitkan ringkasan yang diperiksa', 'terbit', 'checkbox');
  const save = el(f, 'button', 'Simpan', { disabled: true, aksi:'utama' });
  let data,
    permintaan,
    seq = 0;
  const reset = () => {
    seq++;
    data = null;
    save.disabled = true;
    konfirmasi.checked = terbit.checked = false;
    pesan.textContent = '';
  };
  rkas.onchange=()=>{reset();jenis.disabled=pengesahan.disabled=!rkas.files.length;pengesahan.required=!!rkas.files.length;};
  bulanan.onchange=reset;
  jenis.onchange=pengesahan.onchange=()=>{permintaan=crypto.randomUUID();};
  terbit.onchange=()=>{permintaan=crypto.randomUUID();};
  cek.onclick = async () => {
    reset();
    const id = seq;
    cek.disabled = true;
    try {
      if (bulanan.files.length > 12 || (!rkas.files.length && !bulanan.files.length)) throw Error('Pilih RKAS atau 1–12 laporan bulanan.');
      if (!rkas.files.length && r?.pagu == null) throw Error('Impor RKAS terlebih dahulu.');
      pesan.textContent = 'Membaca PDF di perangkat…';
      const plan = rkas.files.length ? rkasPdf(await halaman(rkas.files[0]), sumber) : null;
      if (plan && plan.tahun !== tahun) throw Error('Tahun RKAS berbeda.');
      const docs = [];
      for (const file of bulanan.files) docs.push(rincianPdf(await halaman(file), sumber));
      if (seq !== id) return;
      const ident = plan || {tahun,sumber,npsn:'30100630',namaSekolah:'SDN 05 Tekarang'};
      const rekap = gabungRekap(rekapBelanja(docs, ident), r?.bulan || []);
      const pagu = plan ? plan.totalBelanja.total : r.pagu;
      if (rekap.realisasi != null && rekap.realisasi > pagu) throw Error('Belanja melampaui pagu.');
      data = { rkas: plan, bulanan: docs, penerimaan: r?.penerimaan?.rincian || [] };
      permintaan = crypto.randomUUID();
      pesan.textContent =
        sumber +
        ' · ' +
        tahun +
        ' · Pagu Rp' +
        pagu.toLocaleString('id-ID') +
        ' · Realisasi ' +
        (rekap.realisasi==null?'Belum tersedia':'Rp'+rekap.realisasi.toLocaleString('id-ID'));
      for (const x of rekap.bulan)
        el(
          pesan,
          'div',
          'Bulan ' +
            x.bulan +
            ' — ' +
            (x.realisasi == null ? 'Belum tersedia' : 'Rp' + x.realisasi.toLocaleString('id-ID')),
        );
      save.disabled = false;
    } catch (err) {
      pesan.textContent = err.message;
    } finally {
      cek.disabled = false;
    }
  };
  f.onsubmit = async (e) => {
    e.preventDefault();
    if (!data || save.disabled || !konfirmasi.checked || (data.rkas&&(!pengesahan.value || Number(pengesahan.value.slice(0,4))!==tahun))) {
      alert('Periksa dan konfirmasi laporan terlebih dahulu.');
      return;
    }
    save.disabled = true;
    try {
      await call('laporan_simpan', { tahun, sumber, versi, permintaan, data:{...data,...(data.rkas?{revisi:{jenis:jenis.value,tanggal:pengesahan.value}}:{})}, terbit: terbit.checked });
      await baca();
    } catch (err) {
      save.disabled = false;
      alert(err.message);
    }
  };
}
