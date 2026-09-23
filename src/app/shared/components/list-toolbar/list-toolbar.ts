import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { SelectModule } from 'primeng/select';

export interface StatusOption {
  label: string;
  value: string;
}

@Component({
  selector: 'app-list-toolbar',
  imports: [FormsModule, InputTextModule, SelectModule, ButtonModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="list-toolbar" role="search" [attr.aria-label]="'Filtros da lista'">
      <div class="list-toolbar__search">
        <i class="pi pi-search list-toolbar__search-icon" aria-hidden="true"></i>
        <input
          pInputText
          type="search"
          class="list-toolbar__input"
          [placeholder]="placeholder"
          [ngModel]="search"
          (ngModelChange)="searchChange.emit($event)"
          [attr.aria-label]="placeholder"
        />
      </div>

      @if (statusOptions.length) {
        <p-select
          class="list-toolbar__status"
          [options]="statusOptions"
          optionLabel="label"
          optionValue="value"
          [ngModel]="status ?? undefined"
          (ngModelChange)="statusChange.emit($event ?? null)"
          placeholder="Status"
          [showClear]="true"
          ariaLabel="Filtrar por status"
        />
      }

      @if (search || status) {
        <p-button
          class="list-toolbar__clear"
          label="Limpar"
          icon="pi pi-filter-slash"
          severity="secondary"
          [text]="true"
          (onClick)="clear.emit()"
        />
      }
    </div>
  `,
  styles: `
    .list-toolbar {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 10px;
      margin-bottom: 14px;
      padding-bottom: 14px;
      border-bottom: 1px solid var(--makko-border);
    }

    .list-toolbar__search {
      position: relative;
      flex: 1 1 240px;
      min-width: 180px;
    }

    .list-toolbar__search-icon {
      position: absolute;
      left: 12px;
      top: 50%;
      transform: translateY(-50%);
      color: var(--makko-accent);
      pointer-events: none;
      font-size: 13px;
      opacity: 0.85;
    }

    .list-toolbar__input {
      width: 100%;
      padding-left: 34px;
      border-radius: 8px;
      background: rgba(0, 0, 0, 0.28);
      border: 1px solid var(--makko-border);
      transition: border-color var(--makko-transition), box-shadow var(--makko-transition);
    }

    .list-toolbar__input:hover {
      border-color: var(--makko-border-strong);
    }

    .list-toolbar__input:focus {
      border-color: var(--makko-accent);
      box-shadow: 0 0 0 3px var(--makko-accent-dim);
    }

    .list-toolbar__status {
      min-width: 160px;
    }

    .list-toolbar__clear ::ng-deep .p-button {
      color: var(--makko-accent);
    }
  `,
})
export class ListToolbarComponent {
  @Input() placeholder = 'Buscar...';
  @Input() statusOptions: StatusOption[] = [];
  @Input() search = '';
  @Input() status: string | null = null;

  @Output() readonly searchChange = new EventEmitter<string>();
  @Output() readonly statusChange = new EventEmitter<string | null>();
  @Output() readonly clear = new EventEmitter<void>();
}
