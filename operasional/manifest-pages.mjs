import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import {createRequire} from 'node:module';
const sha=process.env.SDN05_RELEASE_SHA;
if(!/^[a-f0-9]{40}$/.test(sha||'')||!process.env.PAGES_HASH_DIR)throw Error('Tentukan SHA rilis dan lokasi dependensi hashing.');
const require=createRequire(path.resolve(process.env.PAGES_HASH_DIR,'package.json'));
const {blake3}=require('@noble/hashes/blake3');
const mime=require('mime-types');
const apps=['web','belutmetik','humas','layanan','surat','bmd','bos','mutu'];
const files={},manifests={};
fs.mkdirSync('release-payload',{recursive:true});
function visit(app,dir){
 for(const e of fs.readdirSync(dir,{withFileTypes:true})){
  const p=path.join(dir,e.name);
  if(e.isSymbolicLink())throw Error('Symlink tidak diizinkan: '+p);
  if(e.isDirectory()){visit(app,p);continue;}
  if(!e.isFile())throw Error('Bukan berkas biasa.');
  const rel='/'+path.relative('dist/'+app,p),bytes=fs.readFileSync(p);
  const ext=path.extname(p).slice(1);
  const hash=Buffer.from(blake3(Buffer.from(bytes.toString('base64')+ext))).toString('hex').slice(0,32);
  const special=['/_headers','/_redirects','/_routes.json'].includes(rel);
  if(rel.startsWith('/functions/')||rel==='/_worker.js'||/\.(?:env|sqlite|sql|pem|key)$/i.test(rel))throw Error('Aset tidak diizinkan: '+rel);
  const sha256=crypto.createHash('sha256').update(bytes).digest('hex');
  let chunks;
  if(!special&&bytes.length>180000&&!files[hash]){
   chunks=[];
   for(let i=0;i<bytes.length;i+=180000){
    const q='release-payload/'+hash+'-'+i+'.bin';
    fs.writeFileSync(q,bytes.subarray(i,i+180000));chunks.push(q);
   }
  }
  if(!special){
   if(files[hash]&&files[hash].sha256!==sha256)throw Error('Tabrakan hash aset.');
   files[hash]??={path:p,bytes:bytes.length,sha256,mime:mime.lookup(p)||'application/octet-stream',chunks};
  }
  manifests[app][rel]={hash,bytes:bytes.length,sha256,path:p,special};
 }
}
for(const app of apps){
 const marker=JSON.parse(fs.readFileSync('dist/'+app+'/rilis.json','utf8'));
 if(marker.commit!==sha||marker.aplikasi!==app)throw Error('Marker build salah: '+app);
 manifests[app]={};visit(app,'dist/'+app);
 if(!manifests[app]['/index.html'])throw Error('Index hilang: '+app);
}
fs.writeFileSync('release-manifest.json',JSON.stringify({source:sha,apps:manifests,files}));
console.log('Aplikasi:',apps.length,'Aset unik:',Object.keys(files).length);
