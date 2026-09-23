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
      'Parâmetros orientam tempo padrão e refugo.',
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

function fixBrokenPanelStyles(src) {
  return src.replace(
    /\n    \.panel \{\n      padding: 24px;\n\s*\}\n/,
    '\n',
  );
}

function ensureAsideTips(src, tips) {
  if (/readonly asideTips\s*[:=]/.test(src)) return src;
  const arr = tips.map((t) => `    '${t.replace(/'/g, "\\'")}',`).join('\n');
  const prop = `  readonly asideTips: string[] = [\n${arr}\n  ];\n\n`;

  if (src.includes('  readonly form =')) {
    return src.replace('  readonly form =', prop + '  readonly form =');
  }
  if (src.includes('  private editId')) {
    return src.replace('  private editId', prop + '  private editId');
  }
  throw new Error('insertion point not found for asideTips');
}

function fixTrailingCommaImports(src) {
  return src.replace(/imports:\s*\[([^\]]*?),\s*\]/g, (m, inner) => {
    return `imports: [${inner.replace(/,\s*$/, '').trim()}]`;
  });
}

let ok = 0;
for (const { rel, tips } of FORMS) {
  const path = join(root, 'src/app/pages', rel);
  let src = readFileSync(path, 'utf8');
  src = fixBrokenPanelStyles(src);
  src = ensureAsideTips(src, tips);
  src = fixTrailingCommaImports(src);
  writeFileSync(path, src, 'utf8');
  ok++;
  console.log('OK', rel);
}
console.log(`Done: ${ok}/${FORMS.length}`);
