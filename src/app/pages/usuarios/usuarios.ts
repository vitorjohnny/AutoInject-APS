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

import {
  UsuarioService,
  UsuarioApi,
  PaginaApi
} from '../../services/usuario';

export interface Usuario {
  id: number;
  nome: string;
  email: string;
  perfil: string;
  status: 'Ativo' | 'Inativo';
}

type Coluna = 'id' | 'nome' | 'email' | 'perfil' | 'status';
type Direcao = 'asc' | 'desc';

@Component({
  selector: 'app-usuarios',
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
  styleUrl: './usuarios.css',
  templateUrl: './usuarios.html',
})
export class Usuarios implements OnInit {
  private readonly router = inject(Router);
  private readonly usuarioService = inject(UsuarioService);
  private readonly cdr = inject(ChangeDetectorRef);

  readonly colunasExibidas: Coluna[] = ['id', 'nome', 'email', 'perfil', 'status'];
  readonly opcoesPagina = [5, 10, 25, 50];

  usuarios: Usuario[] = [];
  tamanhoPagina = 10;
  paginaAtual = 0;
  totalRegistros = 0;
  totalPaginas = 1;

  carregando = false;
  erro = '';

  filtro = '';
  colunaOrdenacao: Coluna = 'nome';
  direcao: Direcao = 'asc';

  ngOnInit(): void {
    this.carregarUsuarios();
  }

  carregarUsuarios(): void {
    this.carregando = true;
    this.erro = '';

    this.usuarioService.listar(this.paginaAtual, this.tamanhoPagina)
      .subscribe({
        next: (pagina: PaginaApi<UsuarioApi>) => {
          console.log('Resposta completa da API:', pagina);
          console.log('Conteúdo recebido:', pagina.content);

          this.usuarios = pagina.content.map(
            (usuario: UsuarioApi) => this.converterUsuario(usuario)
          );

          console.log('Usuários convertidos:', this.usuarios);
          console.log('Total de usuários:', this.usuarios.length);

          this.totalRegistros = pagina.totalElements;
          this.totalPaginas = Math.max(1, pagina.totalPages);
          this.paginaAtual = pagina.number;
          this.carregando = false;
          this.cdr.markForCheck();
        },
        error: (erro: unknown) => {
          console.error('Erro ao carregar usuários:', erro);
          this.erro = 'Não foi possível carregar os usuários.';
          this.carregando = false;
        }
      });
  }

  private converterUsuario(api: UsuarioApi): Usuario {
    return {
      id: api.id,
      nome: api.nome,
      email: api.email,
      perfil: api.perfil,
      status: api.ativo ? 'Ativo' : 'Inativo'
    };
  }

  get registros(): Usuario[] {
    const termo = this.filtro.trim().toLowerCase();

    const filtrados = termo
      ? this.usuarios.filter(usuario =>
          [
            usuario.id,
            usuario.nome,
            usuario.email,
            usuario.perfil,
            usuario.status
          ].some(valor =>
            String(valor).toLowerCase().includes(termo)
          )
        )
      : [...this.usuarios];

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

  get paginaUsuarios(): Usuario[] {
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
    this.carregarUsuarios();
  }

  primeiraPagina(): void {
    this.paginaAtual = 0;
    this.carregarUsuarios();
  }

  paginaAnterior(): void {
    if (this.paginaAtual > 0) {
      this.paginaAtual--;
      this.carregarUsuarios();
    }
  }

  proximaPagina(): void {
    if (this.paginaAtual < this.totalPaginas - 1) {
      this.paginaAtual++;
      this.carregarUsuarios();
    }
  }

  ultimaPagina(): void {
    this.paginaAtual = this.totalPaginas - 1;
    this.carregarUsuarios();
  }

  novoRegistro(): void {
    void this.router.navigate(['/registro-usuarios']);
  }

  editarUsuario(usuario: Usuario): void {
    // integrar com service/rota de edição
  }

  excluirUsuario(usuario: Usuario): void {
    if (!confirm(`Deseja excluir o usuário ${usuario.nome}?`)) {
      return;
    }

    this.usuarioService.excluir(usuario.id).subscribe({
      next: () => {
        if (this.usuarios.length === 1 && this.paginaAtual > 0) {
          this.paginaAtual--;
        }
        this.carregarUsuarios();
      },
      error: (erro: unknown) => {
        console.error('Erro ao excluir usuário:', erro);
        this.erro = 'Não foi possível excluir o usuário.';
      }
    });
  }
}