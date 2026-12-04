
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

import {
  ClienteService,
  ClienteApi
} from '../../services/cliente';

export interface Cliente {
  id: number;
  codigo: string;
  nome: string;
  localidade: string;
  status: 'Ativo' | 'Inativo';
}

type Coluna = 'id' | 'codigo' | 'nome' | 'localidade' | 'status';
type Direcao = 'asc' | 'desc';

@Component({
  selector: 'app-clientes',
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
  styleUrl: './clientes.css',
  templateUrl: './clientes.html',
})
export class Clientes implements OnInit {
  private readonly router = inject(Router);
  private readonly clienteService = inject(ClienteService);
  private readonly cdr = inject(ChangeDetectorRef);

  readonly colunasExibidas: Coluna[] = [
    'id', 'codigo', 'nome', 'localidade', 'status'
  ];

  readonly opcoesPagina = [5, 10, 25, 50];

  clientes: Cliente[] = [];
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
    this.carregarClientes();
  }


  carregarClientes(): void {
    this.carregando = true;
    this.erro = '';

    this.clienteService.listar(this.paginaAtual, this.tamanhoPagina)
      .subscribe({
        next: (pagina) => {
          console.log('Resposta completa da API:', pagina);
          console.log('Conteúdo recebido:', pagina.content);

          this.clientes = pagina.content.map(
            (cliente) => this.converterCliente(cliente)
          );

          console.log('Clientes convertidos:', this.clientes);
          console.log('Total de clientes:', this.clientes.length);

          this.totalRegistros = pagina.totalElements;
          this.totalPaginas = Math.max(1, pagina.totalPages);
          this.paginaAtual = pagina.number;
          this.carregando = false;
          this.cdr.markForCheck();
        },
        error: (erro) => {
          console.error('Erro ao carregar clientes:', erro);
          this.erro = 'Não foi possível carregar os clientes.';
          this.carregando = false;
        }
      });
  }


  private converterCliente(api: ClienteApi): Cliente {
    return {
      id: api.id,
      codigo: api.codigo,
      nome: api.nomeFantasia || api.razaoSocial,
      localidade: [api.cidade, api.estado]
        .filter(Boolean)
        .join('/'),
      status: api.ativo ? 'Ativo' : 'Inativo'
    };
  }

  get registros(): Cliente[] {
    const termo = this.filtro.trim().toLowerCase();

    const filtrados = termo
      ? this.clientes.filter(cliente =>
        [
          cliente.id,
          cliente.codigo,
          cliente.nome,
          cliente.localidade,
          cliente.status
        ].some(valor =>
          String(valor).toLowerCase().includes(termo)
        )
      )
      : [...this.clientes];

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

  get paginaClientes(): Cliente[] {
    // A paginação agora é feita pelo backend.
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
    // O filtro atual atua apenas nos registros da página carregada.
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
    this.carregarClientes();
  }

  primeiraPagina(): void {
    this.paginaAtual = 0;
    this.carregarClientes();
  }

  paginaAnterior(): void {
    if (this.paginaAtual > 0) {
      this.paginaAtual--;
      this.carregarClientes();
    }
  }

  proximaPagina(): void {
    if (this.paginaAtual < this.totalPaginas - 1) {
      this.paginaAtual++;
      this.carregarClientes();
    }
  }

  ultimaPagina(): void {
    this.paginaAtual = this.totalPaginas - 1;
    this.carregarClientes();
  }

  novoRegistro(): void {
    void this.router.navigate(['/registro-clientes']);
  }

  editarCliente(cliente: Cliente): void {
    void this.router.navigate(
      ['/registro-clientes', cliente.id]
    );
  }

  excluirCliente(cliente: Cliente): void {
    if (!confirm(`Deseja excluir o cliente ${cliente.nome}?`)) {
      return;
    }

    this.clienteService.excluir(cliente.id).subscribe({
      next: () => {
        if (this.clientes.length === 1 && this.paginaAtual > 0) {
          this.paginaAtual--;
        }
        this.carregarClientes();
      },
      error: erro => {
        console.error('Erro ao excluir cliente:', erro);
        const mensagem = erro?.error?.message || erro?.message || 'Não foi possível excluir o cliente.';
        if (erro?.status === 0) {
          this.erro = 'Servidor não está respondendo. Verifique se o backend está rodando em http://localhost:8080.';
        } else if (erro?.status === 409) {
          this.erro = 'Não é possível excluir: existem registros vinculados a este cliente.';
        } else {
          this.erro = mensagem;
        }
      }
    });
  }
}