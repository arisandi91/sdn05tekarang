import { identitasRkas, validasiRkas } from './validasi-rkas.mjs';
import { identitasBelanja, validasiBelanja } from './validasi-rincian-belanja.mjs';
const ident = { npsn: '30100630', namaSekolah: 'SDN 05 Tekarang' };
const rp = (v) => {
  if (!/^(?:\d+|\d{1,3}(?:\.\d{3})+)(?:,00)?$/.test(v)) throw Error('Format rupiah tidak dikenali.');
  return Number(v.replace(/,00$/, '').replaceAll('.', ''));
};
function baris(pages) {
  if (!Array.isArray(pages) || !pages.length || pages.length > 100) throw Error('Periksa halaman dokumen.');
  return pages.flatMap((page, i) => {
    const lines = page
      .split('\n')
      .map((s) => s.replace(/\s+/g, ' ').trim())
      .filter(Boolean);
    const footer = /(?:^| )Halaman (\d+)\s+dari\s+(\d+)$/i;
    const pendek = /^(\d+)\s*\/\s*(\d+)$/;
    const no=lines.filter(s=>footer.test(s)||pendek.test(s));
    const nomor=no.length===1?(no[0].match(footer)||no[0].match(pendek)):null;
    if (!nomor || nomor.slice(1).map(Number).join('/') !== [i + 1, pages.length].join('/'))
      throw Error('Nomor halaman tidak lengkap atau tidak terbaca.');
    return lines.filter((s) => s !== no[0]);
  });
}
function satu(lines, re) {
  const matches = lines.map((s) => s.match(re)).filter(Boolean);
  if (matches.length !== 1) throw Error('Total cetak tidak ditemukan atau ambigu.');
  return matches[0];
}
export function rkasPdf(pages, sumber) {
  const lines = baris(pages),
    teks = lines.join('\n');
  const meta = identitasRkas(teks, ident);
  const asli=/\bRincian Perhitungan\b/i.test(teks)&&/\bUrut Rekening Program\b/i.test(teks);
  const sintetis=/Tahap (?:I|1)\s+Tahap (?:II|2)\s+(?:Jumlah|Total)\b/i.test(teks);
  if(!asli&&!sintetis)throw Error('Urutan kolom RKAS tidak dikenali.');
  const totalPenerimaan=rp(satu(lines,/^(?:Jumlah|Total) Penerimaan\s*:?\s*(?:Rp\.? )?([\d.,]+)$/i)[1]);
  const angka=(a)=>asli?{total:rp(a.at(-3)),tahap1:rp(a.at(-2)),tahap2:rp(a.at(-1))}:{tahap1:rp(a.at(-3)),tahap2:rp(a.at(-2)),total:rp(a.at(-1))};
  const totalBelanja=angka(satu(lines,asli?/^(?:Jumlah|Total)(?: Belanja)?\s*:?\s*([\d.,]+) ([\d.,]+) ([\d.,]+)$/i:/^(?:Jumlah|Total) Belanja\s*:?\s*([\d.,]+) ([\d.,]+) ([\d.,]+)$/i));
  const rows=[];
  if(asli){
    const bagianA=teks.split(/\bB\.\s*BELANJA\b/i)[0];
    const dana=[...bagianA.matchAll(/\bBOSP?\s+(Reguler|Kinerja)\b/gi)].map(m=>m[1].toLowerCase());
    const expected=sumber==='BOS Reguler'?'reguler':sumber==='BOS Kinerja'?'kinerja':null;
    if(!expected||dana.length!==1||dana[0]!==expected)throw Error('Sumber dana RKAS berbeda atau tidak terbaca.');
    let urut=0;
    for(let i=0;i<lines.length;i++){
      const line=lines[i];
      if(!/^\d+\.\s/.test(line))continue;
      const m=/^(\d+)\.\s+(?:(\d+(?:\.\d+)+)\.\s+)?((?:\d{2}\.\s*){1,3})/.exec(line);
      if(!m||Number(m[1])!==++urut)throw Error('Urutan baris RKAS terputus atau tidak dikenali.');
      const kode=m[3].trim().replace(/\s+/g,'').replace(/\.$/,'');
      const tail=line.slice(m[0].length).trim().split(' ');
      if(tail.length<4)throw Error('Rincian atau nilai RKAS tidak lengkap.');
      let rekening=null;
      if(m[2]){
        const suffix=/^(\d{4})(?:\s|$)/.exec(lines[i+1]||'');
        if(!suffix)throw Error('Kode rekening terputus.');
        rekening=m[2]+'.'+suffix[1];
      }
      rows.push({kode,jenis:rekening?'rincian':'kelompok',rekening,...angka(tail)});
    }
  }else{
    for(const line of lines){
      const cells=line.split(' ');
      if(!/^\d{2}(?:\.\d{2}){0,2}$/.test(cells[0]))continue;
      if(cells.length<5)throw Error('Baris kode RKAS terputus.');
      const rekening=/^\d+(?:\.\d+)+$/.test(cells[1])?cells[1]:null;
      rows.push({kode:cells[0],jenis:rekening?'rincian':'kelompok',rekening,...angka(cells)});
    }
  }
  const doc = {
    ...meta,
    sumber,
    totalPenerimaan,
    totalBelanja,
    baris: rows,
    halamanLengkap: true,
    tabelValid: true,
  };
  validasiRkas(doc, { ...ident, tahun: meta.tahun, sumber });
  return doc;
}
export function rincianPdf(pages, sumber) {
  const lines = baris(pages),
    teks = lines.join('\n');
  const meta = identitasBelanja(teks, ident);
  const kolom=/^Tanggal\s+No\.?\s+BKU\s+Uraian\s+Realisasi\s+Jumlah\s+Sisa Anggaran$/i;
  const kepala=lines.findIndex(s=>kolom.test(s));
  if(kepala<0)throw Error('Urutan kolom Buku Pembantu tidak dikenali.');
  const polaTotal=/^(?:Jumlah|Total)(?: Realisasi)?\s*:?\s*(?:Rp\.? )?([\d.,]+)$/i;
  const totals=lines.map(s=>s.match(polaTotal)).filter(Boolean);
  // ARKAS tidak mencetak Jumlah pada buku nihil. Jangan menyamakan
  // PDF terpotong/gagal ekstraksi dengan dokumen nihil yang lengkap.
  let totalTercetak=null;
  if(totals.length>1)throw Error('Total cetak ambigu.');
  if(totals.length===1)totalTercetak=rp(totals[0][1]);
  const rows = [];
  for (const line of lines) {
    if (!/^\d{2}-\d{2}-\d{4}\b/.test(line)) continue;
    const a = line.split(' ');
    if (a.length < 6) throw Error('Baris transaksi terputus.');
    // Validasi keberadaan nomor dan uraian di perangkat saja.
    rows.push({
      tanggal: a[0],
      noBku: 'terisi',
      uraian: 'terisi',
      realisasi: rp(a.at(-3)),
      jumlah: rp(a.at(-2)),
      sisa: rp(a.at(-1)),
    });
  }
  if(rows.length===0){
    const tail=lines.slice(kepala+1);
    const tanda=tail.findIndex(s=>/^Menyetujui\s*,?(?:\s|$)/i.test(s));
    const tandaTangan=tanda>=0&&tail.slice(tanda).some(s=>/\bKepala Sekolah\b/i.test(s))&&tail.slice(tanda).some(s=>/\bBendahara\b/i.test(s));
    // Tabel kosong harus diikuti bagian pengesahan, tanpa baris yang tidak terbaca.
    const isi=tanda>=0?tail.slice(0,tanda):tail;
    if(pages.length!==1||!tandaTangan||isi.some(s=>!polaTotal.test(s))||(totalTercetak!==null&&totalTercetak!==0))
      throw Error('Bulan nihil belum dapat dipastikan. Periksa tabel dan halaman pengesahan pada PDF asli.');
  }else if(totalTercetak===null){
    throw Error('Total cetak tidak ditemukan pada laporan yang berisi transaksi.');
  }
  const doc = {
    ...meta,
    sumber,
    baris: rows,
    totalTercetak,
    konfirmasiSumber: true,
    halamanLengkap: true,
    tabelValid: true,
  };
  validasiBelanja(doc, { ...ident, tahun: meta.tahun, sumber });
  return doc;
}
export async function halaman(file) {
  if (!file || file.size > 15000000) throw Error('Pilih PDF utuh hingga 15 MB.');
  const pdf = await import('./pdf.min.mjs');
  pdf.GlobalWorkerOptions.workerSrc = new URL('./pdf.worker.min.mjs', import.meta.url).href;
  const job = pdf.getDocument({
    data: await file.arrayBuffer(),
    isEvalSupported: false,
    useSystemFonts: false,
  });
  try {
    const doc = await job.promise;
    if (doc.numPages > 100) throw Error('Dokumen terlalu panjang.');
    const pages = [];
    for (let i = 1; i <= doc.numPages; i++) {
      const page = await doc.getPage(i);
      const { items } = await page.getTextContent();
      const lines = new Map();
      for (const item of items) {
        if (!item.str?.trim()) continue;
        const y = Math.round(item.transform[5] * 2) / 2;
        if (!lines.has(y)) lines.set(y, []);
        lines.get(y).push(item);
      }
      pages.push(
        [...lines]
          .sort(([a], [b]) => b - a)
          .map(([, cells]) =>
            cells
              .sort((a, b) => a.transform[4] - b.transform[4])
              .map((c) => c.str)
              .join(' '),
          )
          .join('\n'),
      );
      page.cleanup();
    }
    return pages;
  } finally {
    await job.destroy();
  }
}
