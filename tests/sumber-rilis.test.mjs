import {test} from 'node:test';
import assert from 'node:assert/strict';
import {existsSync,readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
test('sumber rilis Surat dan discovery portal tunggal tanpa salinan usang',()=>{
 const files=execFileSync('git',['ls-files'],{encoding:'utf8'}).trim().split('\n');
 assert.ok(!files.some(p=>p.startsWith('esurat/')));
 assert.ok(!files.includes('.well-known/ard.json'));
 for(const p of ['surat/index.html','surat/api.js','surat/aplikasi.js','surat/tailwind.config.cjs','surat/tailwind.input.css','web/.well-known/ard.json'])assert.ok(existsSync(p),p);
 const build=readFileSync('operasional/build-rilis.sh','utf8');
 assert.match(build,/for app in web surat bmd; do/);
 assert.doesNotMatch(build,/\besurat\//);
 assert.ok(Array.isArray(JSON.parse(readFileSync('web/.well-known/ard.json','utf8')).entries));
});

test('sumber runtime memakai domain API sekolah, bukan workers.dev lama',()=>{
 const files=execFileSync('git',['ls-files'],{encoding:'utf8'}).trim().split('\n');
 const runtime=files.filter(p=>/^(web|surat|bmd|bos|humas|mutu|layanan|belutmetik|operasional)\//.test(p)&&/\.(js|mjs|html|css)$/.test(p));
 for(const p of runtime)assert.ok(!readFileSync(p,'utf8').includes('sdn05-api.arisandi91.workers.dev'),p);
 for(const p of ['web/app.js','web/jembatan.js','web/panel.js','web/data-sekolah.js','web/cek.html','web/tema-bersama.css','surat/api.js','bmd/index.html','operasional/panel-tugas.js','operasional/smoke-produksi.mjs','layanan/publik.mjs'])assert.ok(readFileSync(p,'utf8').includes('https://api.sdn05tekarang.sch.id/'),p);
});

test('portal tidak lagi menautkan formulir SKM lama dan build layanan memakai satu sumber',()=>{
 for(const p of ['web/index.html','web/layanan.html']){const html=readFileSync(p,'utf8');assert.doesNotMatch(html,/href="survei.html"/);assert.ok(html.includes('https://layanan.sdn05tekarang.sch.id/#survei'));}
 assert.doesNotMatch(readFileSync('web/survei.html','utf8'),/<form\b/);assert.match(readFileSync('web/_redirects','utf8'),/survei.html https:\/\/layanan.sdn05tekarang.sch.id\/#survei/);
 assert.match(readFileSync('operasional/bangun.mjs','utf8'),/dist\/layanan\//);
});
