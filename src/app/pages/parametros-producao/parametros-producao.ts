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

import { ParametroProducaoService, ParametroProducaoApi, PaginaApi } from '../../services/parametro-producao';

export interface ParametroProducao {
  id: number;
  produto: string;
  maquinaCodigo: string;
  moldeCodigo: string;
  cicloSegundos: number;
  status: 'Ativo' | 'Inativo';
}

type Coluna = 'id' | 'produto' | 'maquinaCodigo' | 'moldeCodigo' | 'cicloSegundos' | 'status';
type Direcao = 'asc' | 'desc';

@Component({
  selector: 'app-parametros-producao',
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
  styleUrl: './parametros-producao.css',
  templateUrl: './parametros-producao.html',
})
export class ParametrosProducao implements OnInit {
  private readonly router = inject(Router);
  private readonly parametroService = inject(ParametroProducaoService);
  private readonly cdr = inject(ChangeDetectorRef);

  readonly colunasExibidas: Coluna[] = ['id', 'produto', 'maquinaCodigo', 'moldeCodigo', 'cicloSegundos', 'status'];
  readonly opcoesPagina = [5, 10, 25, 50];

  parametros: ParametroProducao[] = [];
  tamanhoPagina = 10;
  paginaAtual = 0;
  totalRegistros = 0;
  totalPaginas = 1;

  carregando = false;
  erro = '';

  filtro = '';
  colunaOrdenacao: Coluna = 'produto';
  direcao: Direcao = 'asc';

  ngOnInit(): void {
    this.carregarParametros();
  }

  carregarParametros(): void {
    this.carregando = true;
    this.erro = '';

    this.parametroService.listar(this.paginaAtual, this.tamanhoPagina)
      .subscribe({
        next: (pagina: PaginaApi<ParametroProducaoApi>) => {
          console.log('Resposta completa da API:', pagina);
          console.log('Conteúdo recebido:', pagina.content);

          this.parametros = pagina.content.map(
            (parametro: ParametroProducaoApi) => this.converterParametro(parametro)
          );

          console.log('Parâmetros convertidos:', this.parametros);
          console.log('Total de parâmetros:', this.parametros.length);

          this.totalRegistros = pagina.totalElements;
          this.totalPaginas = Math.max(1, pagina.totalPages);
          this.paginaAtual = pagina.number;
          this.carregando = false;
          this.cdr.markForCheck();
        },
        error: (erro) => {
          console.error('Erro ao carregar parâmetros de produção:', erro);
          this.erro = 'Não foi possível carregar os parâmetros de produção.';
          this.carregando = false;
        }
      });
  }

  private converterParametro(api: ParametroProducaoApi): ParametroProducao {
    return {
      id: api.id,
      produto: api.produtoDescricao || api.produtoCodigo || 'N/A',
      maquinaCodigo: api.maquinaCodigo || 'N/A',
      moldeCodigo: api.moldeCodigo || 'N/A',
      cicloSegundos: api.cicloSegundos,
      status: api.ativo ? 'Ativo' : 'Inativo',
    };
  }

  get registros(): ParametroProducao[] {
    const termo = this.filtro.trim().toLowerCase();

    const filtrados = termo
      ? this.parametros.filter((parametro) =>
          [
            parametro.id,
            parametro.produto,
            parametro.maquinaCodigo,
            parametro.moldeCodigo,
            parametro.cicloSegundos,
            parametro.status,
          ].some((valor) => String(valor).toLowerCase().includes(termo)),
        )
      : [...this.parametros];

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

  get paginaParametros(): ParametroProducao[] {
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
    this.carregarParametros();
  }

  primeiraPagina(): void {
    this.paginaAtual = 0;
    this.carregarParametros();
  }

  paginaAnterior(): void {
    if (this.paginaAtual > 0) {
      this.paginaAtual--;
      this.carregarParametros();
    }
  }

  proximaPagina(): void {
    if (this.paginaAtual < this.totalPaginas - 1) {
      this.paginaAtual++;
      this.carregarParametros();
    }
  }

  ultimaPagina(): void {
    this.paginaAtual = this.totalPaginas - 1;
    this.carregarParametros();
  }

  novoRegistro(): void {
    void this.router.navigate(['/registro-parametros-prod']);
  }

  editarParametro(parametro: ParametroProducao): void {
    // integrar com service/rota de edição
  }

  excluirParametro(parametro: ParametroProducao): void {
    if (!confirm(`Deseja excluir o parâmetro ${parametro.produto}?`)) {
      return;
    }

    this.parametroService.excluir(parametro.id).subscribe({
      next: () => {
        if (this.parametros.length === 1 && this.paginaAtual > 0) {
          this.paginaAtual--;
        }
        this.carregarParametros();
      },
      error: (erro) => {
        console.error('Erro ao excluir parâmetro:', erro);
        this.erro = 'Não foi possível excluir o parâmetro.';
      }
    });
  }
}