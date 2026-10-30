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

import { MaquinaService, MaquinaApi, PaginaApi } from '../../services/maquina';

export interface Maquina {
  id: number;
  codigo: string;
  nome: string;
  setor: string;
  tonelagem: number;
  capacidade: number;
  situacao: string;
  maquinaFixa: boolean;
  ativo: boolean;
}

type Coluna = 'id' | 'codigo' | 'nome' | 'setor' | 'tonelagem' | 'capacidade' | 'situacao' | 'maquinaFixa' | 'ativo';
type Direcao = 'asc' | 'desc';

@Component({
  selector: 'app-maquinas',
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
  styleUrl: './maquinas.css',
  templateUrl: './maquinas.html',
})
export class Maquinas implements OnInit {
  private readonly router = inject(Router);
  private readonly maquinaService = inject(MaquinaService);
  private readonly cdr = inject(ChangeDetectorRef);

  readonly colunasExibidas: Coluna[] = ['id', 'codigo', 'nome', 'setor', 'tonelagem', 'capacidade', 'situacao', 'maquinaFixa', 'ativo'];
  readonly opcoesPagina = [5, 10, 25, 50];

  maquinas: Maquina[] = [];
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
    this.carregarMaquinas();
  }

  carregarMaquinas(): void {
    this.carregando = true;
    this.erro = '';

    this.maquinaService.listar(this.paginaAtual, this.tamanhoPagina)
      .subscribe({
        next: (pagina: PaginaApi<MaquinaApi>) => {
          console.log('Resposta completa da API:', pagina);
          console.log('Conteúdo recebido:', pagina.content);

          this.maquinas = pagina.content.map(
            (maquina: MaquinaApi) => this.converterMaquina(maquina)
          );

          console.log('Máquinas convertidas:', this.maquinas);
          console.log('Total de máquinas:', this.maquinas.length);

          this.totalRegistros = pagina.totalElements;
          this.totalPaginas = Math.max(1, pagina.totalPages);
          this.paginaAtual = pagina.number;
          this.carregando = false;
          this.cdr.markForCheck();
        },
        error: (erro) => {
          console.error('Erro ao carregar máquinas:', erro);
          this.erro = 'Não foi possível carregar as máquinas.';
          this.carregando = false;
        }
      });
  }

  private converterMaquina(api: MaquinaApi): Maquina {
    return {
      id: api.id,
      codigo: api.codigo,
      nome: api.nome,
      setor: api.setor,
      tonelagem: api.tonelagem,
      capacidade: api.capacidade,
      situacao: api.situacao,
      maquinaFixa: api.maquinaFixa,
      ativo: api.ativo,
    };
  }

  get registros(): Maquina[] {
    const termo = this.filtro.trim().toLowerCase();

    const filtrados = termo
      ? this.maquinas.filter((maquina) =>
          [maquina.id, maquina.codigo, maquina.nome, maquina.setor, maquina.tonelagem, maquina.capacidade, maquina.situacao, maquina.maquinaFixa, maquina.ativo].some(
            (valor) => String(valor).toLowerCase().includes(termo),
          ),
        )
      : [...this.maquinas];

    const coluna = this.colunaOrdenacao;
    const sinal = this.direcao === 'asc' ? 1 : -1;

    return filtrados.sort((a, b) => {
      const valorA = a[this.colunaOrdenacao];
      const valorB = b[this.colunaOrdenacao];

      if (typeof valorA === 'number' && typeof valorB === 'number') {
        return (valorA - valorB) * sinal;
      }

      return String(valorA).localeCompare(String(valorB), 'pt-BR') * sinal;
    });
  }

  get paginaMaquinas(): Maquina[] {
    // A paginação é feita pelo backend.
    // O filtro e a ordenação acima atuam na página carregada.
    return this.registros;
  }

  get inicioRegistro(): number {
    return this.totalRegistros === 0 ? 0 : this.paginaAtual * this.tamanhoPagina + 1;
  }

  get fimRegistro(): number {
    return Math.min((this.paginaAtual + 1) * this.tamanhoPagina, this.totalRegistros);
  }

  aplicarFiltro(valor: string): void {
    this.filtro = valor;
    this.paginaAtual = 0;
  }

  ordenarPor(coluna: Coluna): void {
    if (this.colunaOrdenacao === coluna) {
      this.direcao = this.direcao === 'asc' ? 'desc' : 'asc';
    } else {
      this.colunaOrdenacao = coluna;
      this.direcao = 'asc';
    }
    this.paginaAtual = 0;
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
    this.carregarMaquinas();
  }

  primeiraPagina(): void {
    this.paginaAtual = 0;
    this.carregarMaquinas();
  }

  paginaAnterior(): void {
    if (this.paginaAtual > 0) {
      this.paginaAtual--;
      this.carregarMaquinas();
    }
  }

  proximaPagina(): void {
    if (this.paginaAtual < this.totalPaginas - 1) {
      this.paginaAtual++;
      this.carregarMaquinas();
    }
  }

  ultimaPagina(): void {
    this.paginaAtual = this.totalPaginas - 1;
    this.carregarMaquinas();
  }

  novoRegistro(): void {
    void this.router.navigate(['/registro-maquinas']);
  }

  editarMaquina(maquina: Maquina): void {
    // integrar com service/rota de edição
  }

  excluirMaquina(maquina: Maquina): void {
    if (!confirm(`Deseja excluir a máquina ${maquina.nome}?`)) {
      return;
    }

    this.maquinaService.excluir(maquina.id).subscribe({
      next: () => {
        if (this.maquinas.length === 1 && this.paginaAtual > 0) {
          this.paginaAtual--;
        }
        this.carregarMaquinas();
      },
      error: (erro) => {
        console.error('Erro ao excluir máquina:', erro);
        this.erro = 'Não foi possível excluir a máquina.';
      }
    });
  }
}