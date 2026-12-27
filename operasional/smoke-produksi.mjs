import {fileURLToPath} from 'node:url';
import {resolve} from 'node:path';
export const aplikasi=Object.freeze(['web','belutmetik','humas','layanan','surat','bmd','bos','mutu']);
const host=app=>app==='web'?'sdn05tekarang.sch.id':app+'.sdn05tekarang.sch.id';
const api='https://sdn05-api.arisandi91.workers.dev/';
export async function smoke({sha,fetcher=fetch,log=console.log}){
 if(!/^[a-f0-9]{40}$/.test(sha||''))throw Error('SHA rilis wajib lengkap.');
 async function get(url,origin){
  const r=await fetcher(url,{method:'GET',redirect:'error',cache:'no-store',signal:AbortSignal.timeout(15000),headers:origin?{Origin:origin}:{}});
  if(!r.ok)throw Error('HTTP '+r.status);
  if(origin&&r.headers.get('Access-Control-Allow-Origin')!=='*'&&r.headers.get('Access-Control-Allow-Origin')!==origin)throw Error('CORS tidak sesuai');
  return r;
 }
 const tasks=aplikasi.map(app=>[app,async()=>{
  const base='https://'+host(app)+'/';
  const marker=await (await get(base+'rilis.json?sha='+sha)).json();
  if(marker.commit!==sha||marker.aplikasi!==app)throw Error('Versi berbeda');
  const html=await (await get(base+(app==='layanan'?'petugas.html':''))).text();
  if(!/<html\b/i.test(html)||!/<title>/i.test(html))throw Error('HTML tidak sesuai');
 }]);
 for(const [action,valid] of [
  ['turnstile_config',r=>r.ok===true&&typeof r.sitekey==='string'&&r.sitekey.length>0],
  ['data_portal',r=>r.ok===true&&r.data&&typeof r.data==='object'&&!Array.isArray(r.data)],
  ['transparansi',r=>r.ok===true&&Array.isArray(r.data)],
  ['skm_info',r=>r.ok===true&&typeof r.aktif==='boolean'&&Array.isArray(r.data)]
 ])tasks.push([action,async()=>{const r=await (await get(api+'?action='+action,'https://sdn05tekarang.sch.id')).json();if(!valid(r))throw Error('Kontrak publik tidak sesuai');}]);
 tasks.push(['tema_css',async()=>{const r=await get(api+'?action=tema_css','https://belutmetik.sdn05tekarang.sch.id');if(!r.headers.get('Content-Type')?.includes('text/css')||!(await r.text()).includes('--'))throw Error('CSS tidak sesuai');}]);
 const hasil=[];
 for(const [nama,run] of tasks){
  try{await run();hasil.push({nama,ok:true});log(nama+': lulus');}
  catch(e){hasil.push({nama,ok:false});log(nama+': gagal ('+(e.name==='TimeoutError'?'timeout':/^HTTP \d+$|^CORS tidak sesuai$|^Versi berbeda$|^HTML tidak sesuai$|^Kontrak publik tidak sesuai$|^CSS tidak sesuai$/.test(e.message)?e.message:'akses/format')+')');}
 }
 return hasil;
}
if(process.argv[1]&&fileURLToPath(import.meta.url)===resolve(process.argv[1])){
 if(process.argv[2]!=='--baca-produksi'){console.error('Gunakan --baca-produksi SHA untuk pemeriksaan GET terbatas.');process.exitCode=2;}
 else{const hasil=await smoke({sha:process.argv[3]});if(hasil.some(x=>!x.ok))process.exitCode=1;}
}
