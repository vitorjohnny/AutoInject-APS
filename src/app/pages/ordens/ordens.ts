import { Component, inject, OnInit, ChangeDetectorRef } from '@angular/core';
import { Router } from '@angular/router';
import {
  LucideChevronDown,
  LucideChevronLeft,
  LucideChevronRight,
  LucideChevronsLeft,
  LucideChevronsRight,
  LucideChevronsUpDown,
  LucideChevronUp,
  LucideDynamicIcon,
  LucideIcon,
  LucideMoon,
  LucidePencil,
  LucidePlus,
  LucideSearch,
  LucideTrash2,
} from '@lucide/angular';

import { OrdemProducaoService, OrdemProducaoApi, PaginaApi } from '../../services/ordem-producao';

export interface OrdemProducao {
  id: number;
  numero: string;
  produto: string;
  maquina: string;
  quantidadePlanejada: number;
  quantidadeProduzida: number;
  status: string;
}

type Coluna = 'id' | 'numero' | 'produto' | 'maquina' | 'quantidadePlanejada' | 'quantidadeProduzida' | 'status';
type Direcao = 'asc' | 'desc';

@Component({
  selector: 'app-ordens-producao',
  imports: [
    LucideDynamicIcon,
    LucideChevronLeft,
    LucideChevronRight,
    LucideChevronsLeft,
    LucideChevronsRight,
    LucideMoon,
    LucidePencil,
    LucidePlus,
    LucideSearch,
    LucideTrash2,
  ],
  styleUrl: './ordens.css',
  templateUrl: './ordens.html',
})
export class Ordens implements OnInit {
  private readonly router = inject(Router);
  private readonly ordemService = inject(OrdemProducaoService);
  private readonly cdr = inject(ChangeDetectorRef);

  readonly colunasExibidas: Coluna[] = ['id', 'numero', 'produto', 'maquina', 'quantidadePlanejada', 'quantidadeProduzida', 'status'];
  readonly opcoesPagina = [5, 10, 25, 50];

  ordens: OrdemProducao[] = [];
  tamanhoPagina = 10;
  paginaAtual = 0;
  totalRegistros = 0;
  totalPaginas = 1;

  carregando = false;
  erro = '';

  filtro = '';
  colunaOrdenacao: Coluna = 'numero';
  direcao: Direcao = 'asc';

  ngOnInit(): void {
    this.carregarOrdens();
  }

  carregarOrdens(): void {
    this.carregando = true;
    this.erro = '';

    this.ordemService.listar(this.paginaAtual, this.tamanhoPagina)
      .subscribe({
        next: (pagina: PaginaApi<OrdemProducaoApi>) => {
          console.log('Resposta completa da API:', pagina);
          console.log('Conteúdo recebido:', pagina.content);

          this.ordens = pagina.content.map(
            (ordem: OrdemProducaoApi) => this.converterOrdem(ordem)
          );

          console.log('Ordens convertidas:', this.ordens);
          console.log('Total de ordens:', this.ordens.length);

          this.totalRegistros = pagina.totalElements;
          this.totalPaginas = Math.max(1, pagina.totalPages);
          this.paginaAtual = pagina.number;
          this.carregando = false;
          this.cdr.markForCheck();
        },
        error: (erro) => {
          console.error('Erro ao carregar ordens:', erro);
          this.erro = 'Não foi possível carregar as ordens de produção.';
          this.carregando = false;
        },
      });
  }

  private converterOrdem(api: OrdemProducaoApi): OrdemProducao {
    return {
      id: api.id,
      numero: api.numero,
      produto: api.produtoDescricao || api.produtoCodigo || 'N/A',
      maquina: api.maquina || 'N/A',
      quantidadePlanejada: api.quantidadePlanejada,
      quantidadeProduzida: api.quantidadeProduzida,
      status: api.status,
    };
  }

  get registros(): OrdemProducao[] {
    const termo = this.filtro.trim().toLowerCase();

    const filtrados = termo
      ? this.ordens.filter((ordem) =>
          [
            ordem.id,
            ordem.numero,
            ordem.produto,
            ordem.maquina,
            ordem.quantidadePlanejada,
            ordem.quantidadeProduzida,
            ordem.status,
          ].some((valor) => String(valor).toLowerCase().includes(termo)),
        )
      : [...this.ordens];

    const coluna = this.colunaOrdenacao;
    const sinal = this.direcao === 'asc' ? 1 : -1;

    return filtrados.sort((a, b) => {
      const valorA = a[coluna];
      const valorB = b[coluna];

      if (
        typeof valorA === 'number' &&
        typeof valorB === 'number'
      ) {
        return (valorA - valorB) * sinal;
      }

      return String(valorA).localeCompare(
        String(valorB),
        'pt-BR'
      ) * sinal;
    });
  }

  get paginaOrdens(): OrdemProducao[] {
    // A paginação é feita pelo backend.
    // O filtro e a ordenação acima atuam na página carregada.
    return this.registros;
  }

  get inicioRegistro(): number {
    return this.totalRegistros === 0
      ? 0
      : this.paginaAtual * this.tamanhoPagina + 1;
  }

  get fimRegistro(): number {
    return Math.min(
      (this.paginaAtual + 1) * this.tamanhoPagina,
      this.totalRegistros
    );
  }

  aplicarFiltro(valor: string): void {
    this.filtro = valor;
  }

  ordenarPor(coluna: Coluna): void {
    if (this.colunaOrdenacao === coluna) {
      this.direcao = this.direcao === 'asc' ? 'desc' : 'asc';
    } else {
      this.colunaOrdenacao = coluna;
      this.direcao = 'asc';
    }
  }

  iconeOrdenacao(coluna: Coluna): LucideIcon {
    if (this.colunaOrdenacao !== coluna) {
      return LucideChevronsUpDown;
    }

    return this.direcao === 'asc' ? LucideChevronUp : LucideChevronDown;
  }

  mudarTamanhoPagina(valor: string): void {
    this.tamanhoPagina = Number(valor);
    this.paginaAtual = 0;
    this.carregarOrdens();
  }

  primeiraPagina(): void {
    this.paginaAtual = 0;
    this.carregarOrdens();
  }

  paginaAnterior(): void {
    if (this.paginaAtual > 0) {
      this.paginaAtual--;
      this.carregarOrdens();
    }
  }

  proximaPagina(): void {
    if (this.paginaAtual < this.totalPaginas - 1) {
      this.paginaAtual++;
      this.carregarOrdens();
    }
  }

  ultimaPagina(): void {
    this.paginaAtual = this.totalPaginas - 1;
    this.carregarOrdens();
  }

  novoRegistro(): void {
    void this.router.navigate(['/registro-ordens-prod']);
  }

  editarOrdem(ordem: OrdemProducao): void {
    // integrar com service/rota de edição
  }

  excluirOrdem(ordem: OrdemProducao): void {
    if (!confirm(`Deseja excluir a ordem ${ordem.numero}?`)) {
      return;
    }

    this.ordemService.excluir(ordem.id).subscribe({
      next: () => {
        if (this.ordens.length === 1 && this.paginaAtual > 0) {
          this.paginaAtual--;
        }
        this.carregarOrdens();
      },
      error: (erro) => {
        console.error('Erro ao excluir ordem:', erro);
        this.erro = 'Não foi possível excluir a ordem.';
      }
    });
  }
}