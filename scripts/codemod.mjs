import { readFileSync, writeFileSync } from 'node:fs';
import { globSync } from 'node:fs';

// ---- LIST PAGES ----
const listFiles = globSync('src/app/pages/**/*-list.page.ts');

for (const f of listFiles) {
  let c = readFileSync(f, 'utf8');
  const orig = c;

  // aria-label on icon-only action buttons
  c = c.replaceAll(
    '<p-button icon="pi pi-pencil" [text]="true" severity="secondary"',
    '<p-button icon="pi pi-pencil" ariaLabel="Editar" [text]="true" severity="secondary"',
  );
  c = c.replaceAll(
    '<p-button icon="pi pi-trash" [text]="true" severity="danger"',
    '<p-button icon="pi pi-trash" ariaLabel="Excluir" [text]="true" severity="danger"',
  );

  // th scope="col"
  c = c.replace(/<th>([^<]+)<\/th>/g, '<th scope="col">$1</th>');
  // empty actions column header
  c = c.replaceAll('<th style="width: 120px"></th>', '<th scope="col" style="width: 120px">Ações</th>');
  c = c.replaceAll('<th scope="col" style="width: 120px"></th>', '<th scope="col" style="width: 120px">Ações</th>');

  // panel overflow-x
  c = c.replace(
    /(\.panel \{\s*\n\s*background: var\(--makko-surface\);\s*\n\s*border: 1px solid var\(--makko-border\);\s*\n\s*border-radius: 10px;\s*\n\s*padding: 16px;)/,
    '$1\n      overflow-x: auto;',
  );

  if (c !== orig) {
    writeFileSync(f, c);
    console.log('list ok:', f);
  }
}

// ---- FORM PAGES ----
const formFiles = globSync('src/app/pages/**/*-form.page.ts');

for (const f of formFiles) {
  let c = readFileSync(f, 'utf8');
  const orig = c;

  // PrimeNG widgets: id= → inputId= (host id doesn't link labels)
  // Only on p-select / p-inputnumber / p-datepicker / p-multiselect open tags
  c = c.replace(
    /(<p-(?:select|inputnumber|datepicker|multiselect)\s[\s\S]*?)\sid="([^"]+)"/g,
    '$1inputId="$2"',
  );

  // error color token
  c = c.replaceAll('color: #ef4444;', 'color: var(--makko-danger);');

  // role=alert on error messages
  c = c.replaceAll('<small class="error">', '<small class="error" role="alert">');

  // unify breakpoints to 640px
  c = c.replaceAll('@media (max-width: 768px)', '@media (max-width: 640px)');

  // form-actions: full-width stack on mobile
  c = c.replace(
    /(\.form-actions \{[^}]+\})/,
    `$1

    @media (max-width: 640px) {
      .form-actions {
        flex-direction: column-reverse;
      }

      .form-actions ::ng-deep .p-button {
        width: 100%;
      }
    }`,
  );

  if (c !== orig) {
    writeFileSync(f, c);
    console.log('form ok:', f);
  }
}

console.log('done');
