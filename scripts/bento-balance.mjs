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

let fixed = 0;
for (const file of files) {
  const src = readFileSync(file, 'utf8');
  const m = src.match(/(template:\s*`)([\s\S]*?)(`,\s*\n\s*styles:)/);
  if (!m) continue;
  let html = m[2];
  const open = (html.match(/<div\b/g) || []).length;
  const close = (html.match(/<\/div>/g) || []).length;
  if (open === close) continue;

  // Prefer removing trailing extra </div> right before end of template
  if (close > open) {
    let excess = close - open;
    // strip trailing whitespace-only lines of </div>
    const lines = html.split('\n');
    while (excess > 0 && lines.length) {
      const idx = lines.length - 1;
      if (/^\s*$/.test(lines[idx])) {
        lines.pop();
        continue;
      }
      if (/^\s*<\/div>\s*$/.test(lines[idx])) {
        lines.pop();
        excess--;
        continue;
      }
      // try merge on same line like `</div>  ` already fixed
      break;
    }
    if (excess > 0) {
      // last resort: remove last N </div> occurrences
      let count = 0;
      html = html.replace(/<\/div>/g, (s, offset) => {
        count++;
        return count <= close - open ? '' : s;
      });
      // that removes first ones - wrong. Do from end:
      html = m[2];
      let toRemove = close - open;
      const re = /<\/div>/g;
      const positions = [];
      let mm;
      while ((mm = re.exec(html))) positions.push(mm.index);
      const removeSet = new Set(positions.slice(0, toRemove));
      let out = '';
      let pi = 0;
      let last = 0;
      re.lastIndex = 0;
      while ((mm = re.exec(html))) {
        if (removeSet.has(mm.index)) {
          out += html.slice(last, mm.index);
          last = mm.index + mm[0].length;
        }
      }
      out += html.slice(last);
      html = out;
    } else {
      html = lines.join('\n');
      if (!html.endsWith('\n')) html += '\n';
      // ensure we didn't break - recheck
      const o2 = (html.match(/<div\b/g) || []).length;
      const c2 = (html.match(/<\/div>/g) || []).length;
      if (o2 !== c2) {
        console.log('still unbalanced after line strip', file, o2, c2);
        continue;
      }
    }
  } else {
    // open > close: append closes before end
    const missing = open - close;
    html = html.replace(/\s*$/, '\n' + '    </div>\n'.repeat(missing));
  }

  const o3 = (html.match(/<div\b/g) || []).length;
  const c3 = (html.match(/<\/div>/g) || []).length;
  if (o3 !== c3) {
    console.log('FAIL balance', file, o3, c3);
    continue;
  }

  const next = src.replace(m[1] + m[2] + m[3], m[1] + html + m[3]);
  writeFileSync(file, next);
  fixed++;
  console.log('balanced', file.replace(/\\/g, '/'), `${open}/${close} -> ${o3}/${c3}`);
}
console.log('fixed', fixed);
