/* =====================================================================
   PUSAT LAYOUT (HEADER, MENU NAVIGASI & FOOTER) — SDN 05 TEKARANG
   (Ubah struktur menu atau tampilan header/footer cukup di file ini)
   ===================================================================== */

(function () {
  const MENU_PORTAL = [
    { id: 'beranda', label: 'Beranda', labelMobile: 'Beranda', href: 'index.html' },
    { id: 'profil', label: 'Profil', labelMobile: 'Profil Sekolah', href: 'profil.html' },
    { id: 'berita', label: 'Berita', labelMobile: 'Berita & Media Sosial', href: 'berita.html' },
    { id: 'pengumuman', label: 'Pengumuman', labelMobile: 'Pengumuman', href: 'pengumuman.html' },
    { id: 'kalender', label: 'Kalender', labelMobile: 'Kalender Pendidikan', href: 'kalender.html' },
    { id: 'layanan', label: 'Layanan Digital', labelMobile: 'Layanan Digital', href: 'layanan.html' },
    { id: 'transparansi', label: 'Transparansi', labelMobile: 'Transparansi', href: 'transparansi.html' },
    { id: 'kontak', label: 'Kontak', labelMobile: 'Kontak & Lokasi', href: 'kontak.html' }
  ];

  function sinkronIdentitas(d) {
    document.querySelectorAll('[data-sekolah-teks]').forEach(n=>{n.textContent=d[n.dataset.sekolahTeks]??'';});
    document.querySelectorAll('[data-sekolah-logo]').forEach(n=>{n.alt='Logo '+d.namaSekolah;});
    document.querySelectorAll('[data-sekolah-akreditasi]').forEach(n=>{n.textContent='NPSN: '+d.npsn+' · Terakreditasi '+d.nilaiAkreditasi;});
    document.querySelectorAll('[data-sekolah-hakcipta]').forEach(n=>{n.textContent='© 2026 '+d.namaSekolah+' · '+d.lokasiSingkat;});
    document.querySelectorAll('[data-sekolah-sosial]').forEach(n=>{const k=n.dataset.sekolahSosial, url=d['link'+k];n.hidden=!url;if(url)n.href=url;else n.removeAttribute('href');if(n.hasAttribute('data-sekolah-handle'))n.textContent=k+(d['handle'+k]?' ('+d['handle'+k]+')':'');});
  }
  function renderHeader(d, halamanAktif) {
    const slotHeader = document.getElementById('slot-header');
    if (!slotHeader) return;

    const tombolDesktop = MENU_PORTAL.map(item => {
      const aktif = item.id === halamanAktif;
      const kelas = aktif
        ? 'bg-tema text-white shadow-xs'
        : 'text-slate-700 hover:bg-slate-100';
      return `<a href="${item.href}" class="px-3 py-1 rounded-full text-xs font-semibold transition ${kelas}"${aktif ? ' aria-current="page"' : ''}>${item.label}</a>`;
    }).join('');

    const tombolMobile = MENU_PORTAL.map(item => {
      const aktif = item.id === halamanAktif;
      const kelas = aktif
        ? 'bg-tema text-white shadow-xs'
        : 'text-slate-700 hover:bg-slate-100';
      return `<a href="${item.href}" class="w-full text-left px-3.5 py-3 rounded-xl text-xs font-semibold block transition ${kelas}"${aktif ? ' aria-current="page"' : ''}>${item.labelMobile}</a>`;
    }).join('');

    const menuAplikasi = (jenis) => '<div class="portal-aplikasi-menu" data-aplikasi-menu="'+jenis+'" hidden><button type="button" class="portal-aplikasi-toggle" aria-expanded="false" aria-controls="portal-aplikasi-'+jenis+'"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z"/></svg>Aplikasi</button><div id="portal-aplikasi-'+jenis+'" class="portal-aplikasi-daftar" hidden></div></div>';
    slotHeader.outerHTML = `
      <!-- 1. PITA IDENTITAS ATAS (UKURAN NORMAL) -->
      <div class="bg-tema text-white text-xs border-b-2 border-amber-400/80">
        <div class="portal-ribbon max-w-6xl mx-auto px-4 flex items-center justify-between gap-2">
          <div class="flex items-center gap-1.5 min-w-0">
            <span class="inline-flex items-center gap-1.5 font-medium truncate">
              <svg class="w-3.5 h-3.5 shrink-0 text-amber-300" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"/><path stroke-linecap="round" stroke-linejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"/></svg>
              <span class="truncate" data-sekolah-teks="lokasiSingkat">${d.lokasiSingkat}</span>
            </span>
          </div>
          <div class="hidden sm:flex items-center gap-2.5 text-xs opacity-95 shrink-0">
            <a data-sekolah-sosial="Facebook" href="${d.linkFacebook}" target="_blank" rel="noopener" class="hover:underline font-medium">Facebook</a>
            <span class="opacity-50">•</span>
            <a data-sekolah-sosial="Instagram" href="${d.linkInstagram}" target="_blank" rel="noopener" class="hover:underline font-medium">Instagram</a>
            <span class="opacity-50">•</span>
            <a data-sekolah-sosial="YouTube" href="${d.linkYouTube}" target="_blank" rel="noopener" class="hover:underline font-medium">YouTube</a>
          </div>
        </div>
      </div>

      <!-- 2. HEADER & NAVIGASI UTAMA (PUTIH RAMPING / COMPACT) -->
      <header id="main-header" class="bg-white/95 backdrop-blur-md border-b border-slate-200 sticky top-0 z-50 transition-shadow duration-200 shadow-xs">
        <div class="max-w-6xl mx-auto px-4 h-12 flex items-center justify-between gap-3">
          <a href="index.html" class="flex items-center gap-2 group min-w-0">
            <div class="w-7 h-7 sm:w-8 sm:h-8 flex items-center justify-center shrink-0">
              <img src="img/logo.webp" data-sekolah-logo alt="Logo ${d.namaSekolah}" class="w-full h-full object-contain"
                   onload="perbaruiFavicon(this.src)"
                   onerror="cobaGambarLain(this, ['logo.png','logo.jpg','logo.jpeg','img/logo.webp','Logo.png','LOGO.PNG','logo.JPG','logo.JPEG'], () => { this.style.display='none'; this.nextElementSibling.style.display='flex'; });">
              <div class="hidden w-full h-full items-center justify-center text-tema font-extrabold text-xs">
                SD
              </div>
            </div>
            <div class="min-w-0">
              <div data-sekolah-teks="namaSekolah" class="font-extrabold text-slate-900 text-xs sm:text-sm leading-tight truncate group-hover-text-tema transition">
                ${d.namaSekolah}
              </div>
              <div data-sekolah-teks="subjudul" class="text-[10px] sm:text-[11px] text-slate-500 font-medium truncate leading-tight">
                ${d.subjudul}
              </div>
            </div>
          </a>

          <!-- Menu Desktop -->
          <nav class="hidden md:flex items-center gap-1" aria-label="Navigasi Utama">
            ${tombolDesktop}
            ${menuAplikasi('desktop')}
          </nav>

          <!-- Tombol Menu Mobile -->
          <button id="btn-menu-mobile" onclick="toggleMenuMobile()" aria-label="Buka Menu" aria-expanded="false" aria-controls="menu-mobile" class="md:hidden w-10 h-10 flex items-center justify-center rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 active:scale-95 transition cursor-pointer shrink-0">
            <svg id="ikon-buka" class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M4 6h16M4 12h16M4 18h16"/></svg>
            <svg id="ikon-tutup" class="w-5 h-5 hidden" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12"/></svg>
          </button>
        </div>

        <!-- Dropdown Menu Mobile -->
        <div id="menu-mobile" class="hidden md:hidden bg-white border-t border-slate-100 px-4 py-2 space-y-1 shadow-lg">
          ${tombolMobile}
          ${menuAplikasi('mobile')}
        </div>
      </header>
    `;

    window.addEventListener('scroll', () => {
      const headerEl = document.getElementById('main-header');
      if (!headerEl) return;
      if (window.scrollY > 12) {
        headerEl.classList.add('shadow-md');
      } else {
        headerEl.classList.remove('shadow-md');
      }
    }, { passive: true });
  }

  function renderFooter(d) {
    const slotFooter = document.getElementById('slot-footer');
    if (!slotFooter) return;

    const daftarLinkFooter = MENU_PORTAL.map(item => `
      <li><a href="${item.href}" class="hover:text-white transition">${item.labelMobile}</a></li>
    `).join('');

    slotFooter.innerHTML = `
      <footer class="bg-footer-tema text-rose-100/90 border-t-4 border-amber-400 mt-auto">
        <div class="portal-footer-grid max-w-6xl mx-auto px-4 grid sm:grid-cols-2 lg:grid-cols-12 text-xs sm:text-sm">
          <!-- Kolom 1: Identitas Singkat -->
          <div class="lg:col-span-5 space-y-3">
            <div class="flex items-center gap-3">
              <img src="img/logo.webp" data-sekolah-logo alt="Logo ${d.namaSekolah}" class="w-9 h-9 object-contain shrink-0" onerror="this.style.display='none'">
              <div>
                <div data-sekolah-teks="namaSekolah" class="font-extrabold text-white text-base">${d.namaSekolah}</div>
                <div data-sekolah-akreditasi class="text-xs text-amber-300 font-semibold">NPSN: ${d.npsn} · Terakreditasi ${d.nilaiAkreditasi}</div>
              </div>
            </div>
            <p data-sekolah-teks="alamat" class="text-rose-100/75 text-xs leading-relaxed">${d.alamat}</p>
          </div>

          <!-- Kolom 2: Navigasi Portal -->
          <div class="lg:col-span-4 space-y-2.5">
            <div class="font-bold text-amber-300 text-xs uppercase tracking-wider">Navigasi Portal</div>
            <ul class="space-y-1.5 text-rose-100/80 text-xs sm:text-sm">
              ${daftarLinkFooter}
              <li><a href="#main-header" class="hover:text-white transition" data-aplikasi-footer hidden>Aplikasi Sekolah</a></li>
            </ul>
          </div>

          <!-- Kolom 3: Kanal Resmi -->
          <div class="lg:col-span-3 space-y-2.5">
            <div class="font-bold text-amber-300 text-xs uppercase tracking-wider">Kanal Resmi</div>
            <ul class="space-y-1 text-rose-100/80 text-xs sm:text-sm">
              <li><a data-sekolah-sosial="Facebook" href="${d.linkFacebook}" target="_blank" rel="noopener" class="py-1.5 hover:text-white transition inline-flex items-center gap-2" data-sekolah-handle>Facebook (${d.handleFacebook})</a></li>
              <li><a data-sekolah-sosial="Instagram" href="${d.linkInstagram}" target="_blank" rel="noopener" class="py-1.5 hover:text-white transition inline-flex items-center gap-2" data-sekolah-handle>Instagram (${d.handleInstagram})</a></li>
              <li><a data-sekolah-sosial="YouTube" href="${d.linkYouTube}" target="_blank" rel="noopener" class="py-1.5 hover:text-white transition inline-flex items-center gap-2" data-sekolah-handle>YouTube (${d.handleYouTube})</a></li>
            </ul>
          </div>
        </div>

        <div class="border-t border-white/10">
          <div class="max-w-6xl mx-auto px-4 py-2 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-rose-200/70">
            <div data-sekolah-hakcipta>© 2026 ${d.namaSekolah} · ${d.lokasiSingkat}</div>
            <div>Portal Resmi Informasi &amp; Pelayanan Publik</div>
          </div>
        </div>
      </footer>
    `;
  }

  window.toggleMenuMobile = function () {
    const menu = document.getElementById('menu-mobile');
    const ikonBuka = document.getElementById('ikon-buka');
    const ikonTutup = document.getElementById('ikon-tutup');
    if (!menu) return;

    const tersembunyi = menu.classList.toggle('hidden');
    const tombol = document.getElementById('btn-menu-mobile');
    if (tombol) {
      tombol.setAttribute('aria-expanded', String(!tersembunyi));
      tombol.setAttribute('aria-label', tersembunyi ? 'Buka Menu' : 'Tutup Menu');
    }
    if (ikonBuka && ikonTutup) {
      ikonBuka.classList.toggle('hidden', !tersembunyi);
      ikonTutup.classList.toggle('hidden', tersembunyi);
    }
  };

  window.sesuaikanLebarFacebook = function (idWadah, idIframe, tinggi, smallHeader) {
    const d = window.DATA_SEKOLAH || {};
    const wadah = document.getElementById(idWadah);
    const iframe = document.getElementById(idIframe);
    if (!wadah || !iframe) return;

    const lebarWadah = Math.floor(wadah.clientWidth || 300);
    if (lebarWadah <= 0) return;

    const lebarValid = Math.min(500, Math.max(180, lebarWadah));
    if (!d.linkFacebook) { iframe.hidden=true;iframe.removeAttribute('src');return; }
    iframe.hidden=false;
    const urlPage = encodeURIComponent(d.linkFacebook);
    const srcBaru = `https://www.facebook.com/plugins/page.php?href=${urlPage}&tabs=timeline&width=${lebarValid}&height=${tinggi}&small_header=${smallHeader}&adapt_container_width=true&hide_cover=false&show_facepile=${!smallHeader}`;

    if (iframe.getAttribute('width') !== String(lebarValid) || iframe.getAttribute('src') !== srcBaru) {
      iframe.width = lebarValid;
      iframe.height = tinggi;
      iframe.src = srcBaru;
    }
  };

  function inisialisasiLayout() {
    const d = window.DATA_SEKOLAH;
    if (!d) return;
    const halamanAktif = (document.body.dataset.halaman || 'beranda').toLowerCase();
    renderHeader(d, halamanAktif);
    renderFooter(d);
    if(window.muatDataPortal)window.muatDataPortal().then(sinkronIdentitas);
    tampilkanLink(d);
    tampilkanPengumuman(d);
  }

  async function tampilkanPengumuman(d) {
    const header=document.getElementById('main-header');
    if(!header||!d.apiLink)return;
    try{
      const j=await window.ambilDataPublik('pengumuman_list');
      const rows=Array.isArray(j.data)&&j.ok?j.data:[];
      if(!rows.length)return;
      const bar=document.createElement('div');bar.className='portal-pengumuman';
      bar.innerHTML='<div class="portal-pengumuman-inner"><a class="portal-pengumuman-label" href="pengumuman.html"><svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m3 11 18-5v12L3 14zM7 15l2 6h3l-2-5"/></svg><span>Pengumuman</span></a><div class="portal-pengumuman-window"><div class="portal-pengumuman-track"></div></div><button type="button" class="portal-pengumuman-pause" aria-label="Jeda teks berjalan">Ⅱ</button></div>';
      const track=bar.querySelector('.portal-pengumuman-track'),view=bar.querySelector('.portal-pengumuman-window'),btn=bar.querySelector('button');
      const group=document.createElement('div');group.className='portal-pengumuman-group';
      for(const x of rows){const a=document.createElement('a');a.href='pengumuman.html?id='+encodeURIComponent(x.id);a.textContent=(x.sifat&&x.sifat!=='Biasa'?x.sifat+' · ':'')+x.judul+(x.batas?' — Batas '+new Date(x.batas+'T12:00:00Z').toLocaleDateString('id-ID',{timeZone:'Asia/Pontianak',day:'numeric',month:'short',year:'numeric'}):'');group.append(a);}
      const copy=group.cloneNode(true);copy.setAttribute('aria-hidden','true');copy.querySelectorAll('a').forEach(a=>a.tabIndex=-1);
      track.append(group,copy);header.after(bar);
      const motion=matchMedia('(prefers-reduced-motion: reduce)');
      let paused=false;
      function ukur(){const w=group.getBoundingClientRect().width;const jalan=!motion.matches&&w>view.clientWidth;bar.classList.toggle('berjalan',jalan);bar.style.setProperty('--jarak-teks',w+'px');bar.style.setProperty('--durasi-teks',Math.max(12,w/42)+'s');btn.hidden=!jalan;}
      btn.onclick=()=>{paused=!paused;bar.classList.toggle('jeda',paused);btn.textContent=paused?'▶':'Ⅱ';btn.setAttribute('aria-label',paused?'Lanjutkan teks berjalan':'Jeda teks berjalan');};
      motion.addEventListener('change',ukur);new ResizeObserver(ukur).observe(view);new ResizeObserver(ukur).observe(group);ukur();
    }catch(e){}
  }

  async function tampilkanLink(d) {
    const menus = [...document.querySelectorAll('[data-aplikasi-menu]')];
    if (!d.apiLink || !menus.length) return;
    const paths={"barang":"M4 7l8-4 8 4v10l-8 4-8-4zM4 7l8 4 8-4M12 11v10","dokumen":"M6 3h8l4 4v14H6zM14 3v5h4M9 12h6M9 16h6","atur":"M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM10 2h4l1 3 3 1 3 3-2 3 2 3-3 3-3 1-1 3h-4l-1-3-3-1-3-3 2-3-2-3 3-3 3-1z","keamanan":"M12 3l8 3v6c0 5-5 8-8 9-3-1-8-4-8-9V6zM8 12l3 3 5-6","personel":"M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8m13 10v-2a4 4 0 0 0-3-4m-2-12a4 4 0 0 1 0 8","aplikasi":"M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z","pengumuman":"M3 9h5l12-5v16L8 15H3zM8 15l2 6","kalender":"M3 6h18v15H3zM7 3v6m10-6v6M3 11h18","tamu":"M4 3h16v18H4zM8 3v18M12 7h5m-5 4h5m-5 4h3","laporan":"M4 20V4m0 16h16M8 16v-5m5 5V7m5 9v-8","keuangan":"M3 5h16v14H3zM19 9h3v6h-6V9zM18 12h.01","rapor":"M4 3h16v18H4zM8 8h8m-8 4h8m-8 5 2 2 5-5"};
    const urutan = ['Pembelajaran','Administrasi Sekolah','Pelayanan Publik','Lainnya'];
    const kategori = (x, u) => {
      if (urutan.includes(x.kategori)) return x.kategori;
      const host=u.hostname.split('.')[0];
      if (['dasi','erapor'].includes(host)) return urutan[0];
      if (['surat','bmd','bos','humas','mutu'].includes(host)) return urutan[1];
      if (host==='layanan'||u.pathname==='/cek'||u.pathname==='/cek.html') return urutan[2];
      return urutan[3];
    };
    try {
      const daftar = await window.ambilDataPublik('aplikasi');
      if (!Array.isArray(daftar)) return;
      const groups = new Map(urutan.map(k=>[k,[]]));
      for (const x of daftar) {
        let u;try{u=new URL(x.url);}catch{continue;}
        if(u.protocol!=='https:'||u.username||u.password||u.hostname==='belutmetik.sdn05tekarang.sch.id'||!String(x.nama||'').trim())continue;
        const host=u.hostname.split('.')[0];const k=Object.hasOwn(paths,x.ikon)?x.ikon:({surat:'dokumen',bmd:'barang',bos:'keuangan',humas:'pengumuman',mutu:'rapor',layanan:'tamu',dasi:'rapor',erapor:'rapor'})[host]||'aplikasi';groups.get(kategori(x,u)).push({nama:String(x.nama),url:u.href,ikon:k});
      }
      if (![...groups.values()].some(g=>g.length)) return;
      const setOpen=(menu,open,focus=false)=>{const button=menu.querySelector('.portal-aplikasi-toggle');menu.querySelector('.portal-aplikasi-daftar').hidden=!open;button.setAttribute('aria-expanded',String(open));if(focus)button.focus();};
      for (const menu of menus) {
        const kotak=menu.querySelector('.portal-aplikasi-daftar');
        menu.querySelector('.portal-aplikasi-toggle').onclick=()=>setOpen(menu,kotak.hidden);
        for (const [k,items] of groups) {
          if(!items.length)continue;
          const judul=document.createElement('p');judul.className='portal-aplikasi-kategori';judul.textContent=k;kotak.append(judul);
          for(const x of items){const a=document.createElement('a');a.textContent=x.nama;a.href=x.url;a.target='_blank';a.rel='noopener';const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');for(const [k,v] of Object.entries({'aria-hidden':'true',viewBox:'0 0 24 24',width:'19',height:'19',fill:'none',stroke:'currentColor','stroke-width':'1.7','stroke-linecap':'round','stroke-linejoin':'round'}))svg.setAttribute(k,v);const path=document.createElementNS('http://www.w3.org/2000/svg','path');path.setAttribute('d',paths[x.ikon]);svg.append(path);a.prepend(svg);kotak.append(a);}
        }
        menu.hidden=false;
        menu.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();setOpen(menu,false,true);}});
      }
      document.addEventListener('click',e=>{for(const menu of menus)if(!menu.contains(e.target))setOpen(menu,false);});
      const footer=document.querySelector('[data-aplikasi-footer]');
      if(footer){
        footer.hidden=false;
        footer.addEventListener('click',e=>{
          e.preventDefault();e.stopPropagation();
          const desktop=menus.find(m=>m.dataset.aplikasiMenu==='desktop');
          const mobile=menus.find(m=>m.dataset.aplikasiMenu==='mobile');
          const menu=desktop.getClientRects().length?desktop:mobile;
          if(menu===mobile&&document.getElementById('menu-mobile')?.classList.contains('hidden'))window.toggleMenuMobile();
          setOpen(menu,true,true);document.getElementById('main-header')?.scrollIntoView({block:'start'});
        });
      }
    } catch (e) {}
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', inisialisasiLayout);
  } else {
    inisialisasiLayout();
  }
})();