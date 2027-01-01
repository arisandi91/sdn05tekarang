// Bangun satu aplikasi dari sumber panel migrasi yang sama.
import { mkdir, copyFile, readFile, writeFile } from 'node:fs/promises';
const dir = 'dist/belutmetik/';
await mkdir(dir + 'img', { recursive: true });
for (const name of [
  'panel.js',
  'jembatan.js',
  'panel-ui.css',
  'tema-bersama.css',
  'tema-admin.js',
  'profil-admin.js',
  'kop-admin.mjs',
  'app.js',
  'data-sekolah.js',
  'img/logo.webp',
])
  await copyFile('web/' + name, dir + name);
// Halaman mandiri sudah memuat tema pusat dengan cadangan lokal.
const style = await readFile('web/style.css', 'utf8');
await writeFile(dir + 'style.css', style.replace('@import url("tema-bersama.css");', ''));
await copyFile('belutmetik/pusat.js', dir + 'pusat.js');
const html = (await readFile('web/belutmetik.html', 'utf8'))
  .replace('<body class="admin">', '<body data-pusat class="admin">')
  .replace('<link rel="stylesheet" href="panel-ui.css">', `<link rel="stylesheet" media="screen" href="https://sdn05tekarang.sch.id/tema-bersama.css" onerror="this.onerror=null;this.href='tema-bersama.css'">
  <link rel="stylesheet" media="screen" href="https://sdn05tekarang.sch.id/panel-ui.css" onerror="this.onerror=null;this.href='panel-ui.css'">`)
  .replace('</body>', '<script src="pusat.js"></script></body>');
await writeFile(dir + 'index.html', html);

await copyFile('belutmetik/kop.mjs',dir+'kop.mjs');
