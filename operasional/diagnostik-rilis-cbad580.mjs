const sha='cbad580794f19601d68c29884d625dc79a502dfe';
const apps=['web','belutmetik','humas','layanan','surat','bmd','bos','mutu'];
const host=app=>app==='web'?'sdn05tekarang.sch.id':app+'.sdn05tekarang.sch.id';
const api='https://sdn05-api.arisandi91.workers.dev/';
const tests=apps.map(app=>[app,'https://'+host(app)+'/rilis.json?sha='+sha,async r=>{const m=await r.json();return m.aplikasi===app&&m.commit===sha;}]);
for(const [a,valid] of [
['turnstile_config',x=>x.ok===true&&typeof x.sitekey==='string'&&x.sitekey.length>0],
['data_portal',x=>x.ok===true&&x.data&&typeof x.data==='object'],
['transparansi',x=>x.ok===true&&Array.isArray(x.data)],
['skm_info',x=>x.ok===true&&typeof x.aktif==='boolean'],
])tests.push([a,api+'?action='+a,async r=>valid(await r.json())]);
tests.push(['tema_css',api+'?action=tema_css',async r=>r.headers.get('content-type')?.includes('text/css')&&((await r.text()).length>0)]);
tests.push(['aplikasi',api,async r=>Array.isArray(await r.json())]);
const result=await Promise.all(tests.map(async ([name,url,valid])=>{
try{const r=await fetch(url,{method:'GET',redirect:'manual',cache:'no-store',headers:{Origin:'https://sdn05tekarang.sch.id'},signal:AbortSignal.timeout(15000)});const ok=r.ok&&!!(await valid(r));return {name,status:r.status,ok};}catch(e){return {name,error:e.name,ok:false};}}));
for(const r of result)console.log(JSON.stringify(r));
if(result.some(x=>!x.ok))process.exitCode=1;
