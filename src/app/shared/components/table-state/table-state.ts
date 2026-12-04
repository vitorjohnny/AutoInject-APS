import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output } from '@angular/core';
import { ButtonModule } from 'primeng/button';
import { ProgressBarModule } from 'primeng/progressbar';
import { SkeletonModule } from 'primeng/skeleton';

export type TableState = 'loading' | 'empty' | 'error' | 'ready';

@Component({
  selector: 'app-table-state',
  imports: [ButtonModule, ProgressBarModule, SkeletonModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @switch (state) {
      @case ('loading') {
        <div class="table-state" aria-busy="true" role="status">
          <span class="sr-only">Carregando dados…</span>
          <p-progressbar mode="indeterminate" [ariaLabel]="'Carregando'" />
          @for (row of skeletonRows; track row) {
            <p-skeleton styleClass="mb-2" />
          }
        </div>
      }
      @case ('empty') {
        <div class="table-state table-state--center">
          <span class="table-state__icon-wrap" aria-hidden="true">
            <i class="pi pi-inbox table-state__icon"></i>
          </span>
          <p class="table-state__message">{{ emptyMessage }}</p>
          @if (emptyActionLabel) {
            <p-button [label]="emptyActionLabel" icon="pi pi-plus" (onClick)="emptyAction.emit()" />
          }
        </div>
      }
      @case ('error') {
        <div class="table-state table-state--center" role="alert">
          <span class="table-state__icon-wrap table-state__icon-wrap--error" aria-hidden="true">
            <i class="pi pi-exclamation-circle table-state__icon table-state__icon--error"></i>
          </span>
          <p class="table-state__message">{{ errorMessage }}</p>
          <p-button label="Tentar novamente" icon="pi pi-refresh" severity="secondary" (onClick)="retry.emit()" />
        </div>
      }
    }
  `,
  styles: `
    :host {
      display: block;
    }

    .table-state {
      padding: 12px 0;
    }

    .table-state--center {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 14px;
      padding: 44px 16px;
      text-align: center;
      animation: fade-in 0.3s ease both;
    }

    @keyframes fade-in {
      from { opacity: 0; transform: translateY(6px); }
      to { opacity: 1; transform: translateY(0); }
    }

    .table-state__icon-wrap {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 64px;
      height: 64px;
      border-radius: 18px;
      background: var(--makko-accent-dim);
      border: 1px solid rgba(0, 212, 255, 0.28);
      box-shadow: 0 0 24px rgba(0, 212, 255, 0.1);
    }

    .table-state__icon-wrap--error {
      background: var(--makko-danger-dim);
      border-color: rgba(248, 113, 113, 0.35);
      box-shadow: 0 0 24px rgba(248, 113, 113, 0.12);
    }

    .table-state__icon {
      font-size: 26px;
      color: var(--makko-accent);
    }

    .table-state__icon--error {
      color: var(--makko-danger);
    }

    .table-state__message {
      margin: 0;
      color: var(--makko-text-secondary);
      font-size: 14.5px;
    }
  `,
})
export class TableStateComponent {
  @Input({ required: true }) state!: TableState;
  @Input() emptyMessage = 'Nenhum registro encontrado';
  @Input() emptyActionLabel?: string;
  @Input() errorMessage = 'Erro ao carregar os dados';
  @Input() rows = 5;
  @Output() readonly emptyAction = new EventEmitter<void>();
  @Output() readonly retry = new EventEmitter<void>();

  get skeletonRows(): number[] {
    return Array.from({ length: this.rows }, (_, i) => i);
  }
}
