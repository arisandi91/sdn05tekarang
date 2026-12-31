import {readFile,writeFile,copyFile,readdir} from 'node:fs/promises';
import {createHash} from 'node:crypto';
const aset=['footer.js','footer.css'];
const hash=createHash('sha256');
for(const nama of aset)hash.update(await readFile('web/'+nama));
const v=hash.digest('hex').slice(0,16);
for(const app of ['web','belutmetik','humas','layanan','surat','bmd','bos','mutu']){
 const dir='dist/'+app+'/';
 if(app!=='web')for(const nama of aset)await copyFile('web/'+nama,dir+nama);
 for(const nama of await readdir(dir)){
  // Halaman pengalihan dan pemeliharaan bukan layar aplikasi normal.
  if(!nama.endsWith('.html')||['maintenance.html','survei.html'].includes(nama))continue;
  const path=dir+nama;let html=await readFile(path,'utf8');
  if(!/<\/head>/i.test(html)||!/<\/body>/i.test(html))continue;
  if(/src="footer\.js|href="footer\.css/.test(html))throw Error('Footer ganda: '+path);
  html=html.replace(/<\/head>/i,'<link rel="stylesheet" href="footer.css?v='+v+'">\n</head>');
  html=html.replace(/<\/body>/i,'<script defer src="footer.js?v='+v+'"></script>\n</body>');
  await writeFile(path,html);
 }
}
