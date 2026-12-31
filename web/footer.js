// Satu sumber kredit portal dan aplikasi. Kalender sekolah mengikuti WIB.
(() => {
  const formatter=new Intl.DateTimeFormat('id-ID',{timeZone:'Asia/Jakarta',year:'numeric',calendar:'gregory',numberingSystem:'latn'});
  const kredit='Dirancang dan dikembangkan oleh Ari Sandi';
  function tahunWIB(waktu=new Date()){return formatter.format(waktu);}
  function isi(node){
    const hak=document.createElement('span'),nama=document.createElement('span');
    hak.dataset.footerTahun='';hak.textContent='© '+tahunWIB()+' SDN 05 Tekarang';
    nama.dataset.footerKredit='';nama.textContent=kredit;
    node.classList.add('sdn05-footer-identitas');
    node.replaceChildren(hak,nama);
  }
  function perbarui(){
    const tahun=tahunWIB();
    for(const n of document.querySelectorAll('[data-footer-tahun]')){
      const teks='© '+tahun+' SDN 05 Tekarang';
      if(n.textContent!==teks)n.textContent=teks;
    }
  }
  window.SDN05Footer=Object.freeze({tahunWIB,perbarui});
  function siap(){
    let node=document.querySelector('[data-footer-ekosistem]');
    if(!node){
      const panel=document.querySelector('.pn-badan');
      const existing=document.querySelector('footer');
      if(existing){
        node=document.createElement('div');
        (existing.querySelector('.lp-container')||existing).append(node);
      }else{
        node=document.createElement('footer');
        node.classList.add('sdn05-footer-mandiri');
        if(panel)panel.after(node);
        else document.body.append(node);
      }
      node.dataset.footerEkosistem='';
    }
    isi(node);
    // Saat halaman ditinggal terbuka melewati pergantian tahun, tidak perlu muat ulang.
    document.addEventListener('visibilitychange',perbarui);
    window.addEventListener('pageshow',perbarui);
    window.setInterval(perbarui,60000);
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',siap,{once:true});
  else siap();
})();
