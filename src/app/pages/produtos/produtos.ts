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

import { ProdutoService, ProdutoApi, PaginaApi } from '../../services/produto';

export interface Produto {
  id: number;
  codigo: string;
  descricao: string;
  unidadeMedida: string | null;
  montado: boolean;
  ativo: boolean;
  clienteId: number | null;
}

type Coluna = 'id' | 'codigo' | 'descricao' | 'unidadeMedida' | 'montado' | 'ativo';
type Direcao = 'asc' | 'desc';

@Component({
  selector: 'app-produtos',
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
  styleUrl: './produtos.css',
  templateUrl: './produtos.html',
})
export class Produtos implements OnInit {
  private readonly router = inject(Router);
  private readonly produtoService = inject(ProdutoService);
  private readonly cdr = inject(ChangeDetectorRef);

  readonly colunasExibidas: Coluna[] = ['id', 'codigo', 'descricao', 'unidadeMedida', 'montado', 'ativo'];
  readonly opcoesPagina = [5, 10, 25, 50];

  produtos: Produto[] = [];
  tamanhoPagina = 10;
  paginaAtual = 0;
  totalRegistros = 0;
  totalPaginas = 1;

  carregando = false;
  erro = '';

  filtro = '';
  colunaOrdenacao: Coluna = 'codigo';
  direcao: Direcao = 'asc';

  ngOnInit(): void {
    this.carregarProdutos();
  }

  carregarProdutos(): void {
    this.carregando = true;
    this.erro = '';

    this.produtoService.listar(this.paginaAtual, this.tamanhoPagina)
      .subscribe({
        next: (pagina: PaginaApi<ProdutoApi>) => {
          console.log('Resposta completa da API:', pagina);
          console.log('Conteúdo recebido:', pagina.content);

          this.produtos = pagina.content.map(
            (produto: ProdutoApi) => this.converterProduto(produto)
          );

          console.log('Produtos convertidos:', this.produtos);
          console.log('Total de produtos:', this.produtos.length);

          this.totalRegistros = pagina.totalElements;
          this.totalPaginas = Math.max(1, pagina.totalPages);
          this.paginaAtual = pagina.number;
          this.carregando = false;
          this.cdr.markForCheck();
        },
        error: (erro: unknown) => {
          console.error('Erro ao carregar produtos:', erro);
          this.erro = 'Não foi possível carregar os produtos.';
          this.carregando = false;
        }
      });
  }

  private converterProduto(api: ProdutoApi): Produto {
    return {
      id: api.id,
      codigo: api.codigo,
      descricao: api.descricao,
      unidadeMedida: api.unidadeMedida,
      montado: api.montado,
      ativo: api.ativo,
      clienteId: api.clienteId,
    };
  }

  get registros(): Produto[] {
    const termo = this.filtro.trim().toLowerCase();

    const filtrados = termo
      ? this.produtos.filter((produto) =>
          [
            produto.id,
            produto.codigo,
            produto.descricao,
            produto.unidadeMedida,
            produto.montado,
            produto.ativo,
          ].some((valor) => String(valor).toLowerCase().includes(termo)),
        )
      : [...this.produtos];

    const sinal = this.direcao === 'asc' ? 1 : -1;

    return filtrados.sort((a, b) => {
      const valorA = a[this.colunaOrdenacao];
      const valorB = b[this.colunaOrdenacao];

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

  get paginaProdutos(): Produto[] {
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

    return this.direcao === 'asc'
      ? LucideChevronUp
      : LucideChevronDown;
  }

  mudarTamanhoPagina(valor: string): void {
    this.tamanhoPagina = Number(valor);
    this.paginaAtual = 0;
    this.carregarProdutos();
  }

  primeiraPagina(): void {
    this.paginaAtual = 0;
    this.carregarProdutos();
  }

  paginaAnterior(): void {
    if (this.paginaAtual > 0) {
      this.paginaAtual--;
      this.carregarProdutos();
    }
  }

  proximaPagina(): void {
    if (this.paginaAtual < this.totalPaginas - 1) {
      this.paginaAtual++;
      this.carregarProdutos();
    }
  }

  ultimaPagina(): void {
    this.paginaAtual = this.totalPaginas - 1;
    this.carregarProdutos();
  }

  novoRegistro(): void {
    void this.router.navigate(['/registro-produtos']);
  }

  editarProduto(produto: Produto): void {
    // integrar com service/rota de edição
  }

  excluirProduto(produto: Produto): void {
    if (!confirm(`Deseja excluir o produto ${produto.descricao}?`)) {
      return;
    }

    this.produtoService.excluir(produto.id).subscribe({
      next: () => {
        if (this.produtos.length === 1 && this.paginaAtual > 0) {
          this.paginaAtual--;
        }
        this.carregarProdutos();
      },
      error: (erro: unknown) => {
        console.error('Erro ao excluir produto:', erro);
        const status = (erro as any)?.status;
        const mensagem = (erro as any)?.error?.message || (erro as any)?.message || 'Não foi possível excluir o produto.';
        if (status === 0) {
          this.erro = 'Servidor não está respondendo. Verifique se o backend está rodando em http://localhost:8080.';
        } else if (status === 409) {
          this.erro = 'Não é possível excluir: existem registros vinculados a este produto.';
        } else {
          this.erro = mensagem;
        }
      }
    });
  }
}