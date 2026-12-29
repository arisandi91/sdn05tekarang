(async () => {
  const root = document.querySelector('#laporan'),
    filter = document.querySelector('#tahun');
  const uang = (n) => (n == null ? 'Belum tersedia' : 'Rp' + n.toLocaleString('id-ID'));
  const angka = (v) =>
    v.nilai == null ? 'Belum tersedia' : v.nilai.toLocaleString('id-ID') + (v.satuan === 'persen' ? '%' : '');
  const tambah = (parent, tag, text = '') => {
    const el = document.createElement(tag);
    el.textContent = text;
    parent.append(el);
    return el;
  };
  function disclosure(card,title){
    const box=tambah(card,'section');box.className='trans-detail';
    const button=tambah(box,'button',title);button.type='button';button.dataset.aksi='sekunder';button.setAttribute('aria-expanded','false');
    const panel=tambah(box,'div');panel.className='trans-detail-body';panel.id='rincian-'+crypto.randomUUID();panel.hidden=true;button.setAttribute('aria-controls',panel.id);
    button.onclick=()=>{panel.hidden=!panel.hidden;button.setAttribute('aria-expanded',String(!panel.hidden));button.textContent=panel.hidden?title:'Tutup rincian';};
    return panel;
  }
  function metrics(card,items){
    const grid=tambah(card,'div');grid.className='trans-metrics';
    for(const [label,value] of items){const cell=tambah(grid,'div');cell.className='trans-metric';tambah(cell,'span',label);tambah(cell,'strong',value);}
    return grid;
  }
  try {
    const r = await fetch(window.DATA_SEKOLAH.apiLink + '?action=transparansi', {
      signal: AbortSignal.timeout(15000),
    });
    const { ok, data } = await r.json();
    if (!ok || !Array.isArray(data)) throw Error();
    for (const tahun of new Set(data.map((d) => d.tahun))) filter.add(new Option(tahun, tahun));
    filter.onchange = () => {
      root.replaceChildren();
      for (const scope of ['bos', 'mutu', 'skm']) {
        tambah(
          root,
          'h2',
          { bos: 'Dana BOS', mutu: 'Rapor Pendidikan', skm: 'Indeks Kepuasan Masyarakat' }[scope],
        );
        const rows = data.filter(
          (d) => d.scope === scope && (!filter.value || filter.value === String(d.tahun)),
        );
        if (!rows.length) tambah(root, 'p', 'Belum ada laporan yang diterbitkan.');
        for (const d of rows) {
          const card = tambah(root, 'article');
          card.className='trans-report trans-'+scope;
          tambah(
            card,
            'strong',
            [d.sumber, d.periode || d.tahun].filter(Boolean).join(' · '),
          );
          tambah(
            card,
            'div',
            'Diperbarui ' + new Date(d.ms).toLocaleString('id-ID', { timeZone: 'Asia/Jakarta' }) + ' WIB',
          );
          if (scope === 'bos') {
            if (d.versiRkas) tambah(card, 'p', 'Anggaran berdasarkan RKAS per tahap.');
            metrics(card,[['Pagu',d.pagu],['Penerimaan aktual',d.penerimaan?.total],['Realisasi kumulatif',d.realisasi],['Sisa anggaran',d.sisa]].map(([label,n])=>[label,uang(n)]));
            for (const x of (d.penerimaan?.rincian||[]))
              tambah(card, 'div', x.tanggal + ' · Tahap ' + x.tahap + ' · ' + uang(x.nominal));
            const details=disclosure(card,'Lihat realisasi bulanan · '+(d.bulan||[]).filter(x=>x.realisasi!=null).length+' dari 12 bulan');
            for (const x of (d.bulan||[]))
              tambah(
                details,
                'p',
                new Date(d.tahun, x.bulan - 1, 1).toLocaleString('id-ID', { month: 'long' }) +
                  ' — ' +
                  uang(x.realisasi),
              );
            tambah(
              card,
              'small',
              'Kategori belanja belum terverifikasi. Sisa anggaran dihitung dari pagu dikurangi realisasi yang dilaporkan.',
            );
          } else if (scope === 'skm') {
            tambah(card, 'p', 'IKM ' + d.indeks + ' · Mutu ' + d.mutu + ' · ' + d.jumlah + ' respons');
            const details=disclosure(card,'Lihat nilai rata-rata per unsur');
            const unsur = [
              'Persyaratan',
              'Prosedur',
              'Waktu penyelesaian',
              'Biaya atau tarif',
              'Produk layanan',
              'Kompetensi',
              'Perilaku',
              'Pengaduan',
              'Sarana dan prasarana',
            ];
            d.rata.forEach((v, i) => tambah(details, 'p', unsur[i] + ' — ' + v));
          } else {
            const grid=metrics(card,d.indikator.map(x=>[x.nama,angka(x.sekarang)]));
            grid.classList.add('trans-indikator');
            d.indikator.forEach((x,i)=>{tambah(grid.children[i],'small','Sebelumnya '+angka(x.sebelumnya));if(x.perubahan)tambah(grid.children[i],'small',x.perubahan);});
            if (d.belumTersedia.length)
              tambah(card, 'small', 'Belum tersedia — ' + d.belumTersedia.join(', '));
          }
        }
      }
    };
    filter.onchange();
  } catch {
    root.textContent = 'Laporan belum dapat dimuat. Silakan coba kembali.';
  }
})();
