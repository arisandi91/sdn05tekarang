const sha='4e2572ce7e53ea47f99eb7b339c15a2fa4df8a38';
const apps={web:'sdn05tekarang-site.pages.dev',belutmetik:'sdn05-belutmetik.pages.dev',humas:'sdn05-humas.pages.dev',layanan:'sdn05-layanan.pages.dev',surat:'sdn05-esurat.pages.dev',bmd:'sdn05-bmd.pages.dev',bos:'sdn05-bos.pages.dev',mutu:'sdn05-mutu.pages.dev'};
async function check(app,host,kind){
 try{
  const r=await fetch('https://'+host+'/rilis.json?sha='+sha,{method:'GET',redirect:'manual',signal:AbortSignal.timeout(10000)});
  let marker=false;if(r.ok){const m=await r.json();marker=m.aplikasi===app&&m.commit===sha;}
  console.log(JSON.stringify({app,kind,status:r.status,marker,mitigated:r.headers.get('cf-mitigated'),server:r.headers.get('server')}));
 }catch(e){console.log(JSON.stringify({app,kind,error:e.name}));}
}
for(const [app,host] of Object.entries(apps)){
 await check(app,app==='web'?'sdn05tekarang.sch.id':app+'.sdn05tekarang.sch.id','custom');
 await check(app,host,'pages');
}
try{
 const r=await fetch('https://sdn05-api.arisandi91.workers.dev/?action=tema_css',{headers:{Origin:'https://belutmetik.sdn05tekarang.sch.id'},signal:AbortSignal.timeout(10000)});
 const css=await r.text(),type=r.headers.get('Content-Type');
 const fallback=css.trim()==='/* Tema bawaan dari CSS pusat. */';
 console.log(JSON.stringify({themeStatus:r.status,cssType:type,defaultFallback:fallback,valid:r.ok&&type?.includes('text/css')&&(fallback||css.includes('--warna-utama'))}));
}catch(e){console.log(JSON.stringify({themeError:e.name}));}
