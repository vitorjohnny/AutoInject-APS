
import { Component, inject, OnInit, OnDestroy } from '@angular/core';
import { Router } from '@angular/router';
import { interval, Subscription } from 'rxjs';
import { switchMap, startWith } from 'rxjs/operators';

import {
  LucideCalendar,
  LucideClock,
  LucideCheckCircle,
  LucideChevronLeft,
  LucideChevronRight,
  LucideRefreshCw,
  LucideDynamicIcon,
  LucideIcon,
  LucideMoon,
  LucidePlus,
  LucidePencil,
  LucideSearch,
  LucideSun,
  LucideTrash2,
  LucideUpload,
} from '@lucide/angular';

import { ItemPlanejamentoService, ItemPlanejamentoApi } from '../../services/item-planejamento';
import { ImportacaoCarteiraService } from '../../services/importacao-carteira';

type StatusTarefa = 'planejado' | 'producao' | 'concluido';
type FiltroStatus = 'todos' | StatusTarefa;

interface TarefaCalendario {
  id: number;
  op: string;
  cliente: string;
  inicioPrevisto: string;
  fimPrevisto: string;
  horas: string;
  status: StatusTarefa;
  riscoAtraso: boolean;
}

interface LinhaMaquina {
  id: number;
  codigo: string;
  descricao: string;
  tarefas: TarefaCalendario[];
}

interface Indicador {
  valor: string;
  titulo: string;
  descricao: string;
  icone: LucideIcon;
}

interface DiaSemana {
  rotulo: string;
  data: number;
  mes: number;
  ano: number;
  hoje: boolean;
  dentroDaSemana: boolean;
}

@Component({
  selector: 'app-planejamento',
  standalone: true,
  imports: [
    LucideChevronLeft,
    LucideChevronRight,
    LucideRefreshCw,
    LucideDynamicIcon,
    LucideMoon,
    LucidePlus,
    LucideUpload,
  ],
  styleUrl: './planejamento.css',
  templateUrl: './planejamento.html'
})
export class Planejamento implements OnInit, OnDestroy {

  private readonly router = inject(Router);
  private readonly itemPlanejamentoService = inject(ItemPlanejamentoService);
  private readonly importacaoCarteiraService = inject(ImportacaoCarteiraService);

  private atualizacaoSubscription: Subscription | null = null;

  readonly diasSemana: DiaSemana[] = [];
  private dataInicioSemana: Date = new Date();
  private dataFimSemana: Date = new Date();

  maquinas: LinhaMaquina[] = [];

  readonly legenda: {
    chave: StatusTarefa;
    label: string;
  }[] = [
    { chave: 'planejado', label: 'Planejado' },
    { chave: 'producao', label: 'Em produção' },
    { chave: 'concluido', label: 'Concluído' }
  ];

  statusFiltro: FiltroStatus = 'todos';

  carregando = false;
  erro = '';
  importando = false;
  mensagemImportacao = '';

  ngOnInit(): void {
    this.inicializarSemanaAtual();
    this.carregarItensPlanejamento();
    this.iniciarAtualizacaoAutomatica();
  }

  ngOnDestroy(): void {
    this.pararAtualizacaoAutomatica();
  }

  private inicializarSemanaAtual(): void {
    const hoje = new Date();
    hoje.setHours(0, 0, 0, 0);

    // Encontrar segunda-feira da semana atual
    const diaSemana = hoje.getDay(); // 0=domingo, 1=segunda...
    const segunda = new Date(hoje);
    segunda.setDate(hoje.getDate() - (diaSemana === 0 ? 6 : diaSemana - 1));
    segunda.setHours(0, 0, 0, 0);

    this.dataInicioSemana = segunda;
    this.dataFimSemana = new Date(segunda);
    this.dataFimSemana.setDate(segunda.getDate() + 4); // sexta-feira

    this.gerarDiasSemana();
  }

  private gerarDiasSemana(): void {
    this.diasSemana.length = 0;

    for (let i = 0; i < 5; i++) {
      const dia = new Date(this.dataInicioSemana);
      dia.setDate(this.dataInicioSemana.getDate() + i);
      dia.setHours(0, 0, 0, 0);

      const hoje = new Date();
      hoje.setHours(0, 0, 0, 0);

      this.diasSemana.push({
        rotulo: this.obterRotuloDia(dia.getDay()),
        data: dia.getDate(),
        mes: dia.getMonth(),
        ano: dia.getFullYear(),
        hoje: dia.getTime() === hoje.getTime(),
        dentroDaSemana: true
      });
    }
  }

  private obterRotuloDia(diaSemana: number): string {
    const rotulos = ['DOM', 'SEG', 'TER', 'QUA', 'QUI', 'SEX', 'SAB'];
    return rotulos[diaSemana];
  }

  private obterNomeMes(mes: number): string {
    const meses = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];
    return meses[mes];
  }

  semanaAnterior(): void {
    this.dataInicioSemana.setDate(this.dataInicioSemana.getDate() - 7);
    this.dataFimSemana.setDate(this.dataFimSemana.getDate() - 7);
    this.gerarDiasSemana();
    this.carregarItensPlanejamento();
  }

  semanaProxima(): void {
    this.dataInicioSemana.setDate(this.dataInicioSemana.getDate() + 7);
    this.dataFimSemana.setDate(this.dataFimSemana.getDate() + 7);
    this.gerarDiasSemana();
    this.carregarItensPlanejamento();
  }

  semanaAtual(): void {
    this.inicializarSemanaAtual();
    this.carregarItensPlanejamento();
  }

  get textoSemana(): string {
    const inicio = this.diasSemana[0];
    const fim = this.diasSemana[4];
    const meses = [
      'Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun',
      'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'
    ];

    if (inicio.mes === fim.mes && inicio.ano === fim.ano) {
      return `${inicio.data} a ${fim.data} de ${meses[inicio.mes]}/${inicio.ano}`;
    }

    return `${inicio.data}/${meses[inicio.mes]}/${inicio.ano} a ${fim.data}/${meses[fim.mes]}/${fim.ano}`;
  }

  get totalOrdens(): number {
    return this.maquinas.reduce(
      (total, maquina) => total + maquina.tarefas.length,
      0
    );
  }

  get totalMaquinas(): number {
    return this.maquinas.length;
  }

  get indicadores(): Indicador[] {
    const todasTarefas = this.maquinas.flatMap(maquina => maquina.tarefas);

    const planejadas = todasTarefas.filter(
      tarefa => tarefa.status === 'planejado'
    ).length;

    const emProducao = todasTarefas.filter(
      tarefa => tarefa.status === 'producao'
    ).length;

    const concluidas = todasTarefas.filter(
      tarefa => tarefa.status === 'concluido'
    ).length;

    return [
      {
        valor: String(this.totalOrdens),
        titulo: 'Ordens na semana',
        descricao: 'Ordens programadas no período',
        icone: LucideCalendar
      },
      {
        valor: String(planejadas),
        titulo: 'Planejadas',
        descricao: 'Aguardando produção',
        icone: LucideSearch
      },
      {
        valor: String(emProducao),
        titulo: 'Em produção',
        descricao: 'Ordens em andamento',
        icone: LucideClock
      },
      {
        valor: String(concluidas),
        titulo: 'Concluídas',
        descricao: 'Ordens finalizadas',
        icone: LucideCheckCircle
      }
    ];
  }

  carregarItensPlanejamento(): void {
    this.carregando = true;
    this.erro = '';

    this.itemPlanejamentoService.listar().subscribe({
      next: (itens: ItemPlanejamentoApi[]) => {
        this.converterItensParaMaquinas(itens);
        this.carregando = false;
      },
      error: (erro: unknown) => {
        console.error('Erro ao carregar itens de planejamento:', erro);
        this.erro = 'Não foi possível carregar os itens de planejamento.';
        this.carregando = false;
      }
    });
  }

  private converterItensParaMaquinas(itens: ItemPlanejamentoApi[]): void {
    const mapaMaquinas = new Map<number, LinhaMaquina>();

    const inicioSemana = new Date(this.dataInicioSemana);
    inicioSemana.setHours(0, 0, 0, 0);

    const fimSemana = new Date(this.dataFimSemana);
    fimSemana.setHours(23, 59, 59, 999);

    itens
      .filter(item => item.ativo)
      .filter(item => {
        const inicio = new Date(item.inicioPrevisto);
        const fim = new Date(item.fimPrevisto);
        // Item aparece se intersecta com a semana selecionada
        return inicio <= fimSemana && fim >= inicioSemana;
      })
      .forEach(item => {
        let maquina = mapaMaquinas.get(item.maquinaId);

        if (!maquina) {
          maquina = {
            id: item.maquinaId,
            codigo: item.maquina || `MÁQ-${item.maquinaId}`,
            descricao: item.maquina || `Máquina ${item.maquinaId}`,
            tarefas: []
          };
          mapaMaquinas.set(item.maquinaId, maquina);
        }

        const inicio = new Date(item.inicioPrevisto);
        const fim = new Date(item.fimPrevisto);

        maquina.tarefas.push({
          id: item.id,
          op: item.ordemProducao || `OP-${item.ordemProducaoId}`,
          cliente: item.maquina || '',
          inicioPrevisto: item.inicioPrevisto,
          fimPrevisto: item.fimPrevisto,
          horas: this.formatarHorario(item.inicioPrevisto, item.fimPrevisto),
          status: this.converterStatus(item.status),
          riscoAtraso: item.riscoAtraso
        });
      });

    // Ordenar máquinas por código
    const maquinasOrdenadas = Array.from(mapaMaquinas.values()).sort(
      (a, b) => a.codigo.localeCompare(b.codigo)
    );

    this.maquinas = maquinasOrdenadas;
  }

  private converterStatus(status: string): StatusTarefa {
    const valor = status
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[_\s-]/g, '');

    if (valor === 'concluido' || valor === 'finalizado') {
      return 'concluido';
    }

    if (valor === 'producao' || valor === 'emproducao') {
      return 'producao';
    }

    return 'planejado';
  }

  private formatarHorario(inicio: string, fim: string): string {
    if (!inicio || !fim) {
      return '--:--';
    }

    const ini = new Date(inicio);
    const fimDate = new Date(fim);

    if (Number.isNaN(ini.getTime()) || Number.isNaN(fimDate.getTime())) {
      return '--:--';
    }

    return `${ini.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })} – ${fimDate.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}`;
  }

  alterarFiltro(valor: string): void {
    if (valor === 'todos' || valor === 'planejado' || valor === 'producao' || valor === 'concluido') {
      this.statusFiltro = valor;
    }
  }

  tarefasDoDia(maquina: LinhaMaquina, indiceDia: number): TarefaCalendario[] {
    const dia = this.diasSemana[indiceDia];
    const inicioDia = new Date(dia.ano, dia.mes, dia.data, 0, 0, 0);
    const fimDia = new Date(dia.ano, dia.mes, dia.data, 23, 59, 59);

    return maquina.tarefas.filter(tarefa => {
      const correspondeStatus = this.statusFiltro === 'todos' || tarefa.status === this.statusFiltro;

      const inicio = new Date(tarefa.inicioPrevisto);
      const fim = new Date(tarefa.fimPrevisto);

      // A tarefa aparece neste dia se o intervalo [inicio, fim] intersecta [inicioDia, fimDia]
      const intersecta = inicio <= fimDia && fim >= inicioDia;

      return correspondeStatus && intersecta;
    });
  }

  selecionarTarefa(tarefa: TarefaCalendario): void {
    console.log('Tarefa selecionada:', tarefa);
  }

  novoPlanejamento(): void {
    this.router.navigate(['/registro-planejamento']);
  }

  importarCarteira(event: Event): void {
    const input = event.target as HTMLInputElement;
    const arquivo = input.files?.[0];
    if (!arquivo) return;
    this.importando = true;
    this.mensagemImportacao = '';
    this.importacaoCarteiraService.importar(arquivo).subscribe({
      next: resumo => {
        this.importando = false;
        this.mensagemImportacao = `Importação concluída: ${resumo.linhasLidas} linhas, ${resumo.ordensImportadas} ordens e ${resumo.itensCronogramaImportados} itens no cronograma.`;
        this.carregarItensPlanejamento();
        input.value = '';
      },
      error: erro => {
        this.importando = false;
        this.mensagemImportacao = erro?.error?.message || 'Não foi possível importar a planilha. Confira se é um arquivo .xlsx com a aba CARTEIRA_JULHO.';
        input.value = '';
      }
    });
  }

  private iniciarAtualizacaoAutomatica(): void {
    this.atualizacaoSubscription = interval(15000).pipe(
      startWith(0),
      switchMap(() => this.itemPlanejamentoService.listar())
    ).subscribe({
      next: (itens: ItemPlanejamentoApi[]) => {
        this.converterItensParaMaquinas(itens);
      },
      error: () => {
        // Silencioso: não interrompe o usuário com erros de atualização automática
      }
    });
  }

  private pararAtualizacaoAutomatica(): void {
    if (this.atualizacaoSubscription) {
      this.atualizacaoSubscription.unsubscribe();
      this.atualizacaoSubscription = null;
    }
  }

  get ehHoje(): (data: number, mes: number, ano: number) => boolean {
    const hoje = new Date();
    hoje.setHours(0, 0, 0, 0);
    return (d: number, m: number, a: number) => {
      const d2 = new Date(a, m, d);
      d2.setHours(0, 0, 0, 0);
      return d2.getTime() === hoje.getTime();
    };
  }

}
