const sha='cbad580794f19601d68c29884d625dc79a502dfe';
const hosts={web:'sdn05tekarang-site.pages.dev',belutmetik:'sdn05-belutmetik.pages.dev',humas:'sdn05-humas.pages.dev',layanan:'sdn05-layanan.pages.dev',surat:'sdn05-esurat.pages.dev',bmd:'sdn05-bmd.pages.dev',bos:'sdn05-bos.pages.dev',mutu:'sdn05-mutu.pages.dev'};
const prefix={web:'ab4c2ac6',belutmetik:'05236f2d',humas:'b9e2c0d8',layanan:'9241b50a',surat:'4aa7ae66',bmd:'2dde364e',bos:'837367ba',mutu:'af2a5f3c'};
async function check(app,host,kind){
 try{const r=await fetch('https://'+host+'/rilis.json?sha='+sha,{method:'GET',redirect:'manual',signal:AbortSignal.timeout(10000),headers:{Accept:'application/json'}});
 let marker=false;if(r.ok){try{const m=await r.json();marker=m.aplikasi===app&&m.commit===sha;}catch{}}
 return {app,kind,status:r.status,marker,mitigated:r.headers.get('cf-mitigated'),server:r.headers.get('server')};
 }catch(e){return {app,kind,error:e.name};}
}
const jobs=Object.entries(hosts).flatMap(([a,h])=>[check(a,a==='web'?'sdn05tekarang.sch.id':a+'.sdn05tekarang.sch.id','custom'),check(a,prefix[a]+'.'+h,'deployment')]);
const results=await Promise.all(jobs);for(const r of results)console.log(JSON.stringify(r));
if(results.some(r=>!r.marker))process.exitCode=1;
