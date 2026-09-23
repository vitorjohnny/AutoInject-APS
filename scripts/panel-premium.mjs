import { readFileSync, writeFileSync, globSync } from 'node:fs';

// List pages: panel keeps overflow-x only; look comes from global .panel
const listFiles = globSync('src/app/pages/**/*-list.page.ts');
for (const f of listFiles) {
  let c = readFileSync(f, 'utf8');
  const orig = c;
  c = c.replace(
    /\.panel \{\s*\n\s*background:[^}]+?\n\s*overflow-x: auto;\s*\n\s*\}/,
    `.panel {\n      padding: 18px;\n      overflow-x: auto;\n    }`,
  );
  if (c !== orig) {
    writeFileSync(f, c);
    console.log('list panel:', f);
  }
}

// Form pages: panel keeps max-width only; look comes from global .panel
const formFiles = globSync('src/app/pages/**/*-form.page.ts');
for (const f of formFiles) {
  let c = readFileSync(f, 'utf8');
  const orig = c;
  c = c.replace(
    /\.panel \{\s*\n\s*background:[^}]+?max-width: (\d+)px;\s*\n\s*\}/,
    `.panel {\n      padding: 24px;\n      max-width: $1px;\n    }`,
  );
  if (c !== orig) {
    writeFileSync(f, c);
    console.log('form panel:', f);
  }
}

console.log('done');
