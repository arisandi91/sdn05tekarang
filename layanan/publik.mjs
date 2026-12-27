import { standar, unsur } from './skm.mjs';
const api = 'https://sdn05-api.arisandi91.workers.dev/';
const add = (p, tag, text = '', props = {}) => {
  const n = Object.assign(document.createElement(tag), { textContent: text }, props);
  p.append(n);
  return n;
};
const q = (id) => document.getElementById(id),
  msg = q('pesan');
async function buka() {
  const r = await (await fetch(api + '?action=skm_info', { signal: AbortSignal.timeout(15000) })).json();
  if (!r.ok) throw Error();
  const hasil = q('hasil');
  add(hasil, 'h2', 'Indeks Kepuasan Masyarakat');
  if (!r.data.length) add(hasil, 'p', 'Belum tersedia.');
  for (const x of r.data)
    add(
      hasil,
      'article',
      x.periode + ' · IKM ' + x.indeks + ' · Mutu ' + x.mutu + ' · ' + x.jumlah + ' respons',
    );
  if (!r.aktif) {
    msg.textContent = 'Survei belum dibuka.';
    return;
  }
  add(
    q('isi'),
    'p',
    'Jawaban digunakan untuk evaluasi layanan. Hanya rekap diterbitkan. Jangan mencantumkan nama anak, NIK, NIP atau data pribadi. Kode acak disimpan di perangkat untuk membatasi pengiriman berulang.',
  );
  const f = add(q('isi'), 'form');
  const pilih = add(add(f, 'label', 'Layanan yang diterima '), 'select', '', { required: true });
  add(pilih, 'option', 'Pilih layanan', { value: '' });
  standar.forEach(([nama], i) => add(pilih, 'option', nama, { value: String(i) }));
  unsur.forEach(([, pertanyaan, pilihan], i) => {
    const box = add(f, 'fieldset');
    add(box, 'legend', pertanyaan);
    pilihan.split('|').forEach((v, n) => {
      const l = add(box, 'label');
      add(l, 'input', '', { type: 'radio', required: true, name: 'u' + i, value: String(n + 1) });
      l.append(' ' + v);
    });
  });
  const saran = add(add(f, 'label', 'Kritik dan saran (opsional)'), 'textarea', '', { maxLength: 1000 });
  const target = add(f, 'div');
  const submit = add(f, 'button', 'Kirim jawaban', { disabled: true });
  submit.dataset.aksi = 'utama';
  await new Promise((resolve, reject) =>
    add(document.head, 'script', '', {
      src: 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit',
      onload: resolve,
      onerror: reject,
    }),
  );
  const widget = turnstile.render(target, {
    sitekey: r.sitekey,
    action: 'skm_kirim',
    language: 'id',
    size: 'flexible',
  });
  let id = crypto.randomUUID(),
    perangkat = crypto.randomUUID();
  try {
    perangkat = localStorage.skm_perangkat || perangkat;
    localStorage.skm_perangkat = perangkat;
  } catch {}
  submit.disabled = false;
  msg.textContent = '';
  f.oninput = () => (id = crypto.randomUUID());
  f.onsubmit = async (e) => {
    e.preventDefault();
    const turn = turnstile.getResponse(widget);
    if (!turn) {
      msg.textContent = 'Selesaikan verifikasi.';
      return;
    }
    const data = new FormData(f);
    submit.disabled = true;
    try {
      const result = await (
        await fetch(api, {
          method: 'POST',
          signal: AbortSignal.timeout(20000),
          body: JSON.stringify({
            action: 'skm_kirim',
            id,
            perangkat,
            layanan: Number(pilih.value),
            nilai: unsur.map((_, i) => Number(data.get('u' + i))),
            saran: saran.value,
            turnstile: turn,
          }),
        })
      ).json();
      if (!result.ok) throw Error(result.error);
      f.remove();
      msg.textContent = 'Terima kasih. Jawaban Anda telah diterima.';
    } catch (err) {
      msg.textContent = err.message;
      turnstile.reset(widget);
      submit.disabled = false;
    }
  };
}
// Standar tidak bergantung pada koneksi atau status penerimaan survei.
add(q('standar'), 'h2', 'Informasi standar pelayanan');
add(q('standar'), 'p', 'Acuan: SK Nomor 400.3.11/09/SDN.05/2026 tanggal 5 Januari 2026. Konfirmasi ketentuan yang berlaku kepada sekolah.');
const ringkas=[
 ['Pemilik ijazah atau penerima kuasa membawa identitas, ijazah asli, formulir dan paling banyak 10 lembar fotokopi.','Petugas memeriksa persyaratan, memproses pengesahan dan menyerahkan hasil.','Fotokopi ijazah yang disahkan.'],
 ['Bawa rapor asli serta fotokopi KK dan akta kelahiran untuk permohonan surat keterangan siswa aktif.','Sampaikan maksud permohonan; petugas memeriksa kelengkapan dan menyiapkan surat.','Surat keterangan.'],
 ['Sampaikan permohonan kepada operator, data yang perlu diperbaiki dan dokumen pendukung.','Operator memeriksa, memvalidasi, memperbarui, menyinkronkan, lalu menyampaikan hasil.','Data Dapodik yang diperbarui sesuai ketentuan.'],
 ['Surat permohonan pindah orang tua/wali, surat diterima dari sekolah tujuan, dan dokumen siswa.','Petugas memeriksa data dan menyiapkan rekomendasi pindah; sekolah menyerahkan dokumen dan menyinkronkan Dapodik.','Surat keterangan atau rekomendasi pindah.'],
 ['Orang tua/wali membawa undangan pengambilan rapor.','Datang sesuai jadwal, tunjukkan undangan, verifikasi data dan terima rapor dari wali kelas.','Rapor hasil belajar.']
];
for (const [i,[nama,waktu]] of standar.entries()){
 const d=add(q('standar'),'details');add(d,'summary',nama+' · Gratis · '+waktu);
 for(const [j,label] of ['Persyaratan','Alur layanan','Produk layanan'].entries())add(d,'p',label+': '+ringkas[i][j]);
}
add(q('standar'),'p','Ringkasan informasi dari lampiran SK, bukan dokumen SOP atau maklumat baru. Konfirmasi kepada sekolah jika diperlukan.');
add(q('standar'),'p','Menurut SK, tanggapan pengaduan paling lambat tiga hari kerja sejak pengaduan diterima. Gunakan kanal pengaduan sekolah atau kanal resmi yang tercantum dalam SK.');
add(q('standar'),'p','Maklumat yang sudah ditandatangani belum tersedia di halaman ini.');
buka().catch(() => (msg.textContent = 'Survei dan hasil IKM belum dapat dimuat. Silakan coba kembali.'));
