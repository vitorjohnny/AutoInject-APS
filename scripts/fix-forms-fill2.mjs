import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const root = process.cwd();

const FORMS = [
  'clientes/clientes-form.page.ts',
  'moldes/moldes-form.page.ts',
  'usuarios/usuarios-form.page.ts',
  'apontamentos/apontamentos-form.page.ts',
  'maquinas/maquinas-form.page.ts',
  'produtos/produtos-form.page.ts',
  'itens-planejamento/itens-planejamento-form.page.ts',
  'parametros/parametros-form.page.ts',
  'planejamentos/planejamentos-form.page.ts',
  'ordens/ordens-form.page.ts',
];

function removeBrokenPanel(src) {
  // Match .panel { padding: 24px; <junk> } that appears after form-layout block
  return src.replace(/\n\s*\.panel \{\n\s*padding: 24px;\n\s*\}\n/g, '\n');
}

function ensurePanelPadding(src) {
  if (/styles: `\n\s*\.panel \{\n\s*padding: 24px;/.test(src)) return src;
  return src.replace(/styles: `\n/, 'styles: `\n    .panel {\n      padding: 24px;\n    }\n\n');
}

function removeTrailingCommaImports(src) {
  return src.replace(/imports:\s*\[([^\]]*?),\s*\]/g, (m, inner) => `imports: [${inner.replace(/,\s*$/, '').trim()}]`);
}

function hasAsideTipsProp(src) {
  return /readonly asideTips\s*:/.test(src);
}

let issues = [];
for (const rel of FORMS) {
  const path = join(root, 'src/app/pages', rel);
  let src = readFileSync(path, 'utf8');
  const before = src;
  src = removeBrokenPanel(src);
  src = ensurePanelPadding(src);
  src = removeTrailingCommaImports(src);
  if (src !== before) {
    writeFileSync(path, src, 'utf8');
  }
  const tipsOk = hasAsideTipsProp(src);
  const panelCount = (src.match(/\.panel \{/g) || []).length;
  const broken = /\.\s*\}/.test(src) || /padding: 24px;\n\s{5,}\}/.test(src);
  console.log(rel, { tipsOk, panelCount, broken: broken || panelCount !== 1 });
  if (!tipsOk || panelCount !== 1 || broken) issues.push(rel);
}

// Same trailing comma for lists
const LISTS = [
  'clientes/clientes-list.page.ts',
  'moldes/moldes-list.page.ts',
  'usuarios/usuarios-list.page.ts',
  'apontamentos/apontamentos-list.page.ts',
  'maquinas/maquinas-list.page.ts',
  'produtos/produtos-list.page.ts',
  'itens-planejamento/itens-planejamento-list.page.ts',
  'parametros/parametros-list.page.ts',
  'planejamentos/planejamentos-list.page.ts',
  'ordens/ordens-list.page.ts',
];
for (const rel of LISTS) {
  const path = join(root, 'src/app/pages', rel);
  let src = readFileSync(path, 'utf8');
  const before = src;
  src = removeTrailingCommaImports(src);
  if (src !== before) writeFileSync(path, src, 'utf8');
}

console.log(issues.length ? 'ISSUES: ' + issues.join(', ') : 'All forms OK');
