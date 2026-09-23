import { readFileSync, writeFileSync, globSync } from 'node:fs';

const files = globSync('src/app/pages/**/*-form.page.ts');

for (const f of files) {
  let c = readFileSync(f, 'utf8');
  const orig = c;

  // 1) Fix glued tags: p-inputnumberinputId / pInputTextinputId / etc.
  c = c.replace(/([A-Za-z0-9])(inputId=)/g, '$1 $2');

  // 2) Native inputs/textarea wrongly given inputId → restore id=
  //    (they need id for label for/id association)
  c = c.replace(/(<input\b[^>]*?)\s+inputId=/g, '$1 id=');
  c = c.replace(/(<textarea\b[^>]*?)\s+inputId=/g, '$1 id=');

  // 3) Remaining single-line PrimeNG widgets still using id=
  //    Match only within a single opening tag (no > between)
  c = c.replace(
    /(<p-(?:select|inputnumber|datepicker|multiselect)\s[^>]*?)\sid=/g,
    '$1 inputId=',
  );

  // 4) Normalize indentation of multi-line inputId lines (cosmetic)
  c = c.replace(/\n {3}inputId=/g, '\n            inputId=');

  if (c !== orig) {
    writeFileSync(f, c);
    console.log('fixed:', f);
  }
}
console.log('done');
