import { readFileSync, writeFileSync, globSync } from 'node:fs';

const files = globSync('src/app/pages/**/*.page.ts');

for (const f of files) {
  let c = readFileSync(f, 'utf8');
  const orig = c;

  // Strip visual props from component .panel (look comes from global styles.scss)
  // List/gantt panels: keep padding + overflow-x
  c = c.replace(
    /\.panel \{\s*\n\s*background: var\(--makko-surface\);\s*\n\s*border: 1px solid var\(--makko-border\);\s*\n\s*border-radius: 10px;\s*\n\s*padding: (\d+)px;\s*\n\s*overflow-x: auto;\s*\n\s*\}/g,
    `.panel {\n      padding: $1px;\n      overflow-x: auto;\n    }`,
  );

  // Form panels: keep padding + max-width only
  c = c.replace(
    /\.panel \{\s*\n\s*background: var\(--makko-surface\);\s*\n\s*border: 1px solid var\(--makko-border\);\s*\n\s*border-radius: 10px;\s*\n\s*padding: (\d+)px;\s*\n\s*max-width: (\d+)px;\s*\n\s*\}/g,
    `.panel {\n      padding: $1px;\n      max-width: $2px;\n    }`,
  );

  // Already partially rewritten (panel-premium) → normalize
  c = c.replace(
    /\.panel \{\s*\n\s*background:[^}]+?\n\s*overflow-x: auto;\s*\n\s*\}/g,
    `.panel {\n      padding: 18px;\n      overflow-x: auto;\n    }`,
  );

  // Form panels from panel-premium already fine — but normalize any residual bg
  c = c.replace(
    /\.panel \{\s*\n\s*background:[^}]+?max-width: (\d+)px;\s*\n\s*\}/g,
    `.panel {\n      padding: 24px;\n      max-width: $1px;\n    }`,
  );

  if (c !== orig) {
    writeFileSync(f, c);
    console.log('cleaned:', f);
  }
}
console.log('done');
