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
  LucidePencil,
  LucidePlus,
  LucideSearch,
  LucideSun,
  LucideTrash2,
} from '@lucide/angular';

import { ApontamentoProducaoService, ApontamentoProducaoApi, PaginaApi } from '../../services/apontamento-producao';

export interface Apontamento {
  id: number;
  ordem: string;
  operador: string;
  maquina: string;
  quantidade: number;
  turno: string;
  dataHora: string;
  status: 'Ativo' | 'Inativo';
}

type Coluna = 'id' | 'ordem' | 'operador' | 'maquina' | 'quantidade' | 'turno' | 'dataHora' | 'status';
type Direcao = 'asc' | 'desc';

@Component({
  selector: 'app-apontamento-producao',
  imports: [
    LucideDynamicIcon,
    LucideChevronLeft,
    LucideChevronRight,
    LucideChevronsLeft,
    LucideChevronsRight,
    LucidePencil,
    LucidePlus,
    LucideSearch,
    LucideSun,
    LucideTrash2,
  ],
  styleUrl: './apontamento-producao.css',
  templateUrl: './apontamento-producao.html',
})
export class ApontamentoProducao implements OnInit {
  private readonly router = inject(Router);
  private readonly apontamentoService = inject(ApontamentoProducaoService);
  private readonly cdr = inject(ChangeDetectorRef);

  readonly colunasExibidas: Coluna[] = ['id', 'ordem', 'operador', 'maquina', 'quantidade', 'turno', 'dataHora', 'status'];
  readonly opcoesPagina = [5, 10, 25, 50];

  apontamentos: Apontamento[] = [];
  tamanhoPagina = 10;
  paginaAtual = 0;
  totalRegistros = 0;
  totalPaginas = 1;

  carregando = false;
  erro = '';

  filtro = '';
  colunaOrdenacao: Coluna = 'id';
  direcao: Direcao = 'asc';

  ngOnInit(): void {
    this.carregarApontamentos();
  }

  carregarApontamentos(): void {
    this.carregando = true;
    this.erro = '';

    this.apontamentoService.listar(this.paginaAtual, this.tamanhoPagina)
      .subscribe({
        next: (pagina: PaginaApi<ApontamentoProducaoApi>) => {
          console.log('Resposta completa da API:', pagina);
          console.log('Conteúdo recebido:', pagina.content);

          this.apontamentos = pagina.content.map(
            (apontamento: ApontamentoProducaoApi) => this.converterApontamento(apontamento)
          );

          console.log('Apontamentos convertidos:', this.apontamentos);
          console.log('Total de apontamentos:', this.apontamentos.length);

          this.totalRegistros = pagina.totalElements;
          this.totalPaginas = Math.max(1, pagina.totalPages);
          this.paginaAtual = pagina.number;
          this.carregando = false;
          this.cdr.markForCheck();
        },
        error: (erro) => {
          console.error('Erro ao carregar apontamentos:', erro);
          this.erro = 'Não foi possível carregar os apontamentos.';
          this.carregando = false;
        }
      });
  }

  private converterApontamento(api: ApontamentoProducaoApi): Apontamento {
    return {
      id: api.id,
      ordem: api.ordem,
      operador: api.operador,
      maquina: api.maquina,
      quantidade: api.quantidade,
      turno: api.turno,
      dataHora: api.dataHora,
      status: api.ativo ? 'Ativo' : 'Inativo',
    };
  }

  get registros(): Apontamento[] {
    const termo = this.filtro.trim().toLowerCase();

    const filtrados = termo
      ? this.apontamentos.filter((apontamento) =>
          [
            apontamento.id,
            apontamento.ordem,
            apontamento.operador,
            apontamento.maquina,
            apontamento.quantidade,
            apontamento.turno,
            apontamento.dataHora,
            apontamento.status,
          ].some((valor) => String(valor).toLowerCase().includes(termo)),
        )
      : [...this.apontamentos];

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

  get paginaApontamentos(): Apontamento[] {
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
    this.carregarApontamentos();
  }

  primeiraPagina(): void {
    this.paginaAtual = 0;
    this.carregarApontamentos();
  }

  paginaAnterior(): void {
    if (this.paginaAtual > 0) {
      this.paginaAtual--;
      this.carregarApontamentos();
    }
  }

  proximaPagina(): void {
    if (this.paginaAtual < this.totalPaginas - 1) {
      this.paginaAtual++;
      this.carregarApontamentos();
    }
  }

  ultimaPagina(): void {
    this.paginaAtual = this.totalPaginas - 1;
    this.carregarApontamentos();
  }

  novoRegistro(): void {
    void this.router.navigate(['/registro-apontamentos-prod']);
  }

  editarApontamento(apontamento: Apontamento): void {
    // integrar com service/rota de edição
  }

  excluirApontamento(apontamento: Apontamento): void {
    if (!confirm(`Deseja excluir o apontamento ${apontamento.ordem}?`)) {
      return;
    }

    this.apontamentoService.excluir(apontamento.id).subscribe({
      next: () => {
        if (this.apontamentos.length === 1 && this.paginaAtual > 0) {
          this.paginaAtual--;
        }
        this.carregarApontamentos();
      },
      error: (erro) => {
        console.error('Erro ao excluir apontamento:', erro);
        this.erro = 'Não foi possível excluir o apontamento.';
      }
    });
  }
}