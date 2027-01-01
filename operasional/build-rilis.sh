#!/usr/bin/env bash
# Bangun delapan proyek Pages tanpa mengakses Worker/D1 produksi.
set -euo pipefail
cd "$(dirname "$0")/.."
# Bersihkan hanya output yang dikelola build ini agar artefak lama tidak ikut dirilis.
for app in web surat bmd belutmetik humas bos mutu layanan worker; do
  rm -rf -- "dist/$app"
done
alat=$(mktemp -d)
trap 'rm -rf -- "$alat"' EXIT
npm install --prefix "$alat" --ignore-scripts --no-audit --no-fund --omit=optional --save-exact jszip@3.10.1 pdfjs-dist@6.5.438
node belutmetik/bangun.mjs
node operasional/bangun.mjs "$alat/node_modules/jszip/dist/jszip.min.js" "$alat/node_modules/pdfjs-dist/build"
cp "$alat/node_modules/jszip/LICENSE.markdown" dist/mutu/LICENSE-jszip.txt
for app in belutmetik humas bos mutu layanan; do
  test -s "dist/$app/index.html"
done
test -s dist/layanan/petugas.html
test -s dist/belutmetik/profil-admin.js
test -s dist/bos/pdf.min.mjs
test -s dist/bos/pdf.worker.min.mjs
test -s dist/mutu/jszip.min.js
test -s dist/mutu/form-visi-misi.mjs

# Samakan direktori hasil rilis portal, Surat, dan BMD dengan panel lain.
for app in web surat bmd; do
  mkdir -p "dist/$app"
  cp -R "$app/." "dist/$app/"
done
for app in web surat; do
  css=tailwind-portal.css
  if [ "$app" = surat ]; then css=tailwind-surat.css; fi
  (cd "dist/$app" && npx --yes tailwindcss@3.4.17 -c tailwind.config.cjs -i tailwind.input.css -o "$css" --minify)
  rm -f "dist/$app/tailwind.config.cjs" "dist/$app/tailwind.input.css"
done
for app in web surat bmd belutmetik humas bos mutu layanan; do
  test -s "dist/$app/index.html"
done

# CSS kompatibel dengan JS rilis selalu tersedia pada origin aplikasi.
# Salinan dasar dihasilkan dari sumber yang sama, bukan CSS lokal yang diedit.
node --input-type=module <<'JS'
import {readFile,writeFile,copyFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
const assets=['tema-bersama.css','panel-ui.css','panel.js'];
const hash=createHash('sha256');
for(const name of assets) hash.update(await readFile('web/'+name));
const v=hash.digest('hex').slice(0,16);
for(const app of ['belutmetik','humas','surat','bmd','bos','mutu','layanan']){
  const dir='dist/'+app+'/';
  for(const name of assets) await copyFile('web/'+name,dir+name);
  // Surat memuat panel.js secara dinamis dari api.js, bukan dari tag script HTML.
  // Kunci loader dan panel pada rilis yang sama agar cache lama tidak mencampur UI.
  if(app==='surat'){
    const path=dir+'api.js';
    const api=await readFile(path,'utf8');
    const pattern=/https:\/\/sdn05tekarang\.sch\.id\/panel\.js(?:\?[^'"]*)?/g;
    const matches=api.match(pattern);
    if(matches?.length!==1) throw Error('Loader panel Surat tidak ditemukan atau ambigu');
    await writeFile(path,api.replace(pattern,'panel.js?v='+v));
  }
  for(const file of app==='layanan'?['index.html','petugas.html']:['index.html']){
    let html=await readFile(dir+file,'utf8');
    for(const name of assets.slice(0,2)){
      const pattern=new RegExp('<link\\b[^>]*href="(?:https://sdn05tekarang\\.sch\\.id/)?'+name.replace('.','\\.')+'(?:\\?[^"]*)?"[^>]*>','gi');
      const matches=html.match(pattern);
      if(!matches?.length) throw Error(app+'/'+file+' missing '+name);
      html=html.replace(pattern, '');
      // Local baseline first, central stylesheet second: central changes remain effective.
    }
    const links=assets.slice(0,2).map(name=>'<link rel="stylesheet" href="'+name+'?v='+v+'"><link rel="stylesheet" href="https://sdn05tekarang.sch.id/'+name+'?v='+v+'">').join('\n');
    html=html.replace(/<\/head>/i,links+'\n</head>');
    html=html.replace(/(<script\b[^>]*src=")(?:https:\/\/sdn05tekarang\.sch\.id\/)?panel\.js(?:\?[^"]*)?(")/g,'$1panel.js?v='+v+'$2');
    if(app==='surat'){
      const loader=/(<script\b[^>]*src="api\.js\?v=)([^"]+)(")/g;
      if(html.match(loader)?.length!==1) throw Error('Referensi api.js Surat tidak ditemukan atau ambigu');
      html=html.replace(loader,(_,prefix,versi,suffix)=>prefix+versi+'-'+v+suffix);
    }
    await writeFile(dir+file,html);
  }
}
JS

# Cache bust aset yang memuat alamat API: hash sumber yang sama untuk referensi lokal/pusat.
node --input-type=module <<'JS'
import {readdir,readFile,writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
const sumber={'app.js':'web/app.js','layout.js':'web/layout.js','data-sekolah.js':'web/data-sekolah.js','jembatan.js':'web/jembatan.js','panel.js':'web/panel.js','panel-tugas.js':'operasional/panel-tugas.js','publik.mjs':'layanan/publik.mjs'};
const versi={};
for(const [nama,path] of Object.entries(sumber)) versi[nama]=createHash('sha256').update(await readFile(path)).digest('hex').slice(0,16);
const bersama=createHash('sha256');
for(const nama of ['tema-bersama.css','panel-ui.css','panel.js']) bersama.update(await readFile('web/'+nama));
versi['panel.js']=bersama.digest('hex').slice(0,16);
for(const app of ['web','belutmetik','humas','layanan','surat','bmd','bos','mutu']){
  const dir='dist/'+app+'/';
  for(const nama of await readdir(dir)){
    if(!nama.endsWith('.html'))continue;
    const path=dir+nama;
    let html=await readFile(path,'utf8');
    const baru=html.replace(/(<script\b[^>]*\bsrc=")((?:https:\/\/sdn05tekarang\.sch\.id\/)?)(app\.js|layout\.js|data-sekolah\.js|jembatan\.js|panel\.js|panel-tugas\.js|publik\.mjs)(?:\?[^"]*)?(")/g,(_,a,b,n,z)=>a+b+n+'?v='+versi[n]+z);
    if(baru!==html)await writeFile(path,baru);
  }
}
JS

node operasional/pasang-footer.mjs
cp belutmetik/kop.mjs dist/web/kop.mjs
cp belutmetik/kop.mjs dist/bmd/kop.mjs

# Marker publik hanya berisi identitas aplikasi dan commit (bukan kredensial).
export SDN05_RELEASE_SHA="${SDN05_RELEASE_SHA:-$(git rev-parse HEAD)}"
node --input-type=module <<'JS'
import {writeFile} from 'node:fs/promises';
const sha=process.env.SDN05_RELEASE_SHA;
if(!/^[a-f0-9]{40}$/.test(sha))throw Error('SHA rilis tidak valid.');
for(const aplikasi of ['web','belutmetik','humas','layanan','surat','bmd','bos','mutu'])
 await writeFile('dist/'+aplikasi+'/rilis.json',JSON.stringify({aplikasi,commit:sha})+'\n');
JS
printf 'Delapan proyek Pages berhasil dibangun.\n'

node worker/paket-rilis.mjs
