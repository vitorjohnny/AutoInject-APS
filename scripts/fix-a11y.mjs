import { readFileSync, writeFileSync, globSync } from 'node:fs';

const files = globSync('src/app/pages/**/*-form.page.ts');

for (const f of files) {
  let c = readFileSync(f, 'utf8');
  const orig = c;

  // 1) Remaining single-line PrimeNG widgets still using id=
  c = c.replace(/<(p-(?:select|inputnumber|datepicker|multiselect))\s+id=/g, '<$1 inputId=');

  // 2) Align multiline inputId indent with formControlName
  c = c.replace(
    /\n(\s*)inputId="([^"]+)"(\s*\n)(\s*)formControlName=/g,
    (_m, _i, id, nl, fcnIndent) => `\n${fcnIndent}inputId="${id}"${nl}${fcnIndent}formControlName=`,
  );

  // 3) ids on error messages for aria-describedby
  c = c.replace(
    /@if \(fieldInvalid\('(\w+)'\)\) \{\s*\n(\s*)<small class="error" role="alert">/g,
    (_m, name, indent) =>
      `@if (fieldInvalid('${name}')) {\n${indent}<small class="error" id="${name}-error" role="alert">`,
  );

  // Collect fields
  const invalidNames = new Set([...c.matchAll(/fieldInvalid\('(\w+)'\)/g)].map((m) => m[1]));
  const requiredNames = new Set(
    [...c.matchAll(/<label for="(\w+)">[^<]*\*<\/label>/g)].map((m) => m[1]),
  );

  // 4) aria-invalid / aria-describedby / aria-required on controls
  const controlNames = new Set([...invalidNames, ...requiredNames]);
  for (const name of controlNames) {
    const wantsInvalid = invalidNames.has(name);
    const wantsRequired = requiredNames.has(name);
    if (!wantsInvalid && !wantsRequired) continue;

    c = c.replace(
      new RegExp(
        `(<(?:input|textarea|p-select|p-inputnumber|p-datepicker|p-multiselect)\\b[^>]*?formControlName="${name}"[^>]*?)(\\s*/?>)`,
        'g',
      ),
      (m, body, close) => {
        const attrs = [];
        if (wantsInvalid && !body.includes('aria-invalid')) {
          attrs.push(`[attr.aria-invalid]="fieldInvalid('${name}') ? true : null"`);
          attrs.push(`[attr.aria-describedby]="fieldInvalid('${name}') ? '${name}-error' : null"`);
        }
        if (wantsRequired && !body.includes('aria-required')) {
          attrs.push(`aria-required="true"`);
        }
        if (!attrs.length) return m;

        if (body.includes('\n')) {
          const indentMatch = body.match(/\n(\s*)formControlName=/);
          const indent = indentMatch ? indentMatch[1] : '            ';
          return `${body}\n${indent}${attrs.join(`\n${indent}`)}${close}`;
        }
        return `${body} ${attrs.join(' ')}${close}`;
      },
    );
  }

  if (c !== orig) {
    writeFileSync(f, c);
    console.log('a11y ok:', f);
  }
}
console.log('done');
