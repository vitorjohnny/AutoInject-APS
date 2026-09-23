import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const root = process.cwd();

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

const STAT_IMPORT = "import { StatStripComponent } from '../../shared/components/stat-strip/stat-strip';\n";

function addStatStripImport(src) {
  if (src.includes('StatStripComponent')) return src;
  const anchor = "import { ListToolbarComponent } from '../../shared/components/list-toolbar/list-toolbar';";
  if (!src.includes(anchor)) throw new Error('anchor import ListToolbar not found');
  return src.replace(anchor, anchor + '\n' + STAT_IMPORT.trimEnd());
}

function addStatStripToImportsArray(src) {
  if (/imports:\s*\[[^\]]*StatStripComponent/.test(src)) return src;
  return src.replace(
    /imports:\s*\[([^\]]*)\]/,
    (m, inner) => {
      if (!inner.includes('ListToolbarComponent')) return m;
      if (inner.includes('StatStripComponent')) return m;
      return `imports: [StatStripComponent, ${inner.trim()}]`.replace(/\s+/g, ' ').replace('[ ', '[');
    },
  );
}

function insertStatStripTemplate(src) {
  if (src.includes('<app-stat-strip')) return src;
  const lines = src.split('\n');
  const panelIdx = lines.findIndex((l) => l.trim() === '<div class="panel">');
  if (panelIdx === -1) throw new Error('panel not found');
  const toolbarIdx = lines.findIndex((l) => l.includes('<app-list-toolbar'));
  if (toolbarIdx === -1 || toolbarIdx <= panelIdx) throw new Error('toolbar not found after panel');
  const indent = '      ';
  const block = [
    `${indent}<app-stat-strip [items]="stats()" label="Resumo da lista" />`,
    '',
  ];
  lines.splice(panelIdx + 1, 0, ...block);
  return lines.join('\n');
}

function addStatsComputed(src) {
  if (src.includes('readonly stats = computed')) return src;

  const hasStatus = src.includes('statusOptions') && src.includes('statusFilter');
  let statsBody;

  if (hasStatus) {
    statsBody = `
  readonly stats = computed(() => {
    const all = this.itemsAll();
    const shown = this.filtered();
    const byStatus = new Map<string, number>();
    for (const item of all) {
      const s = (item as { status?: string }).status;
      if (s) byStatus.set(s, (byStatus.get(s) ?? 0) + 1);
    }
    const statusCards = this.statusOptions.map((opt) => ({
      label: opt.label,
      value: byStatus.get(opt.value) ?? 0,
      tone: TONE_MAP[opt.value] ?? ('default' as const),
      icon: 'pi pi-circle',
    }));
    return [
      { label: 'Total', value: all.length, icon: 'pi pi-database' },
      { label: 'Exibindo', value: shown.length, icon: 'pi pi-filter' },
      ...statusCards,
    ];
  });
`;
  } else {
    statsBody = `
  readonly stats = computed(() => {
    const all = this.itemsAll();
    const shown = this.filtered();
    return [
      { label: 'Total', value: all.length, icon: 'pi pi-database' },
      { label: 'Exibindo', value: shown.length, icon: 'pi pi-filter' },
    ];
  });
`;
  }

  const toneMap = `
const TONE_MAP: Record<string, 'default' | 'info' | 'warn' | 'danger' | 'success'> = {
  ativo: 'success',
  inativo: 'default',
  disponivel: 'success',
  manutencao: 'warn',
  parada: 'danger',
  pendente: 'warn',
  em_producao: 'info',
  em_andamento: 'info',
  concluida: 'success',
  concluido: 'success',
  cancelada: 'default',
  aguardando: 'warn',
  atrasado: 'danger',
};
`;

  // Identify the main array signal name
  const signalMatch = src.match(/readonly (\w+) = signal<[^>]+>\(\[\]\);/);
  if (!signalMatch) throw new Error('main array signal not found');
  const arrName = signalMatch[1];

  // Insert itemsAll helper + stats after the filtered computed (or after statusOptions)
  const helper = `
  readonly itemsAll = this.${arrName};
${statsBody}`;

  // Find end of filtered computed block: search for "async ngOnInit"
  const ngIdx = src.indexOf('  async ngOnInit');
  if (ngIdx === -1) throw new Error('ngOnInit not found');

  let out = src.slice(0, ngIdx) + helper + '\n' + src.slice(ngIdx);

  // Add TONE_MAP before @Component if not present
  if (!out.includes('const TONE_MAP')) {
    out = out.replace('@Component({', toneMap.trim() + '\n\n@Component({');
  }

  return out;
}

let ok = 0;
for (const rel of LISTS) {
  const path = join(root, 'src/app/pages', rel);
  let src = readFileSync(path, 'utf8');
  src = addStatStripImport(src);
  src = addStatStripToImportsArray(src);
  src = insertStatStripTemplate(src);
  src = addStatsComputed(src);
  writeFileSync(path, src, 'utf8');
  ok++;
  console.log('OK', rel);
}
console.log(`Done: ${ok}/${LISTS.length}`);
