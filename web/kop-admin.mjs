import {fontKop,barisAwal,defaultKop,validasiKop,renderKop} from './kop.mjs';
const root=document.getElementById('kop-editor'),load=document.getElementById('kop-muat'),msg=document.getElementById('kop-pesan');
if(root&&load&&msg){
 const api=async(action,b={})=>{
  const r=await fetch('https://api.sdn05tekarang.sch.id/',{method:'POST',body:JSON.stringify({...b,action,password:sessionStorage.getItem('sdn05_admin_session')})});
  const j=await r.json();if(!r.ok||!j.ok)throw Error(j.error||'Pengaturan kop gagal.');return j;
 };
 const el=(p,t,teks='',props={})=>{const n=document.createElement(t);n.textContent=teks;Object.assign(n,props);p.append(n);return n;};
 const button=(p,label,fn,aksi='sekunder')=>{const n=el(p,'button',label,{type:'button',onclick:fn});n.dataset.aksi=aksi;return n;};
 function editor(r){
  let k=structuredClone(r.data||defaultKop()),versi=r.versi,request=crypto.randomUUID();
  root.hidden=false;root.replaceChildren();
  const form=el(root,'form'),preview=el(form,'div','',{className:'kop-preview'});preview.style.cssText='border:1px solid #cbd5e1;padding:12px;background:white;overflow:auto';
  const refresh=()=>{request=crypto.randomUUID();preview.replaceChildren(renderKop(k));};
  const label=(p,n)=>el(p,'label',n);
  const select=(p,n,v,opts,set)=>{const x=el(label(p,n),'select');for(const o of opts){const [value,teks]=Array.isArray(o)?o:[o,o];x.add(new Option(teks,value));}x.value=v;x.onchange=()=>{set(x.value);refresh();};return x;};
  const field=(p,n,v,set,opts={})=>{const x=el(label(p,n),'input','',{value:v,...opts});x.oninput=()=>{set(x.type==='number'?Number(x.value):x.value);refresh();};return x;};
  const mode=select(form,'Jenis kop',k.mode,[['teks','Teks dan logo'],['gambar','Gambar kop utuh']],v=>{k.mode=v;panels();});
  field(form,'Tempat penandatanganan',k.tempat,v=>k.tempat=v,{maxLength:60});
  const teks=el(form,'section'),gambar=el(form,'section');
  select(teks,'Garis bawah',k.garis,[['ganda','Ganda'],['tunggal','Tunggal'],['tanpa','Tanpa garis']],v=>k.garis=v);
  const ukuran=el(teks,'div','',{className:'grid-2'});
  field(ukuran,'Lebar logo kiri (mm)',k.ukuranKiri,v=>k.ukuranKiri=v,{type:'number',min:'12',max:'30'});
  field(ukuran,'Lebar logo kanan (mm)',k.ukuranKanan,v=>k.ukuranKanan=v,{type:'number',min:'12',max:'30'});
  async function gambarFile(file,full){
   if(!file||!['image/png','image/jpeg','image/webp'].includes(file.type)||file.size>8000000)throw Error('Pilih PNG, JPEG, atau WebP hingga 8 MB.');
   const u=URL.createObjectURL(file);try{const i=new Image();i.src=u;await i.decode();
    const max=full?1400:240,ratio=Math.min(1,max/Math.max(i.naturalWidth,i.naturalHeight));
    const c=document.createElement('canvas');c.width=Math.max(1,Math.round(i.naturalWidth*ratio));c.height=Math.max(1,Math.round(i.naturalHeight*ratio));const ctx=c.getContext('2d');
    if(full){ctx.fillStyle='white';ctx.fillRect(0,0,c.width,c.height);}ctx.drawImage(i,0,0,c.width,c.height);
    const data=c.toDataURL(full?'image/jpeg':'image/webp',0.83);
    if(data.length>(full?400000:80000))throw Error('Gambar terlalu besar setelah dioptimalkan. Perkecil gambar.');
    return data;
   }finally{URL.revokeObjectURL(u);}
  }
  function unggah(p,n,key,full=false){
   const row=el(p,'div'),file=el(label(row,n),'input','',{type:'file',accept:'image/png,image/jpeg,image/webp'});
   const info=el(row,'p',k[key]?'Gambar tersimpan':'Belum ada gambar');
   file.onchange=async()=>{file.disabled=true;try{k[key]=await gambarFile(file.files[0],full);info.textContent='Gambar siap disimpan';refresh();}catch(e){msg.textContent=e.message;}finally{file.disabled=false;file.value='';}};
   button(row,'Hapus gambar',()=>{k[key]='';info.textContent='Belum ada gambar';refresh();});
  }
  unggah(teks,'Logo kiri','logo');unggah(teks,'Logo kanan','logoKanan');unggah(gambar,'Gambar kop utuh','penuh',true);
  const daftar=el(teks,'div');
  const rows=()=>{daftar.replaceChildren();k.baris.forEach((b,i)=>{
   const card=el(daftar,'section','',{className:'box-form-berita'});el(card,'h3','Baris '+(i+1));
   field(card,'Teks',b.teks,v=>b.teks=v,{maxLength:180});
   const controls=el(card,'div','',{className:'grid-2'});
   select(controls,'Font',b.font,fontKop,v=>b.font=v);field(controls,'Ukuran (pt)',b.ukuran,v=>b.ukuran=v,{type:'number',min:'8',max:'24'});
   select(controls,'Perataan',b.rata,[['left','Kiri'],['center','Tengah'],['right','Kanan']],v=>b.rata=v);
   field(controls,'Jarak bawah (pt)',b.jarak,v=>b.jarak=v,{type:'number',min:'0',max:'8'});field(controls,'Warna',b.warna,v=>b.warna=v,{type:'color'});
   const gaya=el(card,'div','',{className:'grid-2'});for(const [key,n] of Object.entries({bold:'Tebal',italic:'Miring',underline:'Garis bawah',kapital:'Kapital'})){const cb=el(label(gaya,n),'input','',{type:'checkbox',checked:b[key]});cb.onchange=()=>{b[key]=cb.checked;refresh();};}
   const move=delta=>{const j=i+delta;if(j<0||j>=k.baris.length)return;[k.baris[i],k.baris[j]]=[k.baris[j],k.baris[i]];rows();refresh();};
   button(card,'Naik',()=>move(-1)).disabled=i===0;button(card,'Turun',()=>move(1)).disabled=i===k.baris.length-1;button(card,'Hapus baris',()=>{if(k.baris.length>1){k.baris.splice(i,1);rows();refresh();}},'hapus').disabled=k.baris.length===1;
  });};
  button(teks,'Tambah baris',()=>{if(k.baris.length<8){k.baris.push(barisAwal());rows();refresh();}else msg.textContent='Maksimal 8 baris.';},'utama');
  function panels(){teks.hidden=k.mode!=='teks';gambar.hidden=k.mode!=='gambar';}
  const save=el(form,'button','Simpan kop',{type:'submit'});save.dataset.aksi='utama';
  form.onsubmit=async e=>{e.preventDefault();save.disabled=true;load.disabled=true;try{const data=validasiKop(k);const out=await api('admin_kop_simpan',{data,versi,permintaan:request,konfirmasi:true});versi=out.versi;msg.textContent='Kop tersimpan · versi '+versi;request=crypto.randomUUID();}catch(err){msg.textContent=err.message;}finally{save.disabled=false;load.disabled=false;}};
  rows();panels();refresh();
 }
 load.onclick=async()=>{if(!root.hidden&&!confirm('Muat ulang kop dan abaikan perubahan yang belum disimpan?'))return;load.disabled=true;try{editor(await api('admin_kop_baca'));msg.textContent='Kop siap diedit.';}catch(e){msg.textContent=e.message;}finally{load.disabled=false;}};
}
