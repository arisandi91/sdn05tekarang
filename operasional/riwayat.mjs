export function riwayat({ box, el, call, edit, versi, baca, tahun, sumber }) {
  if (!versi) return;
  const section=el(box,'section','',{className:'pn-section-card'});
  el(section,'h2','Riwayat dan pemulihan publikasi');
  const toggle=el(section,'button','Lihat riwayat',{type:'button',aksi:'sekunder'});
  const panel=el(section,'div','',{hidden:true,className:'pn-disclosure-body'});
  panel.id='riwayat-publikasi';toggle.setAttribute('aria-controls',panel.id);toggle.setAttribute('aria-expanded','false');
  toggle.onclick = async () => {
    panel.hidden=!panel.hidden;
    toggle.setAttribute('aria-expanded',String(!panel.hidden));
    toggle.textContent=panel.hidden?'Lihat riwayat':'Tutup riwayat';
    if(panel.hidden||panel.childElementCount)return;
    const msg = el(panel, 'p', 'Memuat…');
    try {
      const { data } = await call('laporan_riwayat', { tahun, sumber });
      msg.textContent =
        'Maksimal 30 versi terbaru. Pemulihan hanya mengubah publikasi portal. Data kerja dipertahankan.';
      const aktif = data.find((x) => x.terbit);
      for (const x of data) {
        const p = el(
          panel,
          'article',
          'Versi ' +
            x.versi +
            ' · ' +
            new Date(x.ms).toLocaleString('id-ID', { timeZone: 'Asia/Jakarta' }) +
            ' WIB · ' +
            (x === aktif ? 'Publik aktif' : x.terbit ? 'Pernah terbit' : 'Privat') +
            (x.asal ? ' · Dari versi ' + x.asal : ''),
        );
        if (!edit || !x.terbit || x === aktif) continue;
        const btn = el(p, 'button', 'Pulihkan publikasi', {className:'a', aksi:'utama'});
        const permintaan = crypto.randomUUID();
        btn.onclick = async () => {
          if (!confirm('Terbitkan kembali ringkasan versi ' + x.versi + ' untuk ' + tahun + '?')) return;
          btn.disabled = true;
          try {
            await call('laporan_pulihkan', { versi, tahun, sumber, asal: x.versi, terbit: true, permintaan });
            await baca();
          } catch (err) {
            msg.textContent = err.message;
            btn.disabled = false;
          }
        };
      }
    } catch (err) {
      msg.textContent = err.message;
    }
  };
}
