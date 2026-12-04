import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const pagesDir = join(process.cwd(), 'src', 'app', 'pages');
const listFiles = [];
const formFiles = [];
const ganttFile = join(pagesDir, 'planejamentos', 'planejamentos-gantt.page.ts');

function walk(dir) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) walk(full);
    else if (entry.name.endsWith('-list.page.ts')) listFiles.push(full);
    else if (entry.name.endsWith('-form.page.ts')) formFiles.push(full);
  }
}

walk(pagesDir);

function transformList(src, file) {
  if (file.includes('usuarios-list')) return { src, ok: true, skipped: true };
  if (src.includes('class="bento"')) return { src, ok: true, skipped: true };

  let out = src;

  // open bento + header class
  out = out.replace(
    /(template:\s*`\s*\n\s*)<app-page-header(\s*\n)/,
    '$1<div class="bento">\n      <app-page-header$2        class="bento__header"\n',
  );

  // move stat-strip into side, open main panel
  const panelStat =
    /(\s*)<div class="panel">\s*\n\s*<app-stat-strip(\s*\[items\]="stats\(\)"\s*label="Resumo da lista"\s*\/>)\s*\n/;
  if (!panelStat.test(out)) {
    return { src, ok: false, error: 'panel+stat not matched' };
  }
  out = out.replace(
    panelStat,
    '\n      <div class="bento__side">\n        <app-stat-strip$2\n      </div>\n\n      <div class="panel bento__main">\n',
  );

  // close bento before end of template
  const endMatch = out.match(/(\n\s*)<\/div>\s*\n\s*`,/);
  if (!endMatch) {
    return { src, ok: false, error: 'template end not matched' };
  }
  out = out.replace(/(\n\s*)(<\/div>)\s*\n(\s*`,)/, '$1$2$1</div>$3');

  return { src: out, ok: true };
}

function transformForm(src, file) {
  if (src.includes('class="bento"')) return { src, ok: true, skipped: true };

  let out = src;

  out = out.replace(
    /(template:\s*`\s*\n\s*)<app-page-header(\s*\n)/,
    '$1<div class="bento">\n      <app-page-header$2        class="bento__header"\n',
  );

  // panel opens -> main
  if (!out.includes('<div class="panel">')) {
    return { src, ok: false, error: 'panel open not found' };
  }
  out = out.replace('<div class="panel">', '<div class="panel bento__main">');

  // move aside out of panel into side, close main, close bento
  const asideRe =
    /(\s*)<app-form-aside\s*\[tips\]="asideTips"\s*\/>\s*\n(\s*)<\/div>\s*\n(\s*`,)/;
  if (!asideRe.test(out)) {
    return { src, ok: false, error: 'aside+close not matched' };
  }
  out = out.replace(
    asideRe,
    '\n      </div>\n\n      <div class="bento__side">\n        <app-form-aside [tips]="asideTips" />\n      </div>\n    </div>\n  `,',
  );

  return { src: out, ok: true };
}

function transformGantt(src) {
  if (src.includes('class="bento"')) return { src, ok: true, skipped: true };
  let out = src;

  out = out.replace(
    /(template:\s*`\s*\n\s*)(<app-page-header\b[^>]*\/>)/,
    '$1<div class="bento">\n    $2',
  );

  // if page-header is multi-line self-closing
  if (!out.includes('class="bento"')) {
    out = out.replace(
      /(template:\s*`\s*\n\s*)<app-page-header(\s*\n)/,
      '$1<div class="bento">\n      <app-page-header$2        class="bento__header"\n',
    );
    // ensure closing of header tag still works - if we injected class mid-attrs ok
  } else {
    out = out.replace(
      /<div class="bento">\s*\n\s*(<app-page-header\b)/,
      '<div class="bento">\n    <div class="bento__header-wrap" hidden></div>\n    $1',
    );
    // simpler: add class on single-line header
    out = out.replace(
      /<app-page-header([^>]*)(\/>)/,
      '<app-page-header class="bento__header"$1$2',
    );
  }

  out = out.replace(
    /(<div class="panel">)/,
    '<div class="panel bento__main" style="grid-column: 1 / -1;">',
  );

  const endMatch = out.match(/(\n\s*)<\/div>\s*\n(\s*`,)/);
  if (!endMatch) return { src, ok: false, error: 'gantt end not matched' };
  out = out.replace(/(\n\s*)(<\/div>)\s*\n(\s*`,)/, '$1$2$1</div>$3');

  return { src: out, ok: true };
}

let changed = 0;
let failed = [];

for (const file of listFiles) {
  const src = readFileSync(file, 'utf8');
  const r = transformList(src, file);
  if (!r.ok) {
    failed.push(`${file}: ${r.error}`);
    continue;
  }
  if (!r.skipped) {
    writeFileSync(file, r.src);
    changed++;
  }
}

for (const file of formFiles) {
  const src = readFileSync(file, 'utf8');
  const r = transformForm(src, file);
  if (!r.ok) {
    failed.push(`${file}: ${r.error}`);
    continue;
  }
  if (!r.skipped) {
    writeFileSync(file, r.src);
    changed++;
  }
}

{
  const src = readFileSync(ganttFile, 'utf8');
  const r = transformGantt(src);
  if (!r.ok) failed.push(`gantt: ${r.error}`);
  else if (!r.skipped) {
    writeFileSync(ganttFile, r.src);
    changed++;
  }
}

console.log(`changed=${changed}`);
if (failed.length) {
  console.log('FAILED:');
  for (const f of failed) console.log(' -', f);
  process.exitCode = 1;
}
