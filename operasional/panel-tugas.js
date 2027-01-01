import { menu, render } from './tugas.mjs';
const scope = document.body.dataset.tugas,
  key = scope + '_session',
  api = 'https://api.sdn05tekarang.sch.id/';
const q = (id) => document.getElementById(id),
  main = document.querySelector('main'),
  nav = document.querySelector('nav');
const el = (parent, tag, text = '', props = {}) => {
  const { aksi, ...atribut } = props;
  const n = Object.assign(document.createElement(tag), { textContent: text }, atribut);
  if (aksi) n.dataset.aksi = aksi;
  parent.append(n);
  return n;
};
const field = (parent, label, key, type = 'text', value = '') => {
  const wrap = el(parent, 'label', label);
  const n = el(wrap, Array.isArray(type) ? 'select' : type === 'textarea' ? 'textarea' : 'input', '', {
    name: key,
  });
  if (Array.isArray(type)) for (const v of type) el(n, 'option', v, { value: v });
  else if (type !== 'textarea') n.type = type;
  if (type === 'checkbox') {n.checked=!!value;wrap.classList.add('pn-check-field');wrap.prepend(n);}
  else if (type === 'file') {
    wrap.classList.add('pn-file-field');
    const choice=el(wrap,'span','',{className:'pn-file-choice',ariaHidden:'true'});
    el(choice,'b','Pilih berkas');
    const name=el(choice,'span','Belum ada berkas dipilih');
    n.addEventListener('change',()=>{name.textContent=n.files.length===1?n.files[0].name:n.files.length?n.files.length+' berkas dipilih':'Belum ada berkas dipilih';});
  } else n.value = value ?? '';
  return n;
};
async function call(action, extra = {}, navigationSignal) {
  const timeout=AbortSignal.timeout(20000);
  let r;
  try {
    r=await fetch(api,{method:'POST',signal:navigationSignal?AbortSignal.any([timeout,navigationSignal]):timeout,
      body:JSON.stringify({action,scope,pin:sessionStorage[key],...extra})});
  } catch(e) {
    if(navigationSignal?.aborted) throw e;
    throw Error(timeout.aborted?'Waktu tunggu server habis. Coba lagi.':'Koneksi ke server gagal. Periksa jaringan.');
  }
  let j;
  try {j=await r.json();} catch {throw Error('Respons server tidak valid (HTTP '+r.status+').');}
  if(!r.ok||!j.ok)throw Error(j.error||'Layanan tidak tersedia (HTTP '+r.status+').');
  if(action==='laporan_simpan')window.pnNotifikasi?.(extra.terbit?'Ringkasan tersimpan dan diterbitkan di portal.':'Laporan berhasil disimpan secara privat.');
  else if(/_(?:simpan|terbit|pulihkan|tindak|atur)$/.test(action))window.pnNotifikasi?.();
  return j;
}
let widget,
  profil,
  seq = 0;
let navController;
const filters=new Map();
q('keluar').onclick = async () => {
  try {
    await call(scope + '_logout');
  } finally {
    sessionStorage.removeItem(key);
    location.reload();
  }
};
function buka(tabel, offset = 0, filter) {
  navController?.abort();
  const controller=navController=new AbortController();
  if(filter)filters.set(tabel,filter);
  const id = ++seq;
  const uiCall=(action,extra={})=>call(action,extra,/(?:_baca|_list|_riwayat|_ringkasan|_media|_tanda_tangan)$/.test(action)?controller.signal:undefined);
  for (const b of nav.children){const active=b.dataset.p===tabel;b.classList.toggle('on',active);if(active)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current');}
  const area = document.createElement('section');
  main.replaceChildren(area);
  area.className='pn-page';
  const head=el(area,'div','',{className:'pn-page-heading'});
  el(head,'h1',menu[tabel]);
  const status = el(head, 'div', 'Memuat…', { role: 'status',className:'pn-page-status' });
  const ulang = () => {
    if (seq === id) buka(tabel, offset);
  };
  const edit = profil.izin === 1;
  const ui = { area, status, tabel, offset, edit, el, field, call:uiCall, ulang };
  const onError=err=>{
    if(seq!==id||controller.signal.aborted)return;
    status.textContent=err.message;
    el(status,'button','Coba lagi',{aksi:'sekunder',onclick:ulang});
  };
  if(scope==='layanan'&&['ringkasan','standar','maklumat','qr'].includes(tabel))return import('./kelola-layanan.mjs').then(m=>m.kelola(ui)).catch(onError);
  if (tabel === 'skm')
    return import('./skm.mjs').then((m) => m.panelIKM(ui)).catch(onError);
  if (['humas', 'layanan'].includes(scope)) {
    const tahun = Number(new Date().toLocaleString('sv-SE', { timeZone: 'Asia/Jakarta' }).slice(0, 4));
    const tamu=scope==='layanan'&&['buku_tamu','btk','btkp'].includes(tabel);
    const fAktif=filters.get(tabel)||{tahun,bulan:0,cari:''};
    const bulanNama=['Semua bulan','Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember'];
    if(tamu){
      const bar=el(area,'div','',{className:'pn-tamu-filter'});
      const y=field(bar,'Tahun (kosong = semua)','tahun','number',fAktif.tahun||'');y.min=1900;y.max=2100;
      const m=field(bar,'Bulan','bulan',bulanNama,bulanNama[fAktif.bulan]);
      const c=field(bar,'Cari nama, asal atau keperluan','cari','search',fAktif.cari);c.maxLength=100;
      const apply=()=>{if(y.reportValidity())buka(tabel,0,{tahun:Number(y.value)||0,bulan:bulanNama.indexOf(m.value),cari:c.value.trim()});};
      el(bar,'button','Terapkan filter',{aksi:'sekunder',onclick:apply});
      c.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();apply();}};
    }
    async function muat(y) {
      const r = await uiCall('operasi_baca', { tabel, offset, ...(tamu?fAktif:{tahun:y}) });
      if(seq!==id)return;
      if (tabel === 'ringkasan') {
        const counts = Object.entries(r.data);
        status.textContent = counts.length ? 'Jumlah entri menurut jenis konten' : 'Ringkasan belum tersedia.';
        const grid = el(area, 'div', '', { className: 'pusat-metrik' });
        for (const [k, n] of counts) {
          const card = el(grid, 'button', '', { className: 'pusat-metrik-kartu', onclick: () => buka(k) });
          el(card, 'span', menu[k]);
          el(card, 'strong', String(n));
          el(card, 'small', 'Lihat daftar →');
        }
        return;
      }
      if (tabel === 'dokumentasi') {
        status.textContent = 'Media berita dan tayangan foto · ' + r.data.length + ' foto';
        if(!r.data.length)el(area,'p','Belum ada foto dalam dokumentasi.',{className:'pn-empty-note'});
        for (const x of r.data) {
          const item = el(area, 'article');
          el(item, 'p', x.asal + ' · ' + x.judul);
          if (/^https:\/\//.test(x.gambar)){
            const foto=src=>{const im=el(item,'img','',{alt:x.judul,src,loading:'lazy',width:240,referrerPolicy:'no-referrer'});im.style.maxWidth='100%';};
            if(x.publik!==0)foto(x.gambar);
            else if(edit){
              const b=el(item,'button','Lihat foto draf',{aksi:'pendukung'});
              b.onclick=async()=>{b.disabled=true;try{const r=await uiCall('operasi_media',{url:x.gambar});if(!/^data:image\/(png|jpeg|webp);base64,/.test(r.data))throw Error('Media tidak tersedia.');foto(r.data);b.remove();}catch(e){el(item,'p',e.message);b.disabled=false;}};
            }
          }
        }
        return;
      }
      status.textContent = r.n + ' entri' + (edit ? '' : ' · Pemantau');
      if (tabel === 'survei') {
        area.querySelector('article')?.remove();
        const box = el(area, 'article');
        el(
          box,
          'p',
          r.ikm
            ? 'IKM ' + r.ikm.indeks + ' · Mutu ' + r.ikm.mutu + ' · ' + r.ikm.jumlah + ' respons valid'
            : 'Belum ada respons valid.',
        );
        el(box, 'p', r.dilewati + ' respons tidak lengkap tidak dihitung.');
        r.ikm?.rata.forEach((n, i) => el(box, 'div', 'Unsur ' + (i + 1) + ' — ' + n));
        return;
      }
      if (!edit && scope === 'layanan') return;
      if(tamu&&edit){
        const btn=el(area,'button','Cetak buku tamu',{aksi:'sekunder',disabled:!r.n,onclick:async()=>{
          btn.disabled=true;
          let report;
          try{
            if(r.n>500)throw Error('Persempit filter menjadi maksimal 500 entri.');
            const rows=[], ids=new Set();
            for(let start=0;start<r.n;start+=20){
              const page=await uiCall('operasi_baca',{tabel,...fAktif,offset:start,cetak:true});
              if(page.cetak!==true||page.n!==r.n||page.rows.length!==Math.min(20,r.n-start))throw Error('Data berubah atau layanan cetak belum tersedia. Muat ulang.');
              for(const item of page.rows){if(ids.has(item.id))throw Error('Data berubah. Muat ulang.');ids.add(item.id);rows.push(item);}
            }
            if(seq!==id)return;
            report=el(main,'section','',{className:'pn-cetak-tamu'});
            el(report,'h2','SDN 05 Tekarang');
            el(report,'h3',menu[tabel]);
            el(report,'p','Periode: '+bulanNama[fAktif.bulan]+' · '+(fAktif.tahun||'Semua tahun')+(fAktif.cari?' · Pencarian: '+fAktif.cari:''));
            const table=el(report,'table'),head=el(el(table,'thead'),'tr');
            for(const label of ['No.','Tanggal','Nama','Asal / Jabatan','Keperluan / Hasil','Catatan petugas','Tanda tangan'])el(head,'th',label);
            const body=el(table,'tbody');
            rows.forEach((item,i)=>{
              const tr=el(body,'tr');
              for(const val of [i+1,item.created_at,item.nama,[item.asal,item.jabatan].filter(Boolean).join(' / '),[item.maksud,item.permasalahan,item.temuan,item.saran,item.tindak_lanjut].filter(Boolean).join(' · '),item.keterangan])el(tr,'td',String(val||'—'));
              const td=el(tr,'td');
              if(/^data:image\/(?:png|jpe?g|webp);base64,/.test(item.tandaTangan))el(td,'img','',{src:item.tandaTangan,alt:'Tanda tangan tamu'});
              else td.textContent=item.adaTandaTangan?'Tersimpan, tidak terbaca':'—';
            });
            await Promise.all([...report.querySelectorAll('img')].map(im=>im.decode().catch(()=>{im.replaceWith(document.createTextNode('Tidak terbaca'));})));
            if(seq!==id){report.remove();return;}
            document.body.dataset.cetakTamu='1';
            try{window.print();}finally{delete document.body.dataset.cetakTamu;report.remove();}
          }catch(e){report?.remove();if(seq===id)status.textContent=e.message;}
          finally{btn.disabled=false;}
        }});
      }
      const tambah=edit&&scope==='humas'?el(area,'button','Tambah',{className:'a pn-tambah-entri',aksi:'utama',onclick:()=>form({})}):null;
      const kosong=r.rows.length===0?el(area,'p',tamu?'Tidak ada kunjungan pada filter ini.':tabel==='pengaduan'?'Belum ada pengaduan.':'Belum ada entri. Gunakan Tambah untuk membuat entri baru.',{className:'pn-empty-note'}):null;
      if(kosong&&!tambah&&scope==='humas')kosong.textContent='Belum ada entri.';
      function form(row, kembali) {
        area.querySelector('form.pn-form-compact')?.remove();
        if(tambah)tambah.hidden=true;if(kosong)kosong.hidden=true;
        const f = el(area, 'form', '', { className:'pn-form-compact' });
        const first = area.querySelector('article');
        if (first) area.insertBefore(f, first);
        el(f,'h2',tamu?'Detail kunjungan':row.id?'Kelola entri':'Tambah entri');
        if(tamu){
          el(f,'p',[row.nama,row.created_at,row.asal,row.jabatan,row.permasalahan||row.maksud].filter(Boolean).join(' · '));
          el(f,'button','Kembali ke buku tamu',{type:'button',aksi:'sekunder',onclick:()=>{f.remove();kembali?.focus();}});
          el(f,'p','Catatan ini untuk dokumentasi petugas; data asli kunjungan tidak diubah.');
        }else el(f,'button','Batal',{type:'button',aksi:'sekunder',onclick:()=>{f.remove();if(tambah)tambah.hidden=false;if(kosong)kosong.hidden=false;(kembali||tambah)?.focus();}});
        const inputs = render({ ...ui, f, row });
        const save = el(f, 'button', 'Simpan', { type: 'submit', aksi:'utama' });
        const msg = el(f, 'p', '', { role: 'alert' });
        const id = row.id || crypto.randomUUID();
        f.onsubmit = async (e) => {
          e.preventDefault();
          save.disabled = true;
          try {
            const data = { id };
            for (const n of inputs) {
              if (n.type === 'file') {
                const file = n.files[0];
                if (!file) continue;
                if (file.size > 1000000) throw Error('Foto maksimal 1 MB.');
                data.foto = await new Promise((resolve, reject) => {
                  const reader = new FileReader();
                  reader.onload = () => resolve(reader.result);
                  reader.onerror = reject;
                  reader.readAsDataURL(file);
                });
              } else data[n.name] = n.type === 'checkbox' ? n.checked : n.value;
            }
            await call('operasi_simpan', { tabel, versi: row.versi || '', data });
            ulang();
          } catch (err) {
            msg.textContent = err.message;
          } finally {
            save.disabled = false;
          }
        };
        f.scrollIntoView({block:'start'});
      }
      for (const row of r.rows) {
        const box = el(area, 'article', '', {className:'pn-entri'});
        const isi = el(box, 'div', '', {className:'pn-entri-isi'});
        el(isi, 'strong', row.judul || row.tiket || row.nama || 'Entri');
        if (row.created_at || row.tanggal || row.status) {
          const meta = el(isi, 'div', '', {className:'pn-entri-meta'});
          for (const k of ['created_at','tanggal']) if(row[k]) el(meta,'span',row[k]);
          if (row.status) {
            const badge = el(meta,'span',row.status,{className:'pn-status'});
            badge.dataset.status = ['Terbit','Selesai'].includes(row.status) ? 'baik' :
              ['Diproses','Penting','Segera'].includes(row.status) ? 'proses' : 'netral';
          }
        }
        for (const k of [
          'isi',
          'asal',
          'maksud',
          'permasalahan',
          'temuan',
          'saran',
          'tindak_lanjut',
          'keterangan',
          'tanggapan',
        ])
          if (row[k]) el(isi, 'p', row[k]);
        const actions = edit ? el(box, 'div', '', {className:'pn-entri-aksi'}) : null;
        if(edit&&row.adaTandaTangan){
          const tombol=el(actions,'button','Lihat tanda tangan',{aksi:'pendukung'});
          tombol.onclick=async()=>{
            tombol.disabled=true;
            try{const r=await uiCall('operasi_tanda_tangan',{tabel,id:row.id});const im=el(isi,'img','',{src:r.data,alt:'Tanda tangan tamu'});im.style.maxWidth='160px';tombol.remove();}
            catch(e){tombol.textContent=e.message;tombol.disabled=false;}
          };
        }
        if(edit){const detail=el(actions,'button',tamu?'Detail':'Kelola',{className:'btn-ubah',aksi:'sekunder'});detail.onclick=()=>form(row,detail);}
        if (edit && scope === 'humas') {
          const btn = el(actions, 'button', 'Hapus', {className:'btn-hapus', aksi:'hapus'});
          btn.onclick = async () => {
            if (!confirm('Hapus “' + row.judul + '” dari daftar? Salinan internal disimpan.')) return;
            btn.disabled = true;
            try {
              await call('operasi_hapus', {
                tabel,
                versi: row.versi,
                data: { id: row.id },
                konfirmasi: true,
              });
              ulang();
            } catch (err) {
              el(box, 'p', err.message, { role: 'alert' });
              btn.disabled = false;
            }
          };
        }
      }
      if (offset) el(area, 'button', 'Sebelumnya', { className:'btn-ubah', onclick: () => buka(tabel, offset - 20) });
      if (offset + 20 < r.n) el(area, 'button', 'Berikutnya', { className:'btn-ubah', onclick: () => buka(tabel, offset + 20) });
    }
    if (tabel === 'survei') {
      const y = field(area, 'Tahun survei lama', 'tahun', 'number', tahun);
      y.onchange = () => muat(Number(y.value)).catch(onError);
    }
    muat(tahun).catch(onError);
  } else render(ui).catch(onError);
}
async function mulai() {
  if (sessionStorage[key]) {
    try {
      profil = await window.pnProfilTugas();
    } catch (err) {
      q('kmsg').textContent = err.message;
      sessionStorage.removeItem(key);
    }
    if (profil) {
      q('kunci').hidden = true;
      main.inert = false;
      window.dispatchEvent(new Event('pn-login-ok'));
      for (const [t, label] of Object.entries(menu)) {
        const b = el(nav, 'button', label, { onclick: () => buka(t) });
        b.dataset.p = t;
        window.pnIkonMenu(b,t);
      }
      return buka(Object.keys(menu)[0]);
    }
  }
  widget = await aksesWidget(scope, '#widget', api);
}
q('buka').closest('form').onsubmit = async (e) => {
  e.preventDefault();
  q('buka').disabled = true;
  try {
    sessionStorage[key] = await aksesMasuk(scope, q('kpin').value, widget, api);
    q('kpin').value = '';
    await mulai();
  } catch (err) {
    q('kmsg').textContent = err.message;
  } finally {
    q('buka').disabled = false;
  }
};
mulai().catch((err) => (q('kmsg').textContent = err.message));
