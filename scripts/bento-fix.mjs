import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const pagesDir = join(process.cwd(), 'src', 'app', 'pages');
const files = [];

function walk(dir) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) walk(full);
    else if (entry.name.endsWith('.page.ts')) files.push(full);
  }
}
walk(pagesDir);

let n = 0;
for (const file of files) {
  let src = readFileSync(file, 'utf8');
  const orig = src;

  // Fix merged close: `</div>  \`,` -> proper closes
  src = src.replace(/<\/div>\s+`,/, '</div>\n    </div>\n  `,');

  // Remove gantt junk wrap
  src = src.replace(/\s*<div class="bento__header-wrap" hidden><\/div>\n/, '\n');
  src = src.replace(
    /<div class="panel bento__main" style="grid-column: 1 \/ -1;">/,
    '<div class="panel bento__main bento__main--full">',
  );

  // form-layout: aside moved out — single column
  src = src.replace(
    /\.form-layout\s*\{\s*display:\s*grid;\s*grid-template-columns:\s*minmax\(0,\s*1fr\)\s*300px;\s*gap:\s*24px;\s*align-items:\s*start;\s*\}/,
    '.form-layout {\n      display: block;\n    }',
  );
  src = src.replace(
    /@media \(max-width: 960px\) \{\s*\.form-layout \{\s*grid-template-columns: 1fr;\s*\}\s*\}\s*/g,
    '',
  );

  if (src !== orig) {
    writeFileSync(file, src);
    n++;
  }
}
console.log(`fixed=${n}`);
