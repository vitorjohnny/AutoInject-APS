import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import {
  LucideCalendarClock,
  LucideClipboardList,
  LucidePackageCheck,
  LucideRefreshCw,
  LucideFactory,
  LucideChevronLeft,
  LucideChevronRight,
  LucideChevronsLeft,
  LucideChevronsRight,
  LucideInbox,
} from '@lucide/angular';
import { OrdemProducaoApi, OrdemProducaoService } from '../../services/ordem-producao';
import { MaquinaApi, MaquinaService } from '../../services/maquina';
import { PlanejamentoApi, PlanejamentoService } from '../../services/planejamento';

interface MaquinaResumo {
  codigo: string;
  nome: string;
  setor: string;
  situacao: string;
  totalOrdens: number;
  totalPlanejado: number;
  totalProduzido: number;
}

interface Alerta {
  tipo: 'atraso' | 'parada' | 'baixo-progresso';
  titulo: string;
  descricao: string;
  ordem: string;
}

interface PontoGrafico {
  mes: string;
  produzido: number;
}

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, LucideCalendarClock, LucideClipboardList, LucidePackageCheck, LucideRefreshCw, LucideFactory, LucideChevronLeft, LucideChevronRight, LucideChevronsLeft, LucideChevronsRight, LucideInbox],
  styleUrl: './dashboard.css',
  templateUrl: './dashboard.html',
})
export class Dashboard implements OnInit {
  private readonly ordensService = inject(OrdemProducaoService);
  private readonly maquinaService = inject(MaquinaService);
  private readonly planejamentoService = inject(PlanejamentoService);
  private readonly router = inject(Router);

  ordens: OrdemProducaoApi[] = [];
  maquinas: MaquinaApi[] = [];
  planejamentos: PlanejamentoApi[] = [];

  carregando = true;
  erro = '';
  reconectando = false;
  tentativas = 0;
  readonly MAX_TENTATIVAS = 3;

  maquinasResumo: MaquinaResumo[] = [];
  alertas: Alerta[] = [];
  pontosGrafico: PontoGrafico[] = [];

  paginaAtual = 0;
  tamanhoPagina = 10;
  totalRegistros = 0;
  totalPaginas = 1;

  readonly opcoesPagina = [10, 25, 50, 100];

  ngOnInit(): void {
    this.restaurarEstado();
    this.carregar();
  }

  private restaurarEstado(): void {
    try {
      const salvo = localStorage.getItem('dashboard_paginacao');
      if (salvo) {
        const dados = JSON.parse(salvo);
        this.paginaAtual = dados.paginaAtual ?? 0;
        this.tamanhoPagina = dados.tamanhoPagina ?? 10;
      }
    } catch {
      // ignora erro de leitura do localStorage
    }
  }

  private salvarEstado(): void {
    try {
      localStorage.setItem('dashboard_paginacao', JSON.stringify({
        paginaAtual: this.paginaAtual,
        tamanhoPagina: this.tamanhoPagina,
      }));
    } catch {
      // ignora erro de gravação do localStorage
    }
  }

  carregar(): void {
    this.carregando = true;
    this.erro = '';

    this.ordensService.listar(this.paginaAtual, this.tamanhoPagina).subscribe({
      next: pagina => {
        const todas = pagina.content.filter(o => o.ativo)
          .sort((a, b) => new Date(a.dataEntrega).getTime() - new Date(b.dataEntrega).getTime());
        this.ordens = todas;
        this.totalRegistros = pagina.totalElements ?? todas.length;
        // Calcula total de páginas localmente como fallback
        this.totalPaginas = this.totalRegistros === 0 ? 1 : Math.ceil(this.totalRegistros / this.tamanhoPagina);
        // Garante que paginaAtual não ultrapasse o total
        if (this.paginaAtual >= this.totalPaginas) {
          this.paginaAtual = Math.max(0, this.totalPaginas - 1);
        }
        this.salvarEstado();
        this.construirMaquinasResumo();
        this.construirAlertas();
        this.construirGrafico();
        this.carregando = false;
        this.tentativas = 0;
        this.reconectando = false;
        console.log('[Dashboard] Página:', this.paginaAtual, 'Tamanho:', this.tamanhoPagina, 'Total:', this.totalRegistros, 'TotalPaginas:', this.totalPaginas);
      },
      error: () => {
        this.tentativas++;
        if (this.tentativas <= this.MAX_TENTATIVAS) {
          this.reconectando = true;
          this.erro = `Tentando reconectar (${this.tentativas}/${this.MAX_TENTATIVAS})...`;
          setTimeout(() => this.carregar(), 2000);
        } else {
          this.carregando = false;
          this.reconectando = false;
          this.erro = 'Não foi possível conectar ao servidor. Verifique se o backend está rodando e tente novamente.';
        }
      }
    });

    this.maquinaService.listar(0, 500).subscribe({
      next: pagina => {
        this.maquinas = pagina.content.filter(m => m.ativo);
      },
      error: () => {}
    });

    this.planejamentoService.listar(0, 500).subscribe({
      next: pagina => {
        this.planejamentos = pagina.content.filter(p => p.ativo);
      },
      error: () => {}
    });
  }

  private construirMaquinasResumo(): void {
    const mapa = new Map<string, MaquinaResumo>();

    for (const ordem of this.ordens) {
      const maquinaNome = ordem.maquina || 'Sem máquina';
      let m = mapa.get(maquinaNome);
      if (!m) {
        m = {
          codigo: ordem.maquina || '—',
          nome: maquinaNome,
          setor: '—',
          situacao: 'PLANEJADO',
          totalOrdens: 0,
          totalPlanejado: 0,
          totalProduzido: 0,
        };
        mapa.set(maquinaNome, m);
      }
      m.totalOrdens++;
      m.totalPlanejado += ordem.quantidadePlanejada || 0;
      m.totalProduzido += ordem.quantidadeProduzida || 0;
    }

    this.maquinasResumo = Array.from(mapa.values()).slice(0, 6);
  }

  private construirAlertas(): void {
    const alertas: Alerta[] = [];

    for (const ordem of this.ordens) {
      if (this.atrasada(ordem)) {
        alertas.push({
          tipo: 'atraso',
          titulo: 'Prazo vencido',
          descricao: `Entrega prevista para ${this.formatarData(ordem.dataEntrega)}`,
          ordem: ordem.numero,
        });
      }
      if (!ordem.maquina && ordem.status && ordem.status.toUpperCase().includes('PLANEJ')) {
        alertas.push({
          tipo: 'parada',
          titulo: 'Sem máquina definida',
          descricao: 'Ordem planejada sem máquina alocada',
          ordem: ordem.numero,
        });
      }
      const prog = this.progresso(ordem);
      if (prog > 0 && prog < 25 && ordem.status && !ordem.status.toUpperCase().includes('CONCLU')) {
        alertas.push({
          tipo: 'baixo-progresso',
          titulo: 'Baixo progresso',
          descricao: `Apenas ${prog}% produzido`,
          ordem: ordem.numero,
        });
      }
    }

    this.alertas = alertas.slice(0, 6);
  }

  private construirGrafico(): void {
    const agora = new Date();
    const pontos: PontoGrafico[] = [];

    for (let i = 11; i >= 0; i--) {
      const mesRef = new Date(agora.getFullYear(), agora.getMonth() - i, 1);
      const mesAno = mesRef.toLocaleDateString('pt-BR', { month: 'short', year: '2-digit' });

      let produzido = 0;
      for (const ordem of this.ordens) {
        const dEntrega = new Date(ordem.dataEntrega);
        if (dEntrega.getMonth() === mesRef.getMonth() && dEntrega.getFullYear() === mesRef.getFullYear()) {
          produzido += ordem.quantidadeProduzida || 0;
        }
      }

      pontos.push({ mes: mesAno, produzido });
    }

    this.pontosGrafico = pontos;
  }

  get totalPlanejado(): number {
    return this.ordens.reduce((s, o) => s + (o.quantidadePlanejada || 0), 0);
  }

  get totalProduzido(): number {
    return this.ordens.reduce((s, o) => s + (o.quantidadeProduzida || 0), 0);
  }

  get emProducao(): number {
    return this.ordens.filter(o => this.status(o) === 'EM PRODUÇÃO').length;
  }

  get emAtraso(): number {
    return this.ordens.filter(o => this.atrasada(o)).length;
  }

  status(ordem: OrdemProducaoApi): string {
    const produzido = ordem.quantidadeProduzida || 0;
    if (produzido >= ordem.quantidadePlanejada && produzido > 0) return 'CONCLUÍDA';
    if (produzido > 0 || /PRODU/.test((ordem.status || '').toUpperCase())) return 'EM PRODUÇÃO';
    return 'PLANEJADA';
  }

  atrasada(ordem: OrdemProducaoApi): boolean {
    return this.status(ordem) !== 'CONCLUÍDA' && new Date(ordem.dataEntrega).getTime() < new Date().setHours(0, 0, 0, 0);
  }

  progresso(ordem: OrdemProducaoApi): number {
    if (!ordem.quantidadePlanejada) return 0;
    return Math.min(100, Math.round(((ordem.quantidadeProduzida || 0) / ordem.quantidadePlanejada) * 100));
  }

  formatarData(valor: string): string {
    return valor ? new Date(valor).toLocaleDateString('pt-BR') : '—';
  }

  abrirOrdens(): void {
    this.router.navigate(['/ordens']);
  }

  arredondar(valor: number): number {
    return Math.round(valor);
  }

  get inicioRegistro(): number {
    return this.totalRegistros === 0 ? 0 : this.paginaAtual * this.tamanhoPagina + 1;
  }

  get fimRegistro(): number {
    return Math.min((this.paginaAtual + 1) * this.tamanhoPagina, this.totalRegistros);
  }

  mudarTamanhoPagina(valor: string): void {
    this.tamanhoPagina = Number(valor);
    this.paginaAtual = 0;
    this.carregar();
  }

  primeiraPagina(): void {
    this.paginaAtual = 0;
    this.carregar();
  }

  paginaAnterior(): void {
    if (this.paginaAtual > 0) {
      this.paginaAtual--;
      this.carregar();
    }
  }

  proximaPagina(): void {
    if (this.paginaAtual < this.totalPaginas - 1) {
      this.paginaAtual++;
      this.carregar();
    }
  }

  ultimaPagina(): void {
    this.paginaAtual = this.totalPaginas - 1;
    this.carregar();
  }

  corSituacao(situacao: string): string {
    switch (situacao?.toUpperCase()) {
      case 'LIBERADO': return '#e5f6ed';
      case 'EM PRODUÇÃO': return '#fff2d8';
      case 'DISPONIVEL': return '#eef2ff';
      default: return '#f1f1f5';
    }
  }

  textoSituacao(situacao: string): string {
    switch (situacao?.toUpperCase()) {
      case 'LIBERADO': return '#16754a';
      case 'EM PRODUÇÃO': return '#875900';
      case 'DISPONIVEL': return '#2563eb';
      default: return '#59596a';
    }
  }
}
