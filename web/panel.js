// Kerangka bersama Belutmetik dan Kelola Surat: login penuh, header, dan sidebar
(() => {
  const dash = document.getElementById('dash');
  // Tampilkan hanya setelah server mengonfirmasi penyimpanan. Tidak merebut fokus.
  let timerSimpan,notifikasi;
  window.pnNotifikasi=(pesan='Perubahan berhasil disimpan.')=>{
    if(!notifikasi){
      notifikasi=document.createElement('aside');notifikasi.className='pn-notif-simpan';
      const ikon=document.createElement('span');ikon.textContent='✓';ikon.className='pn-notif-ikon';ikon.setAttribute('aria-hidden','true');
      const isi=document.createElement('div');isi.setAttribute('role','status');isi.setAttribute('aria-atomic','true');
      const judul=document.createElement('strong');judul.textContent='Berhasil';
      const detail=document.createElement('span');detail.className='pn-notif-detail';isi.append(judul,detail);
      const tutup=document.createElement('button');tutup.type='button';tutup.textContent='×';tutup.setAttribute('aria-label','Tutup notifikasi');tutup.onclick=()=>{clearTimeout(timerSimpan);notifikasi.hidden=true;};
      notifikasi.append(ikon,isi,tutup);document.body.append(notifikasi);
    }
    clearTimeout(timerSimpan);notifikasi.hidden=false;notifikasi.querySelector('.pn-notif-detail').textContent=pesan;
    timerSimpan=setTimeout(()=>{notifikasi.hidden=true;},4200);
  };
  const situs = 'https://sdn05tekarang.sch.id/';
  const buat = (tag, kelas, html = '') => Object.assign(document.createElement(tag), { className: kelas, innerHTML: html });
  document.head.appendChild(buat('link', '')).setAttribute('href', 'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap');
  document.head.lastChild.rel = 'stylesheet';
  const logo = `<img src="${situs}img/logo.webp" alt="Logo SDN 05 Tekarang">`;
  const merek = (nama, ket) => buat('div', 'pn-merek', `${logo}<h2>${nama}</h2><p>${ket}</p>`);
  const ikonMenu={
    ringkas:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
    kode:'M4 4h16v16H4zM8 8h8M8 12h8M8 16h5',
    kw:'M5 3h14v18l-3-2-4 2-4-2-3 2zM8 8h8M8 12h8',
    input:'M12 5v14M5 12h14',barang:'M4 7l8-4 8 4v10l-8 4-8-4zM4 7l8 4 8-4M12 11v10',
    ruang:'M3 10l9-7 9 7v11H3zM9 21v-7h6v7',dokumen:'M6 3h8l4 4v14H6zM14 3v5h4M9 12h6M9 16h6',
    atur:'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM10 2h4l1 3 3 1 3 3-2 3 2 3-3 3-3 1-1 3h-4l-1-3-3-1-3-3 2-3-2-3 3-3 3-1z',
    manual:'M4 4h16v16H4zM8 8h8M8 12h8M8 16h4',buat:'M6 3h8l4 4v14H6zM14 3v5h4M9 15l6-6',masuk:'M4 15v5h16v-5M12 3v12m-5-5 5 5 5-5',
    keluar:'M4 15v5h16v-5M12 15V3m-5 5 5-5 5 5',arsip:'M3 4h18v5H3zM5 9v12h14V9M10 13h4',master:'M4 4h16v6H4zM4 14h16v6H4z'
  };
  // Satu katalog SVG garis untuk semua sidebar. Kunci mengikuti fungsi, bukan label.
  Object.assign(ikonMenu,{
    pantau:'M3 3h18v14H3zM8 21h8m-4-4v4M6 12h3l2-5 3 7 2-3h2',
    notifikasi:'M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4',
    evaluasi:'M9 4h6l1 2h4v15H4V6h4zM8 12l2 2 5-5M8 17h8',
    log:'M6 3h12v18H6zM9 7h6M9 11h6M9 15h6M9 19h4',
    keamanan:'M12 3l8 3v6c0 5-5 8-8 9-3-1-8-4-8-9V6zM8 12l3 3 5-6',
    cadangan:'M4 7a8 4 0 1 0 16 0 8 4 0 1 0-16 0M4 7v10a8 4 0 0 0 10 3.9M4 12a8 4 0 0 0 10 3.9M17 13v8m-3-3 3 3 3-3',
    kesehatan:'M3 12h4l3-7 4 14 3-7h4',
    personel:'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8m13 10v-2a4 4 0 0 0-3-4m-2-12a4 4 0 0 1 0 8',
    akun:'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8M19 8l3 2v4l-3 2-3-2v-4z',
    aplikasi:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
    impor:'M4 15v4a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-4M12 3v12m-5-5 5 5 5-5',
    berita:'M4 4h16v16H4zM8 8h8M8 12h8m-8 4h5',
    pengumuman:'M3 9h5l12-5v16L8 15H3zM8 15l2 6',
    kalender:'M3 6h18v15H3zM7 3v6m10-6v6M3 11h18',
    media:'M3 5h18v14H3zM3 16l5-5 4 4 3-3 6 6M16 9h.01',
    tamu:'M4 3h16v18H4zM8 3v18M12 7h5m-5 4h5m-5 4h3',
    pengaduan:'M3 4h18v13H9l-6 4zM8 9h8m-8 4h5',
    laporan:'M4 20V4m0 16h16M8 16v-5m5 5V7m5 9v-8',
    keuangan:'M3 5h16v14H3zM19 9h3v6h-6V9zM18 12h.01',
    rapor:'M4 3h16v18H4zM8 8h8m-8 4h8m-8 5 2 2 5-5',
    visi_misi:'M12 3v3m9 6h-3M12 21v-3M3 12h3M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10zM12 10v4m-2-2h4'
  });
  const aliasIkon=Object.freeze({ringkasan:'ringkas',dokumentasi:'media',slider:'media',buku_tamu:'tamu',btk:'tamu',btkp:'tamu',survei:'laporan',skm:'laporan',standar:'dokumen',maklumat:'dokumen',qr:'aplikasi',penerimaan:'keuangan',rkas:'dokumen',belanja:'impor','tab-layanan':'laporan','tab-berita':'berita','tab-umum':'pengumuman','tab-slider':'media','tab-kalender':'kalender','tab-profil':'dokumen','tab-dapodik':'impor','tab-personel':'personel','tab-link':'aplikasi','tab-akun':'akun','tab-sandi':'atur'});
  function pasangIkonMenu(button,key){
    const id=Object.hasOwn(aliasIkon,key)?aliasIkon[key]:key;
    if(!Object.hasOwn(ikonMenu,id)){console.warn('Ikon sidebar belum terdaftar:',key);return false;}
    const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
    for(const [name,value] of Object.entries({'aria-hidden':'true',focusable:'false',width:'19',height:'19',viewBox:'0 0 24 24',fill:'none',stroke:'currentColor','stroke-width':'1.7','stroke-linecap':'round','stroke-linejoin':'round'}))svg.setAttribute(name,value);
    const path=document.createElementNS('http://www.w3.org/2000/svg','path');path.setAttribute('d',ikonMenu[id]);svg.append(path);
    for(const old of button.querySelectorAll(':scope > svg'))old.remove();
    button.prepend(svg);button.dataset.ikon=id;return true;
  }
  window.pnIkonMenu=pasangIkonMenu;
  function tataMenu(menu,grup,key){
    for(const [judul,ids] of grup){
      const tombol=ids.map(id=>Array.from(menu.querySelectorAll('button')).find(b=>key(b)===id)).filter(Boolean);
      if(!tombol.length)continue;
      menu.append(buat('div','pn-kategori',judul),...tombol);
      for(const b of tombol)pasangIkonMenu(b,key(b));
    }
  }
  const sisi = menu => {
    const badan = buat('div', 'pn-badan'), aside = buat('aside', 'pn-sisi');
    menu.className = 'pn-menu';
    aside.append(menu);
    badan.append(aside);
    menu.addEventListener('click', e => {if(e.target.closest('button'))badan.classList.remove('buka');});
    const ikon = buat('button', 'pn-ikon', '☰');
    ikon.type = 'button';
    ikon.setAttribute('aria-label', 'Buka atau tutup menu');
    ikon.onclick = () => {
      if (matchMedia('(max-width:900px)').matches) {badan.classList.remove('tutup');return void badan.classList.toggle('buka');}
      const tutup = badan.classList.toggle('tutup');
      try { localStorage.setItem('pn_sisi', tutup ? 'tutup' : ''); } catch (e) {}
    };
    try { if (localStorage.getItem('pn_sisi')) badan.classList.add('tutup'); } catch (e) {}
    return { badan, ikon };
  };

  // header yang sama untuk kedua aplikasi; membuka portal sekaligus mengunci
  const kepala = (ikon, judul, ket, tombol) => {
    const atas = buat('div', 'pn-atas', `${logo}<div class="pn-judul"><b>${judul}</b><small>${ket}</small></div>`);
    const portal = buat('a', 'pn-tombol', 'Portal sekolah');
    portal.href = situs;
    portal.onclick = () => {
      try { ['sdn05_admin_pw', 'esurat_pin_sdn05tekarang', 'pin'].forEach(k => sessionStorage.removeItem(k)); } catch (e) {}
    };
    atas.prepend(ikon);
    atas.append(portal, ...tombol);
    return atas;
  };
  addEventListener('pageshow',e=>{if(e.persisted)location.reload();});

  const tugas=document.body.dataset.tugas;
  const namaTugas={humas:'Kelola Humas',layanan:'Pelayanan Publik',bos:'Kelola BOS',mutu:'Kelola Mutu'}[tugas];
  const aset = document.getElementById('kunci');
  if (aset) {
    const form = aset.firstElementChild;
    form.className = 'pn-form';
    aset.classList.add('pn-masuk');
    aset.prepend(merek(namaTugas||'Kelola BMD', namaTugas?'SDN 05 Tekarang':'SDN 05 Tekarang · Barang Milik Daerah, KIB, dan KIR'));
    document.body.classList.add('pn-admin');
    const keluar = document.getElementById('keluar');
    keluar.className = 'pn-tombol pn-keluar';
    keluar.textContent = 'Keluar';
    const nav = document.querySelector('nav'), main = document.querySelector('main');
    tataMenu(nav,[['Data Aset',['ringkas','kode','barang']],['Pengelolaan',['kw','input','ruang']],['Dokumen & Sistem',['dokumen','atur']]],b=>b.dataset.p);
    const { badan, ikon } = sisi(nav);
    main.classList.add('pn-isi');
    badan.append(main);
    const atas = kepala(ikon, namaTugas||'Kelola BMD', namaTugas?'SDN 05 Tekarang':'SDN 05 Tekarang · Barang Milik Daerah', [keluar]);
    atas.querySelector('.pn-judul').append(document.getElementById('sync'));
    document.querySelector('.pita')?.remove();
    document.querySelector('header').replaceWith(buat('div', 'pn-pita', '<span>Ekosistem SDN 05 Tekarang</span>'), atas, badan);
  } else if (dash) {
    const login = document.getElementById('login');
    const form = buat('div', 'pn-form');
    form.append(...login.childNodes);
    login.className='pn-masuk';
    login.append(merek('Panel Pengelola', 'SDN 05 Tekarang · Berita, pengumuman, kalender, dan layanan'), form);
    document.body.classList.add('pn-admin');
    const keluar = document.getElementById('keluar');
    keluar.className = 'pn-tombol pn-keluar';
    const menuAdmin=dash.querySelector('.tab-menu-admin');
    for(const b of menuAdmin.querySelectorAll('button[data-tab]'))pasangIkonMenu(b,b.dataset.tab);
    const { badan, ikon } = sisi(menuAdmin);
    const isi = buat('div', 'pn-isi');
    isi.append(...dash.querySelectorAll(':scope > .panel-tab'));
    badan.append(isi);
    dash.querySelectorAll(':scope > h1, :scope > p, :scope > .kop-sekolah').forEach(x => x.remove());
    dash.prepend(buat('div', 'pn-pita', '<span>Ekosistem SDN 05 Tekarang</span>'),
      kepala(ikon, 'Panel Pengelola SDN 05 Tekarang', 'Berita, Pengumuman, Kalender &amp; Layanan', [keluar]), badan);
  } else {
    document.body.classList.add('pn-admin');
    const kunci = document.getElementById('layar-kunci-pin');
    const form = kunci.querySelector('form');
    form.className='pn-form';
    kunci.className='pn-masuk'+(kunci.classList.contains('hidden')?' hidden':'');
    kunci.prepend(merek('Kelola Surat', 'SDN 05 Tekarang · Tata naskah dinas, agenda surat, dan arsip digital'));
    const header = document.querySelector('header'), main = document.querySelector('main');
    const menu = document.getElementById('tab-btn-buat').parentElement, lama = menu.parentElement;
    tataMenu(menu,[['Persuratan',['buat','masuk','keluar','arsip','manual']],['Data & Sistem',['master','atur']]],b=>b.id.replace('tab-btn-',''));
    const { badan, ikon } = sisi(menu);
    lama.remove();
    const segar = header.querySelector('[onclick="muatDataAwal()"]');
    const kunciBtn = document.getElementById('btn-kunci-aplikasi');
    segar.className = 'pn-tombol';
    segar.setAttribute('aria-label','Segarkan');
    kunciBtn.className = 'pn-tombol pn-keluar' + (kunciBtn.classList.contains('hidden') ? ' hidden' : '');
    kunciBtn.textContent = 'Keluar';
    const pita = header.previousElementSibling;
    header.replaceWith(kepala(ikon, 'Kelola Surat', 'Tata Naskah Dinas, Agenda Surat &amp; Arsip Digital', [segar, kunciBtn]));
    pita.replaceWith(buat('div', 'pn-pita', '<span>Ekosistem SDN 05 Tekarang</span><span>Permendagri 83/2022 (400.3.5)</span>'));
    main.before(badan);
    main.classList.add('pn-isi');
    badan.append(main);
  }

  // kedua login dibuat sama persis: teks, ukuran, dan posisi
  const f = document.querySelector('.pn-form');
  const judul = f.querySelector('h1'), label = f.querySelector('label');
  judul.previousElementSibling?.classList.add('pn-label');
  judul.nextElementSibling.classList.add('pn-ket');
  if(dash)f.querySelector('label[for=pw]').textContent='Kata Sandi Super Admin';else{const pass=f.querySelector('label[for="'+(aset?'kpin':'input-pin-sekolah')+'"]');if(pass)pass.textContent='Kata sandi';}
  const bmd = !!aset;
  let nota = dash || bmd ? null : f.lastElementChild;
  if (dash || bmd) f.append(nota = buat('div', ''));
  nota.classList.add('pn-nota');
  nota.textContent = namaTugas ? 'Khusus pegawai berizin.' : bmd ? 'Halaman ini khusus untuk pengelola barang.' : dash ? 'Khusus Super Admin.' : 'Surat ber-QR tetap bisa dicek publik tanpa kunci.';
  f.querySelector('.pn-ket').textContent = namaTugas ? 'Masuk dengan akun pegawai.' : bmd ? 'Masuk dengan akun pegawai untuk mengelola barang.' : dash ? 'Super Admin — masukkan kata sandi untuk mengelola ekosistem sekolah.' : 'Masuk dengan akun pegawai untuk mengelola surat.';

  const lupa=buat('p','pn-lupa','Lupa kata sandi? Hubungi admin sekolah.');
  if(!dash)nota.before(lupa);
  const scope=tugas|| (dash?'admin':aset?'bmd':'surat'),sessionKey=tugas?tugas+'_session':dash?'sdn05_admin_session':aset?'bmd_session':'esurat_session_sdn05tekarang';
  const apiProfil=async(action,d={})=>{const r=await fetch('https://api.sdn05tekarang.sch.id/',{method:'POST',cache:'no-store',signal:AbortSignal.timeout(15000),body:JSON.stringify({action,scope,pin:sessionStorage.getItem(sessionKey),...d})});if(!r.ok)throw Error('Layanan tidak tersedia (HTTP '+r.status+').');const j=await r.json();if(!j.ok)throw Error(j.error||'Permintaan gagal.');return j;};
  const svgUser='<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><circle cx="12" cy="8" r="4"/><path d="M4 21v-2a8 8 0 0 1 16 0v2"/></svg>';
  const profileButton=buat('button','pn-profil-btn',svgUser);profileButton.type='button';profileButton.setAttribute('aria-label','Menu akun');profileButton.title='Menu akun';profileButton.setAttribute('aria-expanded','false');profileButton.setAttribute('aria-controls','pn-akun-menu');
  const akun=buat('div','pn-akun'),akunMenu=buat('div','pn-akun-menu'),profilItem=buat('button','pn-buka-profil',svgUser+'<span>Profil</span>');akunMenu.id='pn-akun-menu';akunMenu.hidden=true;profilItem.type='button';akunMenu.append(profilItem);akun.append(profileButton,akunMenu);
  const tutupMenuAkun=(focus=false)=>{akunMenu.hidden=true;profileButton.setAttribute('aria-expanded','false');if(focus)profileButton.focus();};
  const dialog=buat('dialog','pn-profil','<div class="pn-profil-head"><h2>Profil akun</h2><button type="button" class="pn-tombol pn-tutup-profil" data-aksi="sekunder">Tutup</button></div><div class="pn-profil-info"><span class="pn-avatar">'+svgUser+'</span><div><b class="pn-nama">Memuat profil…</b><p class="pn-jabatan"></p><p class="pn-identitas"></p><p class="pn-peran"></p></div></div><form class="pn-username-form" hidden><h3>Nama pengguna</h3><label>Nama pengguna<input name="username" maxlength="30" minlength="3" autocapitalize="none" autocomplete="off" required></label><p class="pn-profil-note">3–30 karakter, diawali huruf. Nama pengguna dapat digunakan sebagai alternatif NIP atau NUPTK.</p><button type="submit" class="pn-save" data-aksi="utama">Simpan nama pengguna</button><p class="pn-msg" role="status"></p></form><h3>Ganti kata sandi</h3><p class="pn-profil-note pn-min-sandi">Minimal 8 karakter. Setelah diubah, masuk kembali dengan kata sandi baru.</p><form class="pn-sandi-form"><div class="pn-sandi-grid"><label>Kata sandi saat ini<input name="password_lama" type="password" autocomplete="current-password" required></label><label>Kata sandi baru<input name="password_baru" type="password" autocomplete="new-password" minlength="8" maxlength="1024" required></label><label>Konfirmasi kata sandi<input name="konfirmasi" type="password" autocomplete="new-password" minlength="8" maxlength="1024" required></label></div><button type="submit" class="pn-save" data-aksi="utama">Simpan kata sandi</button><p class="pn-msg" role="status"></p></form>');
  const logout=document.getElementById(scope==='surat'?'btn-kunci-aplikasi':'keluar');
  if(logout){
    logout.type='button';
    logout.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M10 17l5-5-5-5m5 5H3m9-9h7a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-7"/></svg><span>Keluar</span>';
    logout.addEventListener('click',()=>{tutupMenuAkun();if(dialog.open)dialog.close();},{capture:true});
    akunMenu.append(logout);
  }
  const pindah=buat('div','pn-pindah','<button class="pn-pindah-toggle" type="button" aria-expanded="false" aria-controls="pn-pindah-list"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg> Aplikasi</button><div id="pn-pindah-list" class="pn-pindah-menu" hidden></div>');pindah.hidden=true;
  const pindahButton=pindah.querySelector('button'),pindahList=pindah.querySelector('.pn-pindah-menu');
  const setPindah=(open,focus=false)=>{pindahList.hidden=!open;pindahButton.setAttribute('aria-expanded',String(open));if(open)tutupMenuAkun();if(focus)pindahButton.focus();};
  pindahButton.onclick=()=>setPindah(pindahList.hidden);
  document.body.append(dialog);document.querySelector('.pn-atas')?.append(pindah,akun);
  document.addEventListener('click',e=>{if(!pindah.contains(e.target))setPindah(false);if(!akun.contains(e.target))tutupMenuAkun();});
  akun.addEventListener('keydown',e=>{if(e.key==='Escape'&&!akunMenu.hidden){e.preventDefault();tutupMenuAkun(true);}});
  pindah.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();setPindah(false,true);}});
  const usernameForm=dialog.querySelector('.pn-username-form'),sandiForm=dialog.querySelector('.pn-sandi-form');
  usernameForm.onsubmit=async e=>{e.preventDefault();const btn=usernameForm.querySelector('button'),msg=usernameForm.querySelector('.pn-msg');btn.disabled=true;try{await apiProfil('akun_username',{username:usernameForm.elements.username.value});await muatProfil();msg.textContent='Nama pengguna tersimpan.';}catch(x){msg.textContent=x.message;}finally{btn.disabled=false;}};
  const setFoto=(node,url)=>{node.innerHTML=svgUser;if(!url||!/^https:\/\//.test(url))return;const img=document.createElement('img');img.src=url;img.alt='';img.onerror=()=>{node.innerHTML=svgUser;};node.replaceChildren(img);};
  async function muatProfil(data){const j=data||await apiProfil('akun_profil'),x=j.profil;dialog.querySelector('.pn-nama').textContent=x.nama;dialog.querySelector('.pn-jabatan').textContent=x.jabatan;dialog.querySelector('.pn-identitas').textContent=[x.login,x.username?'@'+x.username:''].filter(Boolean).join(' · ');usernameForm.hidden=!x.pribadi;sandiForm.hidden=!!x.superAdmin&&scope!=='admin';
    {const badge=document.getElementById('pn-peran-aktif')||buat('span','pn-peran-menu');badge.id='pn-peran-aktif';badge.textContent=x.superAdmin?'Super Admin':x.izin===2?'Pemantau':'Pengelola';akunMenu.prepend(badge);}const min=x.pribadi?6:8;sandiForm.elements.password_baru.minLength=min;sandiForm.elements.konfirmasi.minLength=min;dialog.querySelector('.pn-min-sandi').textContent='Minimal '+min+' karakter. Setelah diubah, masuk kembali dengan kata sandi baru.';usernameForm.elements.username.value=x.username||'';const apps=x.aplikasi||[],menu=pindah.querySelector('.pn-pindah-menu');menu.replaceChildren();for(const app of apps){if(app.kode===scope)continue;const link=buat('a','');const info={admin:['Belutmetik','atur'],surat:['Kelola Surat','dokumen'],bmd:['Kelola BMD','barang'],bos:['Kelola BOS','keuangan'],humas:['Kelola Humas','pengumuman'],mutu:['Kelola Mutu','rapor'],layanan:['Pelayanan Publik','tamu']}[app.kode];link.textContent=info?.[0]||app.nama;link.href=app.url;pasangIkonMenu(link,app.ikon&&Object.hasOwn(ikonMenu,app.ikon)?app.ikon:info?.[1]||'aplikasi');link.onclick=async ev=>{ev.preventDefault();if(pindah.dataset.busy)return;pindah.dataset.busy='1';try{if(window.siapGantiSandi)await window.siapGantiSandi();const r=await apiProfil('akun_pindah',{tujuan:app.kode});sessionStorage.removeItem(sessionKey);const u=new URL(r.verifikasi||app.url);u.hash=(r.verifikasi?'verifikasi=':'pindah=')+r.kode;location.replace(u.href);}catch(e){alert(e.message);delete pindah.dataset.busy;}};menu.append(link);}pindah.hidden=apps.length<2||!menu.children.length;dialog.querySelector('.pn-peran').textContent=x.peran.join(' · ');setFoto(dialog.querySelector('.pn-avatar'),x.foto);setFoto(profileButton,x.foto);}
  profileButton.onclick=()=>{if(!akunMenu.hidden){tutupMenuAkun();return;}setPindah(false);akunMenu.hidden=false;profileButton.setAttribute('aria-expanded','true');};
  profilItem.onclick=()=>{tutupMenuAkun();dialog.showModal();const token=sessionStorage.getItem(sessionKey);if(token!==profilTerakhir||!profilTerakhir){muatProfil().catch(e=>{dialog.querySelector('.pn-nama').textContent=e.message;});}};
  dialog.querySelector('.pn-tutup-profil').onclick=()=>dialog.close();
  dialog.addEventListener('close',()=>{profileButton.focus();sandiForm.reset();dialog.querySelectorAll('.pn-msg').forEach(x=>x.textContent='');});
  sandiForm.onsubmit=async e=>{e.preventDefault();const form=e.target,btn=form.querySelector('button'),msg=form.querySelector('.pn-msg'),d=Object.fromEntries(new FormData(form));if(d.password_baru!==d.konfirmasi||d.password_baru===d.password_lama||d.password_baru.trim()!==d.password_baru){msg.textContent='Konfirmasi harus sama dan kata sandi baru harus berbeda.';return;}btn.disabled=true;try{if(window.siapGantiSandi)await window.siapGantiSandi();await apiProfil('akun_sandi',d);form.reset();sessionStorage.setItem('pn_sandi_sukses','1');sessionStorage.removeItem(sessionKey);location.reload();}catch(x){msg.textContent=x.message;}finally{btn.disabled=false;}};
  const overlay=dash?document.getElementById('login'):aset?aset:document.getElementById('layar-kunci-pin');
  if(!dash&&sessionStorage.getItem('pn_kode_pindah')){
    const field=document.getElementById('login-nip'),kode=sessionStorage.getItem('pn_kode_pindah'),pass=document.getElementById(bmd?'kpin':'input-pin-sekolah'),submit=document.getElementById(bmd?'buka':'btn-buka-pin'),layar=f.closest('.pn-masuk'),fieldLabel=f.querySelector('label[for="login-nip"]'),passLabel=f.querySelector('label[for="'+pass.id+'"]'),ket=f.querySelector('.pn-ket'),tag=f.querySelector('.pn-label');
    const old={judul:judul.textContent,ket:ket.textContent,tag:tag.textContent,submit:submit.textContent,pass:passLabel.textContent};
    const ident=buat('div','pn-konfirmasi-ident','<span class="pn-konfirmasi-avatar">'+svgUser+'</span><b>Memeriksa akun…</b><span class="pn-konfirmasi-user"></span>');
    const other=buat('a','pn-konfirmasi-lain','Gunakan akun lain');other.href='#';
    const error=buat('p','pn-konfirmasi-error','');error.setAttribute('role','status');
    layar.classList.add('pn-konfirmasi');field.hidden=true;fieldLabel.hidden=true;field.readOnly=true;passLabel.before(ident);submit.after(other,error);tag.textContent='PINDAH APLIKASI';judul.textContent=namaTugas||(bmd?'Kelola BMD':'Kelola Surat');ket.textContent='SDN 05 Tekarang';passLabel.textContent='Kata sandi';submit.textContent='Lanjutkan';submit.disabled=true;
    let selesai=false;
    const reset=()=>{if(selesai)return;selesai=true;sessionStorage.removeItem('pn_kode_pindah');layar.classList.remove('pn-konfirmasi');field.hidden=false;fieldLabel.hidden=false;field.readOnly=false;field.value='';pass.value='';ident.remove();other.remove();error.remove();tag.textContent=old.tag;judul.textContent=old.judul;ket.textContent=old.ket;submit.textContent=old.submit;passLabel.textContent=old.pass;submit.disabled=false;};
    other.onclick=ev=>{ev.preventDefault();reset();field.focus();};
    apiProfil('akun_pindah_info',{kode}).then(j=>{if(sessionStorage.getItem('pn_kode_pindah')!==kode)return;field.value=j.username;ident.querySelector('b').textContent=j.nama;ident.querySelector('.pn-konfirmasi-user').textContent=j.username;submit.disabled=false;pass.focus();}).catch(e=>{if(sessionStorage.getItem('pn_kode_pindah')!==kode)return;if(/^Kode pindah (berakhir|tidak valid)/i.test(e.message)){reset();const pesan=buat('p','pn-konfirmasi-error','Kode pindah berakhir. Silakan masuk kembali.');pesan.setAttribute('role','status');submit.after(pesan);field.focus();}else{ident.querySelector('b').textContent='Pemeriksaan akun gagal';error.textContent='Periksa koneksi, muat ulang halaman, atau pilih Gunakan akun lain.';}});
    window.addEventListener('pn-login-ok',reset,{once:true});
    window.addEventListener('pn-pindah-invalid',()=>{reset();field.focus();},{once:true});
  }
  let profilMemuat=false,profilTerakhir='';
  const cobaProfil=()=>{const token=sessionStorage.getItem(sessionKey);if(!token){pindah.hidden=true;profilTerakhir='';return;}if(profilMemuat||token===profilTerakhir)return;profilMemuat=true;muatProfil().then(()=>{profilTerakhir=token;}).catch(()=>{pindah.hidden=true;profilTerakhir='';}).finally(()=>{profilMemuat=false;});};
  window.addEventListener('pn-login-ok',cobaProfil);
  if(tugas)window.pnProfilTugas=async()=>{const token=sessionStorage.getItem(sessionKey);const j=await apiProfil('akun_profil');await muatProfil(j);profilTerakhir=token;return j.profil;};else cobaProfil();
  if(sessionStorage.getItem('pn_sandi_sukses')){
    sessionStorage.removeItem('pn_sandi_sukses');
    const notice=buat('p','pn-sandi-sukses','Kata sandi berhasil diperbarui. Silakan masuk kembali dengan kata sandi baru.');
    notice.setAttribute('role','status');
    f.querySelector('.pn-ket')?.after(notice);
  }

  const daftarTabel=new Map();
  function buatPager(tabel){
    if(tabel.id==='kt'||tabel.closest('#kertas')||tabel.dataset.noPager!==undefined)return;
    const wrap=tabel.closest('.sc,.tb,.overflow-x-auto')||tabel, key=wrap===tabel?tabel:wrap;
    const lama=daftarTabel.get(key);
    if(lama){lama.tabel=tabel;lama.update();return;}
    const bar=buat('div','pn-pager','<label>Tampilkan <select aria-label="Jumlah baris per halaman"><option>5</option><option selected>10</option><option>50</option><option>100</option><option value="all">Semua</option></select></label><span class="pn-page-info" role="status"></span><div class="pn-page-nav"><button type="button" aria-label="Halaman sebelumnya">‹</button><span></span><button type="button" aria-label="Halaman berikutnya">›</button></div>');
    wrap.before(bar);const sel=bar.querySelector('select'),info=bar.querySelector('.pn-page-info'),[prev,next]=bar.querySelectorAll('button'),pos=bar.querySelector('.pn-page-nav span');
    let page=0,signature=[];
    const state={tabel,bar,update(){
      const all=Array.from(state.tabel.rows),header=all.find(r=>r.cells.length&&Array.from(r.cells).every(c=>c.tagName==='TH'));
      const cols=header?.cells.length||Math.max(0,...all.map(r=>r.cells.length));
      const no=header?Array.from(header.cells).findIndex(c=>/^no\.?$/i.test(c.textContent.trim())):-1;
      if(no>=0){header.cells[no].classList.add('pn-no');all.forEach(r=>{if(r.cells.length===cols)r.cells[no].classList.add('pn-no');});}
      const rows=all.filter(r=>r!==header&&r.parentElement.tagName!=='THEAD'&&r.parentElement.tagName!=='TFOOT'&&r.cells.length>1&&!r.hidden&&r.style.display!=='none'&&!r.classList.contains('hidden'));
      if(rows.length!==signature.length||rows.some((r,i)=>r!==signature[i])){if(rows.length!==signature.length)page=0;signature=rows;}
      const size=sel.value==='all'?Math.max(1,rows.length):Number(sel.value),pages=Math.max(1,Math.ceil(rows.length/size));page=Math.min(page,pages-1);
      const visible=new Set(rows.slice(page*size,(page+1)*size));const eligible=new Set(rows);
      for(const row of all)row.classList.toggle('pn-page-hidden',eligible.has(row)&&!visible.has(row));
      info.textContent=rows.length?(page*size+1)+'–'+Math.min((page+1)*size,rows.length)+' dari '+rows.length:'0 data';
      pos.textContent=(page+1)+' / '+pages;prev.disabled=page===0;next.disabled=page>=pages-1;bar.hidden=!header&&!rows.length;
    }};
    sel.onchange=()=>{page=0;state.update();};prev.onclick=()=>{page=Math.max(0,page-1);state.update();};next.onclick=()=>{page++;state.update();};
    daftarTabel.set(key,state);state.update();
  }
  const area=document.querySelector('.pn-isi');
  if(area){
    let dijadwal=false;
    const scan=()=>{dijadwal=false;pengawas.disconnect();try{for(const [key,state] of daftarTabel){if(!key.isConnected||!state.tabel.isConnected){state.bar.remove();daftarTabel.delete(key);}}
      area.querySelectorAll('table').forEach(buatPager);}finally{pengawas.observe(area,opsi);}};
    const jadwal=()=>{if(!dijadwal){dijadwal=true;requestAnimationFrame(scan);}};
    const opsi={subtree:true,childList:true,attributes:true,attributeFilter:['hidden','style']};
    const pengawas=new MutationObserver(records=>{if(records.some(m=>m.type==='attributes'?m.target.matches('tr'):m.target.closest?.('table')||[...m.addedNodes,...m.removedNodes].some(n=>n.nodeType===1&&(n.matches('table,tbody,tr')||n.querySelector('table')))))jadwal();});
    scan();
  }

  // tombol < > pada pilihan bulan di panel kalender
  const bulan = document.getElementById('saring-bulan');
  if (bulan) [['‹', -1, 'beforebegin', 'Bulan sebelumnya'], ['›', 1, 'afterend', 'Bulan berikutnya']].forEach(([tanda, arah, letak, nama]) => {
    const t = buat('button', 'pn-bulan', tanda);
    t.type = 'button';
    t.setAttribute('aria-label', nama);
    t.onclick = () => {
      const i = bulan.selectedIndex + arah;
      if (i >= 0 && i < bulan.options.length) { bulan.selectedIndex = i; bulan.dispatchEvent(new Event('change',{bubbles:true})); }
    };
    bulan.insertAdjacentElement(letak, t);
  });
})();
