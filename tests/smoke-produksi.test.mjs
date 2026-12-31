import test from 'node:test';
import assert from 'node:assert/strict';
import {smoke,aplikasi} from '../operasional/smoke-produksi.mjs';
const sha='a'.repeat(40);
test('smoke rilis memeriksa delapan marker dan API tanpa mutasi atau membocorkan isi',async()=>{
 const calls=[],logs=[];
 const fetcher=async (url,opts)=>{
  calls.push({url,opts});const u=new URL(url);
  if(u.pathname==='/rilis.json'){const app=u.hostname==='sdn05tekarang.sch.id'?'web':u.hostname.split('.')[0];return Response.json({commit:sha,aplikasi:app});}
  if(u.hostname!=='api.sdn05tekarang.sch.id'&&u.hostname.endsWith('.sch.id'))return new Response('<html><title>Uji</title></html>');
  const headers={'Access-Control-Allow-Origin':'*'};
  if(u.searchParams.get('action')==='tema_css')return new Response(':root{--tema:red}',{headers:{...headers,'Content-Type':'text/css'}});
  return Response.json({ok:true,sitekey:'rahasia-fixture',aktif:false,data:u.searchParams.get('action')==='data_portal'?{}:[]},{headers});
 };
 const hasil=await smoke({sha,fetcher,log:s=>logs.push(s)});
 assert.equal(hasil.length,13);
 assert.ok(hasil.every(r=>r.ok));
 assert.equal(calls.length,aplikasi.length*2+5);
 assert.equal(calls.filter(x=>new URL(x.url).hostname==='api.sdn05tekarang.sch.id').length,5);
 assert.ok(calls.every(x=>x.opts.method==='GET'&&x.opts.redirect==='error'));
 assert.ok(!logs.join(' ').includes('rahasia-fixture'));
 const gagal=await smoke({sha:'b'.repeat(40),fetcher,log:()=>{}});
 assert.equal(gagal.filter(x=>!x.ok).length,8);
 await assert.rejects(()=>smoke({sha:'pendek',fetcher}),/SHA/);
});
