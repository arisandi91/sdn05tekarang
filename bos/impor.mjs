import { halaman, rkasPdf, rincianPdf } from './ekstrak.mjs';
import { rekapBelanja, gabungRekap } from './validasi-rincian-belanja.mjs';
const uang=n=>n==null?'Belum tersedia':'Rp'+n.toLocaleString('id-ID');
const bulan=['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember'];
export function impor({ box, el, field, sumber, tahun, versi, r, call, baca, mode, edit=true }) {
  const planMode=mode==='rkas';
  const tersedia=(r?.bulan||[]).filter(x=>x.realisasi!=null).sort((a,b)=>a.bulan-b.bulan);
  function daftar(pilih) {
    const section=el(box,'section','',{className:'pn-section-card'});
    el(section,'h2',planMode?'RKAS tersimpan':'Laporan pembelanjaan tersimpan');
    el(section,'p',sumber+' · '+tahun,{className:'pn-intro'});
    const rows=planMode?(r?.pagu==null?[]:[{label:'RKAS aktif',nilai:r.pagu}]):tersedia.map(x=>({label:bulan[x.bulan-1],nilai:x.realisasi,bulan:x.bulan}));
    if(!rows.length){el(section,'p','Belum ada dokumen tersimpan untuk pilihan ini.');return;}
    if(!planMode)el(section,'p',rows.length+' dari 12 bulan tersimpan.');
    const list=el(section,'div','',{className:'pn-field-grid'});
    const msg=el(section,'p','',{role:'alert'});
    let busy=false;
    let publish;
    for(const row of rows){
      const card=el(list,'article','',{className:'pn-section-card'});
      el(card,'h3',row.label);
      const nilai=el(card,'div','',{className:'pn-value-row'});
      el(nilai,'span',planMode?'Pagu':'Realisasi');
      el(nilai,'strong',!planMode&&row.nilai===0?'Rp0 · Nihil':uang(row.nilai));
      if(planMode){
        el(card,'p',r.revisi?[r.revisi.jenis,r.revisi.tanggal].join(' · '):'Informasi revisi belum tersedia.');
        if(r.versiRkas)el(card,'small','Versi RKAS '+r.versiRkas);
      }
      if(!edit)continue;
      const actions=el(card,'div','',{className:'pn-value-row'});
      const ganti=el(actions,'button','Ganti PDF',{type:'button',aksi:'sekunder',ariaLabel:'Ganti PDF '+row.label});
      ganti.onclick=()=>pilih(row.bulan??null);
      const hapus=el(actions,'button','Hapus',{type:'button',aksi:'hapus',ariaLabel:'Hapus '+row.label,disabled:planMode&&tersedia.length>0});
      if(planMode&&tersedia.length)el(card,'small','RKAS tidak dapat dihapus selama masih ada laporan pembelanjaan. Gunakan Ganti PDF.');
      hapus.onclick=async()=>{
        if(busy)return;
        const terbit=!!publish?.checked;
        const detail=planMode?'Pagu RKAS akan menjadi belum tersedia. Penerimaan dana tidak dihapus.':'Hanya '+row.label+' dihapus dari laporan aktif. Bulan lain tetap tersimpan.';
        if(!confirm(detail+' Riwayat tetap tersimpan. '+(terbit?'Ringkasan portal akan diperbarui.':'Ringkasan yang sudah terbit tidak berubah.')+' Lanjutkan?'))return;
        busy=true;hapus.disabled=true;ganti.disabled=true;
        const permintaan=hapus.dataset.permintaan||(hapus.dataset.permintaan=crypto.randomUUID());
        msg.textContent='Menyimpan koreksi…';
        try{
          await call('laporan_simpan',{tahun,sumber,versi,permintaan,terbit,data:{koreksi:planMode?{aksi:'hapus_rkas'}:{aksi:'hapus_bulan',bulan:row.bulan}}});
          await baca();
        }catch(err){msg.textContent=err.message;hapus.disabled=false;ganti.disabled=false;busy=false;}
      };
    }
    if(edit&&!planMode)publish=field(section,'Terbitkan ringkasan hasil penghapusan ke portal','terbitKoreksi','checkbox');
    el(section,'p','Daftar menampilkan hasil ekstraksi aktif, bukan berkas PDF asli. Riwayat tersimpan. Perubahan privat tidak mengubah ringkasan portal yang sudah terbit.',{className:'pn-intro'});
  }
  if(!edit){el(box,'p','Anda memiliki akses baca. Koreksi memerlukan izin Pengelola.');daftar();return;}
  if(!planMode&&r?.pagu==null){
    const empty=el(box,'article','',{className:'pn-empty'});
    el(empty,'h2','Anggaran belum tersedia');
    el(empty,'p','Unggah ARKAS untuk tahun dan sumber dana ini sebelum mengunggah laporan pembelanjaan.');
    el(empty,'button','Buka Unggah ARKAS',{aksi:'utama',type:'button',onclick:()=>document.querySelector('nav [data-p=rkas]')?.click()});
    daftar();return;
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
  const editInfo=el(f,'p','',{role:'status'});
  const batal=el(f,'button','Batal ganti PDF',{type:'button',aksi:'sekunder',hidden:true});
  let data,permintaan,seq=0,target;
  const reset=()=>{seq++;data=null;save.disabled=true;konfirmasi.checked=terbit.checked=false;pesan.replaceChildren();msg.textContent='';};
  const pilih=bulanTarget=>{target=bulanTarget;file.multiple=false;file.value='';file.dispatchEvent(new Event('change'));editInfo.textContent='Mengganti '+(planMode?'RKAS aktif':bulan[target-1])+'. Pilih PDF pengganti, lalu periksa dan simpan.';batal.hidden=false;f.scrollIntoView({block:'start'});file.focus({preventScroll:true});};
  batal.onclick=()=>{target=undefined;file.multiple=!planMode;file.value='';file.dispatchEvent(new Event('change'));editInfo.textContent='';batal.hidden=true;};
  file.onchange=reset;
  if(planMode)jenis.onchange=pengesahan.onchange=()=>{permintaan=crypto.randomUUID();};
  terbit.onchange=()=>{permintaan=crypto.randomUUID();};
  konfirmasi.onchange=()=>{save.disabled=!data||!konfirmasi.checked;};
  cek.onclick=async()=>{
    reset();const id=seq;cek.disabled=true;
    try{
      if(!file.files.length||file.files.length>(planMode||target!==undefined?1:12))throw Error(planMode?'Pilih satu PDF RKAS.':'Pilih 1–12 laporan bulanan.');
      pesan.textContent='Membaca dan memeriksa dokumen…';
      const plan=planMode?rkasPdf(await halaman(file.files[0]),sumber):null;
      if(plan&&plan.tahun!==tahun)throw Error('Tahun RKAS berbeda.');
      const docs=[];
      if(!planMode)for(const doc of file.files)docs.push(rincianPdf(await halaman(doc),sumber));
      if(seq!==id)return;
      if(!planMode&&target!==undefined&&(docs.length!==1||docs[0].bulan!==target))throw Error('PDF pengganti harus untuk '+bulan[target-1]+'.');
      const ident=plan||{tahun,sumber,npsn:'30100630',namaSekolah:'SDN 05 Tekarang'};
      const rekap=gabungRekap(rekapBelanja(docs,ident),r?.bulan||[]);
      const pagu=plan?plan.totalBelanja.total:r.pagu;
      if(rekap.realisasi!=null&&rekap.realisasi>pagu)throw Error('Belanja melampaui pagu.');
      data={rkas:plan,bulanan:docs,penerimaan:r?.penerimaan?.rincian||[],...(target!==undefined?(planMode?{gantiRkas:true}:{gantiBulan:target}):{})};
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
  daftar(pilih);
}
