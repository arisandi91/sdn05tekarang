// Kontrak dan renderer kop bersama. Format mengikuti editor DASI Guru.
export const fontKop=['Arial','Times New Roman','Calibri','Cambria','Tahoma','Verdana','Georgia','Trebuchet MS'];
export const barisAwal=(teks='')=>({teks,font:'Times New Roman',ukuran:11,bold:false,italic:false,underline:false,kapital:false,rata:'center',jarak:0,warna:'#000000'});
export const defaultKop=()=>({mode:'teks',garis:'ganda',ukuranKiri:18,ukuranKanan:18,tempat:'Tekarang',logo:'',logoKanan:'',penuh:'',baris:[{...barisAwal('SDN 05 Tekarang'),bold:true,kapital:true,ukuran:14},barisAwal('Kecamatan Tekarang, Kabupaten Sambas'),barisAwal('Kalimantan Barat')]});
const salah=()=>{throw Error('Format kop tidak valid.');};
const angka=(x,min,max)=>typeof x==='number'&&Number.isFinite(x)&&x>=min&&x<=max;
function gambar(v,max){
 if(v==='')return '';
 if(typeof v!=='string'||v.length>max)salah();
 const m=/^data:image\/(png|jpeg|webp);base64,([A-Za-z0-9+/]+={0,2})$/.exec(v);if(!m)salah();
 let b;try{b=atob(m[2]);}catch{salah();}
 if(m[1]==='png'?!b.startsWith('\x89PNG\r\n\x1a\n'):m[1]==='jpeg'?!b.startsWith('\xff\xd8\xff'):!b.startsWith('RIFF')||b.slice(8,12)!=='WEBP')salah();
 return v;
}
export function validasiKop(k){
 if(!k||!['teks','gambar'].includes(k.mode)||!['tunggal','ganda','tanpa'].includes(k.garis)||!angka(k.ukuranKiri,12,30)||!angka(k.ukuranKanan,12,30)||typeof k.tempat!=='string'||k.tempat.length>60||/[\r\n\u0000-\u001f]/.test(k.tempat)||!Array.isArray(k.baris)||k.baris.length<1||k.baris.length>8)salah();
 const baris=k.baris.map(b=>{
  if(!b||typeof b.teks!=='string'||b.teks.length>180||/[\r\n\u0000-\u001f]/.test(b.teks)||!fontKop.includes(b.font)||!angka(b.ukuran,8,24)||!angka(b.jarak,0,8)||!['left','center','right'].includes(b.rata)||!/^#[0-9a-f]{6}$/i.test(b.warna)||!['bold','italic','underline','kapital'].every(p=>typeof b[p]==='boolean'))salah();
  return Object.fromEntries(['teks','font','ukuran','jarak','rata','warna','bold','italic','underline','kapital'].map(p=>[p,b[p]]));
 });
 const logo=gambar(k.logo,80000),logoKanan=gambar(k.logoKanan,80000),penuh=gambar(k.penuh,400000);
 if((k.mode==='gambar'&&!penuh)||(k.mode==='teks'&&!baris.some(x=>x.teks.trim())))salah();
 return {mode:k.mode,garis:k.garis,ukuranKiri:k.ukuranKiri,ukuranKanan:k.ukuranKanan,tempat:k.tempat.trim(),baris,logo,logoKanan,penuh};
}
export function renderKop(k){
 const box=document.createElement('div');box.className='sdn-kop';
 Object.assign(box.style,{boxSizing:'border-box',width:'100%',maxWidth:'100%',margin:'0 0 8px',paddingBottom:'5px',color:'#000',borderBottom:k.mode==='gambar'||k.garis==='tanpa'?'none':k.garis==='ganda'?'3px double #000':'1px solid #000'});
 const img=(src,w)=>{const x=document.createElement(src?'img':'span');if(src){x.src=src;x.alt='';}Object.assign(x.style,{display:'block',width:w,maxWidth:'100%',maxHeight:'none',height:'auto',objectFit:'contain',flexShrink:'0'});return x;};
 if(k.mode==='gambar'){if(k.penuh)box.append(img(k.penuh,'100%'));else box.textContent='Unggah gambar kop utuh untuk melihat pratinjau.';return box;}
 const row=document.createElement('div');Object.assign(row.style,{display:'flex',alignItems:'center',gap:'8px'});
 const teks=document.createElement('div');Object.assign(teks.style,{flex:'1 1 auto',minWidth:'0',overflowWrap:'anywhere'});
 if(k.logo||k.logoKanan)row.append(img(k.logo,(k.logo?k.ukuranKiri:k.ukuranKanan)+'mm'));
 for(const b of k.baris){const n=document.createElement('div');n.textContent=b.teks;Object.assign(n.style,{fontFamily:b.font,fontSize:b.ukuran+'pt',fontWeight:b.bold?'700':'400',fontStyle:b.italic?'italic':'normal',textDecoration:b.underline?'underline':'none',textTransform:b.kapital?'uppercase':'none',textAlign:b.rata,marginBottom:b.jarak+'pt',color:b.warna,lineHeight:'1.2',minHeight:'1em'});teks.append(n);}
 row.append(teks);if(k.logo||k.logoKanan)row.append(img(k.logoKanan,(k.logoKanan?k.ukuranKanan:k.ukuranKiri)+'mm'));box.append(row);return box;
}
export async function kopCetak(){
 const r=await fetch('https://api.sdn05tekarang.sch.id/?action=kop_info',{signal:AbortSignal.timeout(5000),cache:'no-store'});
 const j=await r.json();if(!r.ok||!j.ok)throw Error('Kop sekolah belum dapat dimuat.');
 if(!j.data)return null;
 const kop=renderKop(validasiKop(j.data));
 await Promise.all([...kop.querySelectorAll('img')].map(i=>i.decode()));return kop;
}
