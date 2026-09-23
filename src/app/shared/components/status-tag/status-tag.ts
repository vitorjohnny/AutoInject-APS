import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { TagModule } from 'primeng/tag';

export type TagSeverity = 'success' | 'warn' | 'danger' | 'info' | 'secondary' | 'contrast';

const SEVERITY_MAP: Record<string, TagSeverity> = {
  ativo: 'success',
  inativo: 'secondary',
  disponivel: 'success',
  manutencao: 'warn',
  parada: 'danger',
  pendente: 'warn',
  em_producao: 'info',
  em_andamento: 'info',
  concluida: 'success',
  concluido: 'success',
  cancelada: 'secondary',
  aguardando: 'warn',
  atrasado: 'danger',
};

const LABEL_MAP: Record<string, string> = {
  ativo: 'Ativo',
  inativo: 'Inativo',
  disponivel: 'Disponível',
  manutencao: 'Manutenção',
  parada: 'Parada',
  pendente: 'Pendente',
  em_producao: 'Em produção',
  em_andamento: 'Em andamento',
  concluida: 'Concluída',
  concluido: 'Concluído',
  cancelada: 'Cancelada',
  aguardando: 'Aguardando',
  atrasado: 'Atrasado',
};

export const STATUS_LABELS: Record<string, string> = LABEL_MAP;

export type StatusTone = 'default' | 'info' | 'warn' | 'danger' | 'success';

export const TONE_MAP: Record<string, StatusTone> = {
  ativo: 'success',
  inativo: 'default',
  disponivel: 'success',
  manutencao: 'warn',
  parada: 'danger',
  pendente: 'warn',
  em_producao: 'info',
  em_andamento: 'info',
  concluida: 'success',
  concluido: 'success',
  cancelada: 'default',
  aguardando: 'warn',
  atrasado: 'danger',
};

export function statusTone(value: string): StatusTone {
  return TONE_MAP[value] ?? 'default';
}

export function statusOptions(values: readonly string[]): { label: string; value: string }[] {
  return values.map((value) => ({ label: LABEL_MAP[value] ?? value, value }));
}

@Component({
  selector: 'app-status-tag',
  imports: [TagModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<p-tag [value]="label" [severity]="severity" />`,
})
export class StatusTag {
  @Input({ required: true }) status!: string;

  get severity(): TagSeverity {
    return SEVERITY_MAP[this.status] ?? 'secondary';
  }

  get label(): string {
    return LABEL_MAP[this.status] ?? this.status;
  }
}
