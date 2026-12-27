(() => {
  const judul = [
    'Ringkasan',
    'Pemantauan Aplikasi',
    'Pusat Notifikasi',
    'Evaluasi dan Tindak Lanjut',
    'Log Aktivitas',
    'Keamanan dan Sesi',
    'Cadangan dan Pemulihan',
    'Kesehatan Sistem',
  ];
  const nama = {
    humas: 'Kelola Humas',
    layanan: 'Pelayanan Publik',
    esurat: 'Kelola Surat',
    bmd: 'Kelola BMD',
    bos: 'Kelola BOS',
    mutu: 'Kelola Mutu',
  };
  const menu = document.querySelector('#dash .pn-menu');
  const area = document.createElement('section');
  area.className = 'panel-tab pusat-panel';
  document.querySelector('#dash .pn-isi').prepend(area);

  const style = document.createElement('style');
  style.media = 'screen';
  style.textContent = `
    #login.pn-masuk .pn-form{align-self:center!important;justify-self:center!important;box-sizing:border-box}
    @media(max-width:760px){#login.pn-masuk .pn-form{align-self:start!important}}
    @media(min-width:761px) and (max-height:480px){#login.pn-masuk .pn-form{align-self:start!important}}
    #dash .pusat-panel{max-width:1200px;margin:0 auto}
    #dash .pusat-intro{color:#64748b;font-size:14px;margin:0 0 24px}
    #dash .pusat-metrik{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:16px;margin-bottom:24px}
    #dash button.pusat-metrik-kartu{display:flex;flex-direction:column;align-items:flex-start;gap:12px;min-width:0;width:100%;margin:0;padding:20px;border:1px solid var(--panel-garis,#e2e8f0);border-top:3px solid var(--warna-utama,#b91c1c);border-radius:12px;background:var(--panel-permukaan,#fff);color:var(--panel-teks,#1e293b);text-align:left;box-shadow:0 2px 6px #0f172a08}
    #dash button.pusat-metrik-kartu:hover{border-color:var(--warna-utama,#b91c1c)}
    #dash .pusat-metrik-kartu span{font-size:14px;font-weight:600;color:#475569}
    #dash .pusat-metrik-kartu strong{font-size:32px;line-height:1.15;font-weight:750;font-variant-numeric:tabular-nums}
    #dash .pusat-metrik-kartu small{font-size:12px;color:#64748b;line-height:1.5}
    #dash .pusat-aktivitas{padding:20px;border:1px solid var(--panel-garis,#e2e8f0);border-radius:12px;background:var(--panel-permukaan,#fff)}
    #dash .pusat-aktivitas h3{font-size:17px;margin:0 0 16px}
    #dash .pusat-tabel{overflow-x:auto}
    #dash .pusat-tabel table{width:100%;border-collapse:collapse;font-size:14px}
    #dash .pusat-tabel :is(th,td){padding:14px 12px;text-align:left;border-bottom:1px solid var(--panel-garis,#e2e8f0);background:transparent;color:inherit}
    #dash .pusat-tabel thead{background:var(--panel-latar,#f8fafc);color:#475569}
    #dash .pusat-tabel tbody th{font-weight:600}

    #dash .pn-isi>.panel-tab{width:100%;max-width:1200px;box-sizing:border-box;margin-inline:auto}
    #dash .pusat-panel>h2{font-size:23px;margin:0 0 18px}
    #dash .pusat-panel>p{max-width:75ch;line-height:1.6}
    #dash .pusat-panel>form{display:grid;gap:12px;align-content:start}
    #dash .pusat-panel form label{margin:0;font-size:14px}
    #dash .pusat-panel form textarea{width:100%;min-height:88px;box-sizing:border-box}
    #dash .pusat-panel form p:empty{display:none}
    #dash .pusat-panel .pusat-evaluasi{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px}
    #dash .pusat-panel .pusat-evaluasi form,#dash .pusat-panel .pusat-blok{display:grid;gap:12px;min-width:0;padding:18px;background:var(--panel-permukaan,#fff);border:1px solid var(--panel-garis,#e2e8f0);border-radius:var(--ui-card-radius,12px)}
    #dash .pusat-panel .pusat-evaluasi form h3,#dash .pusat-panel .pusat-blok h3{margin:0;font-size:16px}
    #dash .pusat-panel .pusat-evaluasi form label:has(input[type=checkbox]){display:flex;align-items:center;gap:8px;justify-content:flex-start}
    #dash .pusat-panel .pusat-evaluasi form button{justify-self:start}
    #dash .pusat-panel .pusat-daftar{display:grid;gap:10px;margin-block:12px}
    #dash .pusat-panel .pusat-daftar>div{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:12px;padding:12px 16px;background:var(--panel-permukaan,#fff);border:1px solid var(--panel-garis,#e2e8f0);border-radius:10px}
    #dash .pusat-panel .pusat-daftar p{margin:0;font-size:14px;line-height:1.5}
    #dash .pusat-panel .pusat-blok p{margin:0;line-height:1.6}
    #dash .panel-tab :is(button[type=submit],button.pusat-aksi,#erapor-simpan,#tema-muat){display:inline-flex;align-items:center;justify-content:center;width:auto;min-height:var(--ui-control-height,44px);padding:10px 16px;border:1px solid var(--warna-gelap,#991b1b)!important;border-radius:var(--ui-radius,10px);background:var(--warna-utama,#b91c1c)!important;color:#fff!important;font:700 14px/1.4 var(--ui-font,system-ui,sans-serif);cursor:pointer}
    #dash .panel-tab :is(button[type=submit],button.pusat-aksi,#erapor-simpan,#tema-muat):hover:not(:disabled){background:var(--warna-gelap,#991b1b)!important}
    #dash .panel-tab button:disabled{cursor:not-allowed;opacity:.55}
    #dash .panel-tab #akun-form{max-width:860px;margin:16px auto;padding:20px;background:var(--panel-permukaan,#fff)}
    #dash #akun-pilihan{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px;align-items:start}
    #dash #akun-pilihan label{min-width:0}
    #dash #tab-sandi:not([hidden]){display:grid;grid-template-columns:minmax(0,1.35fr) minmax(0,1fr);gap:16px;align-items:start}
    #dash #tab-sandi>.box-form-berita{width:100%;max-width:none!important;margin:0!important;box-sizing:border-box;background:var(--panel-permukaan,#fff)}
    #dash #tab-sandi #tema-form .grid-2{grid-template-columns:repeat(3,minmax(0,1fr))}
    #dash .pusat-panel .pusat-filter{display:flex;align-items:end;flex-wrap:wrap;gap:12px;padding:16px;background:var(--panel-permukaan,#fff);border:1px solid var(--panel-garis,#e2e8f0);border-radius:12px;margin-bottom:16px}
    #dash .pusat-panel .pusat-filter label{flex:1 1 180px;max-width:280px}
    @media(max-width:900px){#dash .pusat-panel .pusat-evaluasi,#dash #tab-sandi:not([hidden]){grid-template-columns:1fr}}
    @media(max-width:640px){#dash #akun-pilihan,#dash #tab-sandi #tema-form .grid-2{grid-template-columns:repeat(2,minmax(0,1fr))}}
    @media(max-width:390px){#dash #akun-pilihan{grid-template-columns:1fr}}

    /* Kontrak aksi Belutmetik, termasuk kontrol yang dirender dinamis. */
    #dash .panel-tab :is(button.btn,button.btn-ubah,button.btn-hapus,button.pusat-aksi,button[type=submit]){box-sizing:border-box;display:inline-flex;align-items:center;justify-content:center;gap:8px;width:auto;min-height:44px;padding:10px 16px;border-radius:var(--ui-radius,10px);font:700 14px/1.35 var(--ui-font,system-ui,sans-serif);box-shadow:none;cursor:pointer}
    #dash .panel-tab :is(button.btn,button.btn-ubah,button.btn-hapus)[hidden]{display:none!important}
    #dash .panel-tab :is(button.btn,button.pusat-aksi,button[type=submit],#p-terbit){background:var(--warna-utama,#b91c1c)!important;color:#fff!important;border:1px solid var(--warna-gelap,#991b1b)!important}
    #dash .panel-tab :is(button.btn,button.pusat-aksi,button[type=submit],#p-terbit):hover:not(:disabled){background:var(--warna-gelap,#991b1b)!important}
    #dash .panel-tab :is(button.btn-ubah,#app-batal,#p-batal,#akun-batal,#profil-muat,#dp-preview,#tema-muat,#tema-form button[type=button],#profil-muat~* button[type=button].btn.kecil){background:#fff!important;color:#334155!important;border:1px solid #94a3b8!important}
    #dash .panel-tab :is(button.btn-ubah,#app-batal,#p-batal,#akun-batal,#profil-muat,#dp-preview,#tema-muat,#tema-form button[type=button]):hover:not(:disabled){background:#e2e8f0!important;color:#0f172a!important}
    #dash .panel-tab :is(button.btn-hapus){background:#fff!important;color:#991b1b!important;border:1px solid #dc2626!important}
    #dash .panel-tab button.btn-hapus:hover:not(:disabled){background:#fee2e2!important}
    #dash .panel-tab #p-terbit{background:var(--warna-utama,#b91c1c)!important;color:#fff!important;border-color:var(--warna-gelap,#991b1b)!important}
    #dash .panel-tab :is(td, .tabel-admin) :is(button.btn-ubah,button.btn-hapus,button.btn.kecil){min-height:36px;padding:7px 11px;font-size:13px;margin:0 4px 4px 0}
    #dash .panel-tab :is(button.btn,button.btn-ubah,button.btn-hapus,button.pusat-aksi,button[type=submit]):disabled{opacity:.48;cursor:not-allowed}
    @media(max-width:1200px){#dash .pusat-metrik{grid-template-columns:repeat(2,minmax(0,1fr))}}
    @media(max-width:540px){#dash .pusat-metrik{grid-template-columns:1fr}#dash .pusat-aktivitas{padding:16px}}
  `;
  document.head.append(style);
  const login=document.getElementById('login')
  login.querySelector('h1').textContent='Belutmetik'
  login.querySelector('.pn-ket').textContent='Masuk dengan akun Super Admin.'
  login.querySelector('.pn-nota').textContent='Khusus Super Admin SDN 05 Tekarang.'
  login.querySelector('.pn-merek h2').textContent='Belutmetik'
  login.querySelector('.pn-merek p').textContent='Pusat kendali SDN 05 Tekarang'
  document.querySelector('#dash .pn-pita span').textContent='Belutmetik · SDN 05 Tekarang'
  document.title = 'Belutmetik · SDN 05 Tekarang';
  document.querySelector('.pn-judul b').textContent = 'Belutmetik';
  document.querySelector('.pn-judul small').textContent = 'Pusat kendali SDN 05 Tekarang';
  const tambah = (el, tag, txt) => {
    const n = document.createElement(tag);
    n.textContent = txt;
    el.append(n);
    return n;
  };
  const api = (action, extra = {}) =>
    adminApi(action, { ...extra, password: sessionStorage.sdn05_admin_session });
  const waktu = (ms) =>
    ms ? new Date(ms).toLocaleString('id-ID', { timeZone: 'Asia/Jakarta' }) + ' WIB' : 'Belum tercatat';
  const existing = [...menu.querySelectorAll('[data-tab]')].filter((x) =>
    ['tab-profil', 'tab-dapodik', 'tab-personel', 'tab-akun', 'tab-link', 'tab-sandi'].includes(x.dataset.tab),
  );
  menu.replaceChildren();
  let seq = 0;
  let filter = {};
  function unduh(data, filename) {
    const link = document.createElement('a');
    link.href = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }));
    link.download = filename;
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  }
  async function buka(i, btn) {
    const id = ++seq;
    document.querySelectorAll('.panel-tab').forEach((x) => (x.hidden = x !== area));
    menu.querySelectorAll('button').forEach((x) => x.classList.toggle('aktif', x === btn));
    area.replaceChildren();
    window.scrollTo(0,0);
    tambah(area, 'h2', judul[i]);
    const p = tambah(area, 'p', 'Memuat…');
    try {
      const r = await api(i === 4 ? 'admin_log' : 'admin_pusat', i === 4 ? filter : {});
      if (id !== seq) return;
      p.remove();
      const tulis = (text) => tambah(area, 'p', text);
      const daftar = (rows) => {
        const list = tambah(area, 'div', '');
        list.className = 'pusat-daftar';
        for (const [label, detail] of rows) {
          const row = tambah(list, 'div', '');
          tambah(row, 'strong', label);
          tambah(row, 'p', String(detail));
        }
        return list;
      };
      const blok = (label, text) => {
        const section = tambah(area, 'section', '');
        section.className = 'pusat-blok';
        tambah(section, 'h3', label);
        tambah(section, 'p', text);
        return section;
      };
      const aksi = (parent, label) => {
        const b = tambah(parent, 'button', label);
        b.type = 'button';
        b.className = 'pusat-aksi';
        return b;
      };
      if (i === 4) {
        const form = tambah(area, 'form', '');
        form.className = 'pusat-filter';
        const select = tambah(tambah(form, 'label', 'Aplikasi '), 'select', '');
        for (const [key, text] of Object.entries({ '': 'Semua', admin: 'Belutmetik', ...nama }))
          tambah(select, 'option', text).value = key;
        select.value = filter.scope || '';
        const filterAksi = tambah(tambah(form, 'label', 'Tindakan '), 'input', '');
        filterAksi.value = filter.aksi || '';
        tambah(form, 'button', 'Terapkan').type = 'submit';
        form.onsubmit = (e) => {
          e.preventDefault();
          filter = { scope: select.value, aksi: filterAksi.value.trim() };
          buka(i, btn);
        };
        if (!r.data.length) tulis('Belum ada aktivitas tercatat.');
        daftar(r.data.map(x => [nama[x.scope] || x.scope, [waktu(x.ms), x.aktor, x.aksi, x.hasil].join(' · ')]));
        if (r.data.length === 25)
          aksi(area, 'Lebih lama').onclick = () => {
            filter.sebelum = r.data.at(-1).id;
            buka(i, btn);
          };
        return;
      }
      const pending = r.aplikasi.filter((x) => x.catatan && !x.selesai);
      if (i === 0) {
        const intro = tambah(area, 'p', 'Pantau akses pegawai, pelayanan publik, dan tindak lanjut sekolah.');
        intro.className = 'pusat-intro';
        const grid = tambah(area, 'div', '');
        grid.className = 'pusat-metrik';
        for (const [label, nilai, detail, tujuan] of [
          ['Akun pegawai', r.akun, 'Kelola akun dan hak akses', 'tab-akun'],
          ['Pengaduan diterima', r.aduan, 'Pengaduan menunggu perhatian', 2],
          ['Tindak lanjut terbuka', pending.length, 'Evaluasi belum selesai', 3],
          ['Aplikasi operasional', r.aplikasi.length, 'Lihat aktivitas aplikasi', 1],
        ]) {
          const card = tambah(grid, 'button', '');
          card.type = 'button';
          card.className = 'pusat-metrik-kartu';
          tambah(card, 'span', label);
          tambah(card, 'strong', String(nilai ?? '—'));
          tambah(card, 'small', detail + ' →');
          card.onclick = () => {
            const target = typeof tujuan === 'number'
              ? [...menu.querySelectorAll('button')].find(b => b.textContent.trim() === judul[tujuan])
              : menu.querySelector('[data-tab="' + tujuan + '"]');
            target?.click();
          };
        }
        const panel = tambah(area, 'section', '');
        panel.className = 'pusat-aktivitas';
        tambah(panel, 'h3', 'Aktivitas aplikasi');
        const wrap = tambah(panel, 'div', '');
        wrap.className = 'pusat-tabel';
        const table = tambah(wrap, 'table', '');
        const head = tambah(tambah(table, 'thead', ''), 'tr', '');
        for (const label of ['Aplikasi', 'Aktivitas terakhir', 'Sesi berlaku']) {
          tambah(head, 'th', label).scope = 'col';
        }
        const tbody = tambah(table, 'tbody', '');
        for (const x of r.aplikasi) {
          const row = tambah(tbody, 'tr', '');
          tambah(row, 'th', nama[x.scope] || x.scope).scope = 'row';
          tambah(row, 'td', waktu(x.ms));
          tambah(row, 'td', String(x.sesi ?? '—'));
        }
        if (!r.aplikasi.length) tambah(panel, 'p', 'Belum ada aplikasi tercatat.');
      }
      if (i === 1) {
        daftar(r.aplikasi.map(x => [nama[x.scope] || x.scope, 'Aktivitas terakhir: ' + waktu(x.ms) + ' · Sesi berlaku: ' + x.sesi]));
        aksi(area, 'Unduh ringkasan').onclick = () =>
          unduh(
            r.aplikasi.map(({ scope, ms, sesi }) => ({ aplikasi: nama[scope], terakhir: waktu(ms), sesi })),
            'pemantauan.json',
          );
      }
      if (i === 2) {
        blok('Pengaduan diterima', String(r.aduan));
        if (pending.length) daftar(pending.map(x => [nama[x.scope] || x.scope, x.catatan]));
        else blok('Tindak lanjut', 'Tidak ada tindak lanjut terbuka.');
      }
      if (i === 3) {
        const grid = tambah(area, 'div', '');
        grid.className = 'pusat-evaluasi';
        for (const x of r.aplikasi) {
          const form = tambah(grid, 'form', '');
          tambah(form, 'h3', nama[x.scope]);
          const label = tambah(form, 'label', 'Catatan evaluasi');
          const note = tambah(label, 'textarea', '');
          note.maxLength = 1000;
          note.required = true;
          note.value = x.catatan || '';
          const done = tambah(tambah(form, 'label', 'Selesai '), 'input', '');
          done.type = 'checkbox';
          done.checked = !!x.selesai;
          const save = tambah(form, 'button', 'Simpan evaluasi');
          save.type = 'submit';
          const status = tambah(form, 'p', '');
          form.onsubmit = async (e) => {
            e.preventDefault();
            save.disabled = true;
            try {
              await api('admin_evaluasi', {
                scope: x.scope,
                versi: x.versi,
                catatan: note.value,
                selesai: done.checked,
                permintaan: crypto.randomUUID(),
              });
              x.versi++;
              status.textContent = 'Evaluasi tersimpan.';
            } catch (err) {
              status.textContent = err.message;
            } finally {
              save.disabled = false;
            }
          };
        }
      }
      if (i === 5) {
        tulis('Sesi berlaku, termasuk perangkat yang sedang tidak digunakan.');
        daftar([['Belutmetik', r.admin + ' sesi'], ...r.aplikasi.map(x => [nama[x.scope] || x.scope, x.sesi + ' sesi'])]);
      }
      if (i === 5) {
        const sessions = await api('admin_sesi');
        if (id !== seq) return;
        for (const x of sessions.data) {
          const row = tulis(
            x.nama + ' · ' + x.jumlah + ' sesi · Berakhir paling lambat ' + waktu(x.akhir) + ' ',
          );
          const cabut = aksi(row, 'Cabut semua sesi pegawai');
          cabut.onclick = async () => {
            if (!confirm('Akhiri seluruh sesi dan kode pindah milik ' + x.nama + '?')) return;
            cabut.disabled = true;
            try {
              await api('admin_cabut_sesi', { id: x.id, konfirmasi: true });
              await buka(i, btn);
            } catch (err) {
              cabut.disabled = false;
              alert(err.message);
            }
          };
        }
      }
      if (i === 6) {
        const ekspor = aksi(area, 'Unduh cadangan BMD saat ini');
        ekspor.onclick = async () => {
          if (!confirm('Berkas berisi data internal. Simpan hanya di penyimpanan privat sekolah. Lanjutkan?'))
            return;
          ekspor.disabled = true;
          try {
            const { data } = await api('admin_cadangan_bmd', { konfirmasi: true });
            unduh(data, 'BMD-privat-rev-' + data.rev + '.json');
          } catch (err) {
            alert(err.message);
          } finally {
            ekspor.disabled = false;
          }
        };
      }
      if (i === 6)
        tulis(
          (r.cadangan ? 'Cadangan BMD tercatat.' : 'Belum ada cadangan BMD tercatat.') +
            ' Sebelum pemulihan, uji berkas di lingkungan terpisah.',
        );
      if (i === 7) {
        blok('Worker dan D1', 'Worker merespons dan D1 dapat dibaca.');
        daftar([['Kuota Worker', 'Belum diperiksa dari panel'], ['Penyimpanan R2', 'Belum diperiksa dari panel']]);
      }
    } catch (err) {
      if (id === seq) {
        p.textContent = err.message;
        area.append(p);
      }
    }
  }
  judul.forEach((txt, i) => {
    if ([0, 4, 6].includes(i))
      tambah(menu, 'div', { 0: 'Utama', 4: 'Keamanan', 6: 'Sistem' }[i]).className = 'pn-kategori';
    const b = tambah(menu, 'button', txt);
    b.className = 'tab-btn';
    window.pnIkonMenu(b,['ringkas','pantau','notifikasi','evaluasi','log','keamanan','cadangan','kesehatan'][i]);
    b.onclick = () => buka(i, b);
  });
  tambah(menu, 'div', 'Data dan akses').className = 'pn-kategori';
  menu.append(...existing);
  for (const btn of existing) btn.addEventListener('click', () => {
    ++seq;
    menu.querySelectorAll('button').forEach(b => b.classList.toggle('aktif', b === btn));
    window.scrollTo(0,0);
  });
  const awal = () => menu.querySelector('button').click();
  window.addEventListener('pn-login-ok', awal);
  if (!document.querySelector('#dash').hidden) awal();
})();
