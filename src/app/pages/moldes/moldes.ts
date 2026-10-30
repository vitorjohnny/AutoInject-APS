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

import { MoldeService, MoldeApi, PaginaApi } from '../../services/molde';

export interface Molde {
  id: number;
  codigo: string;
  descricao: string;
  cavidadesPadrao: number;
  situacao: string;
  ativo: boolean;
}

type Coluna = 'id' | 'codigo' | 'descricao' | 'cavidadesPadrao' | 'situacao' | 'ativo';
type Direcao = 'asc' | 'desc';

@Component({
  selector: 'app-moldes',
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
  styleUrl: './moldes.css',
  templateUrl: './moldes.html',
})
export class Moldes implements OnInit {
  private readonly router = inject(Router);
  private readonly moldeService = inject(MoldeService);
  private readonly cdr = inject(ChangeDetectorRef);

  readonly colunasExibidas: Coluna[] = ['id', 'codigo', 'descricao', 'cavidadesPadrao', 'situacao', 'ativo'];
  readonly opcoesPagina = [5, 10, 25, 50];

  moldes: Molde[] = [];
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
    this.carregarMoldes();
  }

  carregarMoldes(): void {
    this.carregando = true;
    this.erro = '';

    this.moldeService.listar(this.paginaAtual, this.tamanhoPagina)
      .subscribe({
        next: (pagina: PaginaApi<MoldeApi>) => {
          console.log('Resposta completa da API:', pagina);
          console.log('Conteúdo recebido:', pagina.content);

          this.moldes = pagina.content.map(
            (molde: MoldeApi) => this.converterMolde(molde)
          );

          console.log('Moldes convertidos:', this.moldes);
          console.log('Total de moldes:', this.moldes.length);

          this.totalRegistros = pagina.totalElements;
          this.totalPaginas = Math.max(1, pagina.totalPages);
          this.paginaAtual = pagina.number;
          this.carregando = false;
          this.cdr.markForCheck();
        },
        error: (erro) => {
          console.error('Erro ao carregar moldes:', erro);
          this.erro = 'Não foi possível carregar os moldes.';
          this.carregando = false;
        }
      });
  }

  private converterMolde(api: MoldeApi): Molde {
    return {
      id: api.id,
      codigo: api.codigo,
      descricao: api.descricao,
      cavidadesPadrao: api.cavidadesPadrao,
      situacao: api.situacao,
      ativo: api.ativo,
    };
  }

  get registros(): Molde[] {
    const termo = this.filtro.trim().toLowerCase();

    const filtrados = termo
      ? this.moldes.filter((molde) =>
          [molde.id, molde.codigo, molde.descricao, molde.cavidadesPadrao, molde.situacao, molde.ativo].some((valor) =>
            String(valor).toLowerCase().includes(termo),
          ),
        )
      : [...this.moldes];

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

  get paginaMoldes(): Molde[] {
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
    this.carregarMoldes();
  }

  primeiraPagina(): void {
    this.paginaAtual = 0;
    this.carregarMoldes();
  }

  paginaAnterior(): void {
    if (this.paginaAtual > 0) {
      this.paginaAtual--;
      this.carregarMoldes();
    }
  }

  proximaPagina(): void {
    if (this.paginaAtual < this.totalPaginas - 1) {
      this.paginaAtual++;
      this.carregarMoldes();
    }
  }

  ultimaPagina(): void {
    this.paginaAtual = this.totalPaginas - 1;
    this.carregarMoldes();
  }

  novoRegistro(): void {
    void this.router.navigate(['/registro-moldes']);
  }

  editarMolde(molde: Molde): void {
    // integrar com service/rota de edição
  }

  excluirMolde(molde: Molde): void {
    if (!confirm(`Deseja excluir o molde ${molde.descricao}?`)) {
      return;
    }

    this.moldeService.excluir(molde.id).subscribe({
      next: () => {
        if (this.moldes.length === 1 && this.paginaAtual > 0) {
          this.paginaAtual--;
        }
        this.carregarMoldes();
      },
      error: (erro: unknown) => {
        console.error('Erro ao excluir molde:', erro);
        this.erro = 'Não foi possível excluir o molde.';
      }
    });
  }
}