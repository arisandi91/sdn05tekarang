import { halaman, rkasPdf, rincianPdf } from './ekstrak.mjs';
import { rekapBelanja, gabungRekap } from './validasi-rincian-belanja.mjs';
const uang=n=>n==null?'Belum tersedia':'Rp'+n.toLocaleString('id-ID');
const bulan=['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember'];
function kelengkapan(parent,el,r,tahun,sumber){
  const panel=el(parent,'section','',{className:'pn-section-card pn-bos-status'});
  el(panel,'h2','Status laporan bulanan');
  const tersimpan=new Map((r?.bulan||[]).filter(x=>x.realisasi!=null).map(x=>[x.bulan,x.realisasi]));
  const jumlah=bulan.filter((_,i)=>tersimpan.has(i+1)).length;
  el(panel,'p',tahun+' · '+sumber+' · '+jumlah+' dari 12 bulan tersimpan.',{className:'pn-intro'});
  const grid=el(panel,'div','',{className:'pn-month-grid'});
  for(const [i,nama] of bulan.entries()){
    const ada=tersimpan.has(i+1),nilai=tersimpan.get(i+1);
    const card=el(grid,'div','',{className:'pn-month-cell'});
    card.dataset.bulan=String(i+1);
    card.dataset.status=ada?(nilai===0?'nihil':'tersimpan'):'belum';
    el(card,'span',nama);
    el(card,'strong',ada?(nilai===0?'Nihil · tersimpan':'Sudah tersimpan'):'Belum diunggah',{className:ada?'pn-ok':''});
    if(ada)el(card,'span',uang(nilai));
  }
  el(panel,'p','Bulan yang sudah tersimpan dapat diperbarui. Status berubah setelah penyimpanan berhasil.');
}
export function impor({ box, el, field, sumber, tahun, versi, r, call, baca, mode }) {
  const planMode=mode==='rkas';
  if(!planMode)kelengkapan(box,el,r,tahun,sumber);
  if(!planMode&&r?.pagu==null){
    const empty=el(box,'article','',{className:'pn-empty'});
    el(empty,'h2','Anggaran belum tersedia');
    el(empty,'p','Unggah ARKAS untuk tahun dan sumber dana ini sebelum mengunggah laporan pembelanjaan.');
    el(empty,'button','Buka Unggah ARKAS',{aksi:'utama',type:'button',onclick:()=>document.querySelector('nav [data-p=rkas]')?.click()});
    return;
  }
  const f=el(box,'form','',{className:'pn-section-card pn-upload-flow'});
  el(f,'h2',planMode?'Dokumen anggaran':'Dokumen pembelanjaan');
  el(f,'p',planMode?'Pilih Kertas Kerja RKAS per Tahap I dan II (PDF utuh) dari ARKAS. Anggaran dapat disimpan sebelum ada realisasi.':'Pilih Buku Pembantu Rincian Objek Belanja (PDF) untuk bulan yang tersedia, termasuk bulan nihil. Laporan lama tetap tersimpan.',{className:'pn-intro'});
  const step=el(f,'div','',{className:'pn-steps'});
  for(const label of ['1. Pilih dokumen','2. Periksa hasil','3. Simpan'])el(step,'span',label);
  const upload=el(f,'div','',{className:'pn-upload-zone'});
  const file=field(upload,planMode?'RKAS per Tahap (PDF)':'Buku Pembantu Rincian Objek Belanja (PDF)',''+(planMode?'rkas':'bulanan'),'file');
  file.accept='.pdf';file.multiple=!planMode;
  el(upload,'small',planMode?'Satu dokumen RKAS per tahap.':'Pilih 1–12 laporan bulanan.');
  let jenis,pengesahan;
  if(planMode){
    const meta=el(f,'div','',{className:'pn-field-grid'});
    jenis=field(meta,'Jenis RKAS','jenisRevisi',['Awal','Pergeseran','Perubahan'],r?.revisi?.jenis||'Awal');
    pengesahan=field(meta,'Tanggal pengesahan RKAS','tanggalPengesahan','date',r?.revisi?.tanggal||'');
    pengesahan.required=true;
  }
  const cek=el(f,'button','Periksa dokumen',{type:'button',aksi:'pendukung'});
  const pesan=el(f,'div','',{role:'status',className:'pn-preview'});
  const konfirmasi=field(f,'Saya telah memeriksa pagu, sumber dana, periode, dan cakupan.','konfirmasi','checkbox');
  const terbit=field(f,'Terbitkan ringkasan di portal','terbit','checkbox');
  const save=el(f,'button','Simpan',{disabled:true,aksi:'utama'});
  const msg=el(f,'p','',{role:'alert'});
  let data,permintaan,seq=0;
  const reset=()=>{seq++;data=null;save.disabled=true;konfirmasi.checked=terbit.checked=false;pesan.replaceChildren();msg.textContent='';};
  file.onchange=reset;
  if(planMode)jenis.onchange=pengesahan.onchange=()=>{permintaan=crypto.randomUUID();};
  terbit.onchange=()=>{permintaan=crypto.randomUUID();};
  konfirmasi.onchange=()=>{save.disabled=!data||!konfirmasi.checked;};
  cek.onclick=async()=>{
    reset();const id=seq;cek.disabled=true;
    try{
      if(!file.files.length||file.files.length>(planMode?1:12))throw Error(planMode?'Pilih satu PDF RKAS.':'Pilih 1–12 laporan bulanan.');
      pesan.textContent='Membaca dan memeriksa dokumen…';
      const plan=planMode?rkasPdf(await halaman(file.files[0]),sumber):null;
      if(plan&&plan.tahun!==tahun)throw Error('Tahun RKAS berbeda.');
      const docs=[];
      if(!planMode)for(const doc of file.files)docs.push(rincianPdf(await halaman(doc),sumber));
      if(seq!==id)return;
      const ident=plan||{tahun,sumber,npsn:'30100630',namaSekolah:'SDN 05 Tekarang'};
      const rekap=gabungRekap(rekapBelanja(docs,ident),r?.bulan||[]);
      const pagu=plan?plan.totalBelanja.total:r.pagu;
      if(rekap.realisasi!=null&&rekap.realisasi>pagu)throw Error('Belanja melampaui pagu.');
      data={rkas:plan,bulanan:docs,penerimaan:r?.penerimaan?.rincian||[]};
      permintaan=crypto.randomUUID();
      pesan.replaceChildren();
      el(pesan,'h3','Dokumen berhasil dibaca',{className:'pn-ok'});
      el(pesan,'p',sumber+' · '+tahun,{className:'pn-intro'});
      const grid=el(pesan,'div','',{className:'pn-kpi-grid'});
      const metrics=planMode?[['Pagu RKAS',pagu],['Tahap I',plan.totalBelanja.tahap1],['Tahap II',plan.totalBelanja.tahap2]]:[['Pagu RKAS',pagu],['Realisasi',rekap.realisasi],['Sisa anggaran',rekap.realisasi==null?null:pagu-rekap.realisasi]];
      for(const [label,value] of metrics){const card=el(grid,'article','',{className:'pn-kpi'});el(card,'span',label);el(card,'strong',uang(value));}
      if(planMode)el(pesan,'p','Realisasi tidak wajib diunggah pada tahap ini.');
      else{
        const nihil=docs.filter(d=>d.baris.length===0).map(d=>bulan[d.bulan-1]);
        if(nihil.length)el(pesan,'p','Nihil transaksi (Rp0): '+nihil.join(', ')+'. Bulan yang belum diunggah tetap berstatus belum tersedia.');
        el(pesan,'h3','Cakupan laporan bulanan');
        const rows=el(pesan,'div','',{className:'pn-month-grid'});
        for(const x of rekap.bulan){const card=el(rows,'div','',{className:'pn-month-cell'});el(card,'span',bulan[x.bulan-1]);el(card,'strong',x.realisasi===0?'Rp0 · Nihil':uang(x.realisasi));}
      }
      konfirmasi.focus({preventScroll:true});
    }catch(err){if(id===seq)pesan.textContent=err.message;}
    finally{cek.disabled=false;}
  };
  f.onsubmit=async e=>{
    e.preventDefault();
    if(!data||save.disabled||!konfirmasi.checked||(planMode&&(!pengesahan.value||Number(pengesahan.value.slice(0,4))!==tahun))){msg.textContent='Periksa dan konfirmasi dokumen serta tanggal pengesahan.';return;}
    save.disabled=true;msg.textContent='Menyimpan…';
    try{await call('laporan_simpan',{tahun,sumber,versi,permintaan,data:{...data,...(planMode?{revisi:{jenis:jenis.value,tanggal:pengesahan.value}}:{})},terbit:terbit.checked});await baca();}
    catch(err){save.disabled=false;msg.textContent=err.message;}
  };
}
