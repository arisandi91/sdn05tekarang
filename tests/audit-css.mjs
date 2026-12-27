// Gunakan PostCSS bawaan Tailwind CLI 3 yang sudah dipasang untuk regresi.
import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';
import { readFileSync, realpathSync } from 'node:fs';
import { strict as assert } from 'node:assert';

const cli = execFileSync('which', ['tailwindcss'], { encoding: 'utf8' }).trim();
const css = createRequire(realpathSync(cli))('postcss');
const files = execFileSync('git', ['ls-files', '*.css', '*.html', '*.js', '*.mjs'], { encoding: 'utf8' })
  .trim()
  .split('\n')
  .filter((f) => /^(web|belutmetik|bmd|surat|esurat|operasional|humas|mutu|bos|layanan)\//.test(f));
const stats = {};
const count = (s, re) => [...s.matchAll(re)].length;
for (const file of files) {
  const s = readFileSync(file, 'utf8');
  const blocks = file.endsWith('.css')
    ? [s]
    : [...s.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/gi)].map((x) => x[1]);
  const row = (stats[file.split('/')[0]] ??= {
    files: 0,
    css: 0,
    style: 0,
    inline: 0,
    js: 0,
    utility: 0,
    id: 0,
    important: 0,
    media: 0,
    duplicate: 0,
  });
  row.files++;
  row.css += Number(file.endsWith('.css'));
  row.style += count(s, /<style\b/gi);
  row.inline += count(s, /\sstyle\s*=\s*["']/gi);
  row.js += count(s, /\.style(?:\.|\[)|createElement\(['"]style['"]\)|setAttribute\(['"]style['"]/g);
  row.utility += count(
    s,
    /\b(?:sm:|md:|lg:|xl:|hover:)?(?:bg|text|rounded|space|px|py|grid-cols|gap)-[a-z0-9]+/gi,
  );
  for (const block of blocks) {
    const tree = css.parse(block, { from: file });
    const seen = new Set();
    tree.walkAtRules('media', () => row.media++);
    tree.walkDecls((d) => (row.important += Number(!!d.important)));
    tree.walkRules((rule) => {
      row.id += Number(/#[\w-]+/.test(rule.selector));
      const key = rule.toString().replace(/\s+/g, ' ');
      if (seen.has(key)) {
        row.duplicate++;
        console.log(file, rule.selector.slice(0, 60));
      }
      seen.add(key);
      if (file !== 'web/panel-ui.css' && !file.includes('tailwind') && rule.parent.params !== 'print')
        assert.doesNotMatch(rule.selector, /\.pn-(?:sisi|menu|masuk|atas|profil-btn|pindah)\b/, file);
    });
  }
  if (!file.includes('tailwind'))
    assert.doesNotMatch(s, /createElement\(['"]style['"]\)[^;]*\.pn-menu/, file);
}
console.table(stats);
