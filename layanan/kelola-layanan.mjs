import {defaultKatalog,defaultMaklumat} from './katalog.mjs';
const base='https://layanan.sdn05tekarang.sch.id/';
const qr=[["Pelayanan Publik","",29,"/j+z/BebkG6QALt0mnXbq/cuwQnNB/qqr+AMLwCqecCUjGYyX6arbskN7izzvGWCGTMkO7Ovd6QpOspJ31gqZnNvtItmk2z+qqSs+ABxTF/48WtwSAkYuuhPndFmbe6/snMETdYv7B+RgA=="],["Buku Tamu Umum","btu.html",33,"/sgZP8FJYZBug87rt10ktduiTgrsEh0VB/qqqv4BZ6cAt2PtJdhjeJtW2Qv/MjQqyqEtKOzJ6zJmm85I8ImA8gjsuuQlblb1gfbFrekWzZ3ObSE+yDx0ZH5ZBLjcfWa7/lSolrpT+YBsy0Y/u71qEFYNMfuljj+t1MSYrur2oskEXNe5/pR1agA="],["Buku Tamu Kedinasan","btk.html",33,"/kgZP8EU11BusKNLt1gktduu+NLsFbChB/qqqv4B4XwAvg5bvlhjeJtY59CSkBmcEcylKOzOZSkJLKmeK+Xh8gjsLz9I2L5jWpt2vOkO0wLj3/1sM1HETb5ZBuvxy71JBTketrpT+YBDfcV/kFDq0FrNMfusOO/F17kudur2oskEygzU/unDsQA="],["Buku Tamu Kepala Sekolah","btkp.html",33,"/uRZP8FKUZBumlZrt1Bxddui5IrsEJHRB/qqqv4BBJcAtxL8JcT9WJtZppL/IAnmSqauAkTJBuckmtqekInbJTnsHqE0bgILo/bq4PCO1ByCqSzsIpB2TvsLBC5aHWbbwWerto9D+YBX6UY/rSTqEFjB8fugZJ+t1cHIruqowskEL+d5/utkSgA="],["Pengaduan","pengaduan.html",33,"/lAdP8Es1lBuvqPLt1okdduueNLsFLChB/qqqv4BsXwAvg5avlT/eJtQmdCSlgOcmcshqAXIaKkJLQ5mC8Th3hjsF/NY2LL/WJtipWiezoZjl/r8kzzGwe7JBnlBqb1wARkfqnJS+ABWfcV/gVFq0FONsfuvuC/F1pn+fupmgskEbhyU/tHD8QA="],["Lacak pengaduan","lacak.html",33,"/lAdP8EE11BuqKNLt1AkZdur+NLsFDClB/qqqv4BsX0Avh5bvlaXeJtu/dGCkbmc2cq2qK3PQ8kJL5v2K8QgFgrcdjlJ2OA2WJtWj2mG1TGjn/t2s13Fgr5NBqnxyb14ETsfj0ZT+YBvfcV/gdDq0FyNMfuqWO/F1ckudusGoskEfgwU/oHD0QA="],["Survei SKM","#survei",33,"/jxZP8EX5VBuuTpLt1xx9dup0krsFvxhB/qqqv4B0k0Avm9Lvk4JWptzmkkCiohQ3cDzAkzOrpxbLstgSaQZ0Tjs02xY2PToeJtI0/CW3TCvG/qkef3HCesLhr8Xq705Lgocr3NC+YBUX8V/lslq0F7B8fupMk/F1Yx+dut4wskEDT4U/v7TsQA="],["Hasil IKM","#hasil",33,"/pgdP8FRYJBuk85rt1kktdugzjrsEZ0ZB/qqqv4B56UAtxvtJbwjeJtn+QvnL4Iqyq4yqO3NqXJomylw8MmDogjs/xYkbhzzgfbBqukG2J0ObS2/KDB1Km5bhHiMf2b7ilSpt8RT+IBey0Y/pr1qEFmNMfunbj+t1bSYruv+oskExNd5/qJ1KgA="]];
export async function kelola({area,status,tabel,edit,el,field,call,ulang}){
 if(tabel==='ringkasan'){
  const r=await call('operasi_baca',{tabel:'ringkasan'});status.textContent='';
  const grid=el(area,'div','',{className:'pn-kpi-grid'});
  for(const [k,n] of Object.entries({buku_tamu:'Tamu umum',btk:'Tamu kedinasan',btkp:'Tamu kepala sekolah',pengaduan:'Pengaduan',skm:'Respons SKM'})){const c=el(grid,'article','',{className:'pn-kpi'});el(c,'span',n);el(c,'strong',String(r.data?.[k]??0));}
  el(area,'p','10 jenis pelayanan · satu sumber data SKM.');return;
 }
 if(tabel==='qr'){
  status.textContent='';const grid=el(area,'div','',{className:'pn-qr-grid'});
  for(const [nama,path,n,packed] of qr){
   const card=el(grid,'article','',{className:'pn-section-card pn-qr-card'});el(card,'h2',nama);
   const canvas=el(card,'canvas','',{width:(n+8)*6,height:(n+8)*6});canvas.setAttribute('aria-label','QR '+nama);
   const ctx=canvas.getContext('2d');ctx.fillStyle='white';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.fillStyle='black';const bits=atob(packed);
   for(let i=0;i<n*n;i++)if((bits.charCodeAt(i>>3)>>(7-i%8))&1)ctx.fillRect((i%n+4)*6,(Math.floor(i/n)+4)*6,6,6);
   el(card,'a',base+path,{href:base+path,target:'_blank',rel:'noopener'});
   el(card,'button','Unduh QR',{aksi:'pendukung',onclick:()=>{const a=document.createElement('a');a.href=canvas.toDataURL();a.download='QR-'+nama.toLowerCase().replaceAll(' ','-')+'.png';a.click();}});
  }
  el(area,'button','Cetak QR',{aksi:'utama',onclick:()=>window.print()});return;
 }
 const data=await call('standar_baca');status.textContent='';
 const daftar=tabel==='maklumat'?[{...defaultMaklumat(),...(data.maklumat||{}),nama:'Maklumat Pelayanan',id:'maklumat'}]:(Array.isArray(data.katalog)?data.katalog:defaultKatalog());
 for(const x of daftar){
  const box=el(area,'article','',{className:'pn-section-card'});
  el(box,'h2',x.nama);el(box,'p',x.disahkan?'Disahkan · '+x.nomor+' · '+x.tanggal:'Pengesahan menyusul');
  const keys=tabel==='maklumat'?{isi:'Isi maklumat'}:{persyaratan:'Persyaratan',alur:'Prosedur',produk:'Produk layanan',waktu:'Waktu',biaya:'Biaya'};
  const all={...keys,nomor:'Nomor dokumen',tanggal:'Tanggal pengesahan'};
  if(!edit){for(const [k,n] of Object.entries(all))el(box,'p',n+': '+(x[k]||'—'));continue;}
  const toggle=el(box,'button','Kelola',{aksi:'sekunder',type:'button'});
  toggle.onclick=()=>{
   toggle.hidden=true;const form=el(box,'form');let inputs={};
   for(const [k,n] of Object.entries(all)){const input=field(form,n,k,k==='tanggal'?'date':k==='nomor'?'text':'textarea',x[k]||'');input.maxLength=k==='isi'?6000:2000;input.required=Object.hasOwn(keys,k);inputs[k]=input;}
   const check=el(form,'label','Dokumen telah ditandatangani ');const signed=el(check,'input','',{type:'checkbox',checked:x.disahkan});
   let request=crypto.randomUUID();form.oninput=()=>request=crypto.randomUUID();
   const save=el(form,'button','Simpan',{aksi:'utama',type:'submit'});
   el(form,'button','Batal',{aksi:'pendukung',type:'button',onclick:()=>{form.remove();toggle.hidden=false;}});
   const msg=el(form,'p','',{role:'status'});
   form.onsubmit=async e=>{e.preventDefault();if(signed.checked&&!confirm('Pastikan dokumen sudah ditandatangani pejabat berwenang. Simpan status pengesahan?'))return;save.disabled=true;try{await call('standar_simpan',{objek:String(x.id),versi:x.versi||0,permintaan:request,konfirmasi:true,data:{...Object.fromEntries(Object.entries(inputs).map(([k,v])=>[k,v.value])),disahkan:signed.checked}});ulang();}catch(err){msg.textContent=err.message;save.disabled=false;}};
  };
 }
}
