import { unsur } from './skm.mjs';
import { defaultKatalog } from './katalog.mjs';
const api = 'https://api.sdn05tekarang.sch.id/';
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
  const grid=add(hasil,'div','',{className:'lp-service-grid'});
  for(const x of r.data){
    const card=add(grid,'article','',{className:'lp-service-card'});
    add(card,'h3',x.periode);add(card,'strong','IKM '+x.indeks,{className:'lp-ikm'});
    add(card,'p','Mutu '+x.mutu+' · '+x.jumlah+' respons');
  }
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
  (Array.isArray(r.katalog)?r.katalog:defaultKatalog().slice(0,5)).forEach(x=>add(pilih,'option',x.nama,{value:String(x.id)}));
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
// Seluruh layanan tersedia; pengesahan dokumen adalah status terpisah.
function tampil(katalog,maklumat){
 const target=q('standar');target.replaceChildren();
 add(target,'h2','Standar Pelayanan');
 add(target,'p','Sepuluh jenis layanan sekolah. Informasi pengesahan tersedia pada rincian masing-masing layanan.');
 const cards=add(target,'div','',{className:'lp-service-grid'});
 for(const x of katalog){
  const card=add(cards,'article','',{className:'lp-service-card'});
  card.dataset.layanan=String(x.id);
  const meta=add(card,'div','',{className:'lp-meta'});
  add(meta,'span',x.disahkan?'Standar disahkan':'Pengesahan menyusul',{className:x.disahkan?'lp-tag':'lp-pending'});
  add(card,'h3',x.nama);add(card,'p',x.produk,{className:'lp-description'});
  const button=add(card,'button','Lihat persyaratan dan alur',{type:'button'});button.dataset.aksi='sekunder';
  const panel=add(card,'div','',{id:'layanan-detail-'+x.id,hidden:true,className:'lp-service-detail'});
  button.setAttribute('aria-controls',panel.id);button.setAttribute('aria-expanded','false');
  button.onclick=()=>{panel.hidden=!panel.hidden;button.setAttribute('aria-expanded',String(!panel.hidden));button.textContent=panel.hidden?'Lihat persyaratan dan alur':'Tutup rincian layanan';};
  for(const [label,value] of [['Persyaratan',x.persyaratan],['Alur layanan',x.alur],['Produk layanan',x.produk],['Waktu',x.waktu],['Biaya',x.biaya],['Dasar standar',x.disahkan?x.nomor+' · '+x.tanggal:'Dokumen menunggu pengesahan; konfirmasi kepada sekolah.']]){add(panel,'h4',label);add(panel,'p',value);}
 }
 const m=q('maklumat');m.replaceChildren();add(m,'h2','Maklumat Pelayanan');
 if(maklumat?.disahkan){add(m,'p',maklumat.nomor+' · '+maklumat.tanggal);add(m,'p',maklumat.isi,{className:'lp-maklumat'});}
 else add(m,'p','Maklumat yang telah ditandatangani belum tersedia.');
}
tampil(defaultKatalog(),null);
fetch(api+'?action=standar_info',{signal:AbortSignal.timeout(15000)}).then(r=>r.json()).then(r=>{if(r.ok&&Array.isArray(r.katalog)&&r.katalog.length===10)tampil(r.katalog,r.maklumat);else throw Error();}).catch(()=>add(q('standar'),'p','Informasi terbaru dari server belum dapat dimuat. Konfirmasikan rincian kepada sekolah.'));
buka().catch(() => (msg.textContent = 'Survei dan hasil IKM belum dapat dimuat. Silakan coba kembali.'));
