import { Component, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { LucideSave, LucideSun, LucideMoon, LucideTrash2 } from '@lucide/angular';
import { ImportacaoArquivos } from './importacao-arquivos/importacao-arquivos';

type NotificacaoChave = 'email' | 'push' | 'relatorioSemanal';

interface OpcaoNotificacao {
  chave: NotificacaoChave;
  label: string;
  descricao: string;
}

@Component({
  selector: 'app-configuracoes',
  standalone: true,
  imports: [CommonModule, FormsModule, LucideSave, LucideSun, LucideMoon, LucideTrash2, ImportacaoArquivos],
  styleUrl: './configuracoes.css',
  templateUrl: './configuracoes.html',
})
export class Configuracoes {
  empresa = { nome: 'Minha Operação Ltda.', cnpj: '00.000.000/0001-00' };

  private readonly http = inject(HttpClient);

  readonly notificacoes = signal<Record<NotificacaoChave, boolean>>({
    email: true,
    push: false,
    relatorioSemanal: true,
  });

  readonly opcoesNotificacao: OpcaoNotificacao[] = [
    { chave: 'email', label: 'Notificações por e-mail', descricao: 'Alertas de ordens e paradas da produção' },
    { chave: 'push', label: 'Notificações push', descricao: 'Avisos em tempo real no navegador' },
    { chave: 'relatorioSemanal', label: 'Relatório semanal', descricao: 'Resumo da produção toda segunda-feira' },
  ];

  readonly iconeExcluir = LucideTrash2;
  readonly iconeSun = LucideSun;
  readonly iconeMoon = LucideMoon;

  readonly codigoConfirmacao = signal('');
  readonly limpando = signal(false);
  readonly erroLimpeza = signal<string | null>(null);
  readonly temaEscuro = signal(false);

  ngOnInit(): void {
    this.restaurarTema();
  }

  private restaurarTema(): void {
    try {
      const salvo = localStorage.getItem('tema');
      const escuro = salvo === 'dark';
      this.temaEscuro.set(escuro);
      document.documentElement.classList.toggle('dark', escuro);
    } catch {
      // ignora erro de leitura do localStorage; tema padrão é claro
    }
  }

  toggleTema(): void {
    this.temaEscuro.update(t => !t);
    const escuro = this.temaEscuro();
    document.documentElement.classList.toggle('dark', escuro);
    try {
      localStorage.setItem('tema', escuro ? 'dark' : 'light');
    } catch {
      // ignora erro de gravação do localStorage
    }
  }

  toggleNotificacao(chave: NotificacaoChave): void {
    this.notificacoes.update((n) => ({ ...n, [chave]: !n[chave] }));
  }

  podeLimpar(): boolean {
    return this.codigoConfirmacao() === 'DELETE';
  }

  limparTudo(): void {
    if (!this.podeLimpar()) {
      this.erroLimpeza.set('Digite "DELETE" para confirmar a exclusão de tudo.');
      return;
    }

    this.limpando.set(true);
    this.erroLimpeza.set(null);

    this.http.delete('http://localhost:8080/api/configuracoes/limpeza').subscribe({
      next: () => {
        this.limpando.set(false);
        this.codigoConfirmacao.set('');
        this.erroLimpeza.set(null);
        this.salvar();
      },
      error: err => {
        this.limpando.set(false);
        this.erroLimpeza.set(err?.error?.message || err?.message || 'Não foi possível limpar as informações.');
      }
    });
  }

  salvar(): void {
    // integrar com service de configurações
  }
}
