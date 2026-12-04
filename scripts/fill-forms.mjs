import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const root = process.cwd();

const FORMS = [
  {
    rel: 'clientes/clientes-form.page.ts',
    tips: [
      'Documento deve conter apenas números (CPF/CNPJ).',
      'Cidade e UF são usadas no filtro de listagem.',
      'Clientes inativos deixam de aparecer em novos vínculos.',
      'Telefone aceita DDD + número, com ou sem máscara.',
    ],
  },
  {
    rel: 'moldes/moldes-form.page.ts',
    tips: [
      'Cavidades definem a produção por ciclo do molde.',
      'Tempo de ciclo em segundos alimenta o planejamento.',
      'Vincule as máquinas compatíveis para evitar erros de sequenciamento.',
      'Molde em manutenção some da alocação automática.',
    ],
  },
  {
    rel: 'usuarios/usuarios-form.page.ts',
    tips: [
      'E-mail deve ser único e válido para acesso ao sistema.',
      'Perfil Admin gerencia cadastros e parâmetros.',
      'Perfil Integrante opera listas e apontamentos.',
      'Usuário inativo perde acesso imediatamente.',
    ],
  },
  {
    rel: 'apontamentos/apontamentos-form.page.ts',
    tips: [
      'Registre início e fim reais da execução.',
      'Motivo de parada é obrigatório quando houver interrupção.',
      'Horas produzidas alimentam o apontamento do dia.',
      'Use observações para detalhes de qualidade ou retrabalho.',
    ],
  },
  {
    rel: 'maquinas/maquinas-form.page.ts',
    tips: [
      'Identificação é o código exibido no Gantt.',
      'Status disponível habilita a máquina no planejamento.',
      'Em manutenção ou parada, a máquina sai da fila.',
      'Fabricante e modelo auxiliam a manutenção preventiva.',
    ],
  },
  {
    rel: 'produtos/produtos-form.page.ts',
    tips: [
      'Código é a referência usada nas ordens de produção.',
      'Descrição completa aparece nos selects do sistema.',
      'Unidade de medida define a leitura de quantidades.',
      'Produto inativo não entra em novas OPs.',
    ],
  },
  {
    rel: 'itens-planejamento/itens-planejamento-form.page.ts',
    tips: [
      'Cada item representa uma etapa do planejamento.',
      'Ordem e máquina vinculam o item à operação.',
      'Quantidade prevista guia o apontamento por etapa.',
      'Status concluído encerra o item sem afetar a OP.',
    ],
  },
  {
    rel: 'parametros/parametros-form.page.ts',
    tips: [
      'Parâmetros orientam tempo padrão e refsugo.',
      'Produto, molde e máquina formam a combinação-chave.',
      'Valores negativos ou zero são descartados na validação.',
      'Ajustes aqui impactam novos planejamentos.',
    ],
  },
  {
    rel: 'planejamentos/planejamentos-form.page.ts',
    tips: [
      'Início e fim definem a barra no Gantt.',
      'Máquina precisa estar disponível no período.',
      'Atrasado sinaliza prazo estourado na visão diária.',
      'Vincule a ordem de produção correta para rastreio.',
    ],
  },
  {
    rel: 'ordens/ordens-form.page.ts',
    tips: [
      'Número da OP é único no sistema.',
      'Prioridade alta sobe na fila de planejamento.',
      'Prazo alimenta os alertas de atraso.',
      'Observações ficam visíveis para o chão de fábrica.',
    ],
  },
];

const ASIDE_IMPORT = "import { FormAsideComponent } from '../../shared/components/form-aside/form-aside';\n";

function addAsideImport(src) {
  if (src.includes('FormAsideComponent')) return src;
  const anchor = "import { PageHeader } from '../../shared/components/page-header/page-header';";
  if (!src.includes(anchor)) throw new Error('PageHeader import not found');
  return src.replace(anchor, ASIDE_IMPORT.trimEnd() + '\n' + anchor);
}

function addToImportsArray(src) {
  if (/imports:\s*\[[^\]]*FormAsideComponent/.test(src)) return src;
  return src.replace(/imports:\s*\[([^\]]*)\]/, (m, inner) => {
    if (!inner.includes('PageHeader')) return m;
    if (inner.includes('FormAsideComponent')) return m;
    return `imports: [FormAsideComponent, ${inner.trim()}]`.replace(/\s+/g, ' ').replace('[ ', '[');
  });
}

function wrapTemplate(src) {
  if (src.includes('app-form-aside')) return src;
  const lines = src.split('\n');
  const panelIdx = lines.findIndex((l) => l.trim() === '<div class="panel">');
  if (panelIdx === -1) throw new Error('panel not found');

  // Find form open
  let formOpenIdx = -1;
  for (let i = panelIdx + 1; i < lines.length; i++) {
    if (lines[i].includes('<form [formGroup]="form"')) {
      formOpenIdx = i;
      break;
    }
  }
  if (formOpenIdx === -1) throw new Error('form open not found');

  // Find </form>
  let formCloseIdx = -1;
  for (let i = formOpenIdx; i < lines.length; i++) {
    if (lines[i].trim() === '</form>') {
      formCloseIdx = i;
      break;
    }
  }
  if (formCloseIdx === -1) throw new Error('form close not found');

  // panel close should be formCloseIdx + 1
  if (lines[formCloseIdx + 1]?.trim() !== '</div>') throw new Error('panel close not after form');

  const panelLine = lines[panelIdx];
  const panelIndent = panelLine.match(/^\s*/)[0];

  // Change panel open to include layout wrapper
  lines[panelIdx] = `${panelIndent}<div class="panel">`;
  // Insert form-layout after panel
  lines.splice(panelIdx + 1, 0, `${panelIndent}  <div class="form-layout">`);

  // Recalculate indices after splice (everything after panelIdx shifted by 1)
  const formOpen2 = formOpenIdx + 1;
  const formClose2 = formCloseIdx + 1;
  const panelClose2 = formCloseIdx + 2;

  // Indent form content by 2 spaces (from form open to form close inclusive)
  for (let i = formOpen2; i <= formClose2; i++) {
    if (lines[i].length > 0) lines[i] = '  ' + lines[i];
  }

  // After </form> (now at formClose2), close form-layout and insert aside before closing panel
  const aside = [
    `${panelIndent}  </div>`,
    `${panelIndent}  <app-form-aside [tips]="asideTips" />`,
    `${panelIndent}</div>`,
  ];
  // Currently after form close is panel close </div> at formCloseIdx+2
  // Replace that single </div> with the 3 lines
  lines.splice(formClose2 + 1, 1, ...aside);

  return lines.join('\n');
}

function fixStyles(src) {
  // Remove max-width from .panel
  src = src.replace(/(\.panel \{\n\s*padding: 24px;\n\s*)max-width: \d+px;\n/, '$1');

  // Add form-layout styles before .form-grid if not present
  if (!src.includes('.form-layout')) {
    src = src.replace(
      /(styles: `\n)/,
      `$1    .panel {
      padding: 24px;
    }

    .form-layout {
      display: grid;
      grid-template-columns: minmax(0, 1fr) 300px;
      gap: 24px;
      align-items: start;
    }

    @media (max-width: 960px) {
      .form-layout {
        grid-template-columns: 1fr;
      }
    }

`,
    );
  }

  return src;
}

function addAsideTips(src, tips) {
  if (src.includes('asideTips')) return src;
  const arr = tips.map((t) => `    '${t.replace(/'/g, "\\'")}',`).join('\n');
  const prop = `\n  readonly asideTips: string[] = [\n${arr}\n  ];\n`;

  // Insert before first `readonly form =` or before `private editId`
  if (src.includes('  readonly form =')) {
    return src.replace('\n  readonly form =', prop + '\n  readonly form =');
  }
  if (src.includes('  private editId')) {
    return src.replace('\n  private editId', prop + '\n  private editId');
  }
  throw new Error('insertion point for asideTips not found');
}

let ok = 0;
for (const { rel, tips } of FORMS) {
  const path = join(root, 'src/app/pages', rel);
  let src = readFileSync(path, 'utf8');
  src = addAsideImport(src);
  src = addToImportsArray(src);
  src = wrapTemplate(src);
  src = fixStyles(src);
  src = addAsideTips(src, tips);
  writeFileSync(path, src, 'utf8');
  ok++;
  console.log('OK', rel);
}
console.log(`Done: ${ok}/${FORMS.length}`);
