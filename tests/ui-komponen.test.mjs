import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
test('tidak ada disclosure HTML bawaan pada sumber aplikasi dan portal',()=>{
 const paths=execFileSync('git',['ls-files','*.html','*.js','*.mjs'],{encoding:'utf8'}).trim().split('\n').filter(p=>/^(web|belutmetik|bmd|surat|esurat|operasional|humas|mutu|bos|layanan)\//.test(p)&&!/min\.js$/.test(p));
 for(const p of paths){const s=readFileSync(p,'utf8');assert.doesNotMatch(s,/<\/?(?:details|summary)\b|(?:createElement|buat|el|add|tambah)\([^\n]{0,50}['"](?:details|summary)['"]\s*[,)]/i,p);}
});
