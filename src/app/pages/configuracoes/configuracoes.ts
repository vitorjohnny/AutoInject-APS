import { Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { LucideSave, LucideSun } from '@lucide/angular';

type NotificacaoChave = 'email' | 'push' | 'relatorioSemanal';

interface OpcaoNotificacao {
  chave: NotificacaoChave;
  label: string;
  descricao: string;
}

@Component({
  selector: 'app-configuracoes',
  imports: [FormsModule, LucideSave, LucideSun],
  styleUrl: './configuracoes.css',
  templateUrl: './configuracoes.html',
})
export class Configuracoes {
  empresa = { nome: 'Minha Operação Ltda.', cnpj: '00.000.000/0001-00' };

  readonly notificacoes = signal<Record<NotificacaoChave, boolean>>({
    email: true,
    push: false,
    relatorioSemanal: true,
  });

  readonly opcoesNotificacao: OpcaoNotificacao[] = [
    {
      chave: 'email',
      label: 'Notificações por e-mail',
      descricao: 'Alertas de ordens e paradas da produção',
    },
    {
      chave: 'push',
      label: 'Notificações push',
      descricao: 'Avisos em tempo real no navegador',
    },
    {
      chave: 'relatorioSemanal',
      label: 'Relatório semanal',
      descricao: 'Resumo da produção toda segunda-feira',
    },
  ];

  toggleNotificacao(chave: NotificacaoChave): void {
    this.notificacoes.update((n) => ({ ...n, [chave]: !n[chave] }));
  }

  salvar(): void {
    // integrar com service de configurações
  }
}
