const WEB_APP_URL = 'https://api.sdn05tekarang.sch.id/';

async function kirimKeSheets(payload) {
  const respon = await fetch(WEB_APP_URL, {
    method: 'POST',
    signal: AbortSignal.timeout(20000),
    body: JSON.stringify(payload)
  });

  if (!respon.ok) {
    throw new Error('Gagal terhubung ke server layanan sekolah.');
  }

  const hasil = await respon.json();
  if (!hasil.ok) {
    throw new Error(hasil.error || 'Terjadi kesalahan saat memproses data.');
  }

  return hasil;
}

let widgetLayanan, siapVerifikasi, kirimanLayanan, sedangKirim=false;
function siapkanVerifikasiLayanan(){
  if(siapVerifikasi)return siapVerifikasi;
  const target=document.getElementById('verifikasi-layanan');
  if(!target)return Promise.reject(Error('Muat ulang formulir.'));
  siapVerifikasi=(async()=>{
    const r=await fetch(WEB_APP_URL+'?action=turnstile_config',{signal:AbortSignal.timeout(15000)});
    const cfg=await r.json();
    if(!cfg.sitekey)throw Error('Verifikasi belum tersedia.');
    if(!window.turnstile)await new Promise((resolve,reject)=>{
      const script=document.createElement('script');
      script.src='https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';script.onload=resolve;script.onerror=()=>{script.remove();reject(Error('Verifikasi gagal dimuat.'));};
      document.head.append(script);
    });
    target.textContent='';
    widgetLayanan=window.turnstile.render(target,{sitekey:cfg.sitekey,action:target.dataset.aksiVerifikasi,language:'id',size:'flexible'});
  })().catch(e=>{siapVerifikasi=null;target.textContent='Verifikasi belum tersedia. Muat ulang atau coba kembali.';throw e;});
  return siapVerifikasi;
}
if(typeof document!=='undefined'&&document.getElementById('verifikasi-layanan'))siapkanVerifikasiLayanan().catch(()=>{});
async function denganVerifikasi(payload){
  if(sedangKirim)throw Error('Permintaan sedang diproses.');
  sedangKirim=true;
  try{
    await siapkanVerifikasiLayanan();
    const token=window.turnstile.getResponse(widgetLayanan);
    if(!token)throw Error('Selesaikan verifikasi keamanan dahulu.');
    try{return await kirimKeSheets({...payload,turnstile:token});}
    finally{window.turnstile.reset(widgetLayanan);}
  }finally{sedangKirim=false;}
}
async function simpanLayanan(tabel,data){
  const sidik=JSON.stringify([tabel,data]);
  if(kirimanLayanan?.sidik!==sidik)kirimanLayanan={sidik,id:crypto.randomUUID()};
  const p=kirimanLayanan;
  const r=await denganVerifikasi({action:'simpan',tabel,data,permintaan:p.id});
  if(kirimanLayanan===p)kirimanLayanan=null;
  return r;
}
async function lacakPengaduan(tiket){
  return denganVerifikasi({action:'lacak',tiket});
}

async function adminApi(action, payloadTambahan) {
  const hasil=await kirimKeSheets(Object.assign({ action: action }, payloadTambahan || {}));
  if(action==='admin_periode')window.pnNotifikasi?.('Periode administrasi berhasil disimpan.');
  else if(/^admin_(?:simpan_\w+|\w+_simpan|\w+_set|update|dapodik_tambahan|koreksi_hijriah)$/.test(action))window.pnNotifikasi?.();
  return hasil;
}

function ambilKalenderPendidikan(paksaSegar) {
  return window.ambilDataPublik('kalender_list', paksaSegar);
}

function formatTanggalHijriah(dateObj, offsetHari, opsiFormat) {
  const tglGeser = new Date(dateObj.getTime() + (Number(offsetHari) || 0) * 86400000);
  const opsi = opsiFormat || { day: 'numeric', month: 'long', year: 'numeric' };
  try {
    return new Intl.DateTimeFormat('id-ID-u-ca-islamic-umalqura', opsi).format(tglGeser);
  } catch (e) {
    return new Intl.DateTimeFormat('id-ID-u-ca-islamic', opsi).format(tglGeser);
  }
}