import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, OnInit, computed, inject, signal  } from '@angular/core';
import { Router } from '@angular/router';
import { ConfirmationService, MessageService } from 'primeng/api';
import { ButtonModule } from 'primeng/button';
import { TableModule } from 'primeng/table';
import { Maquina } from '../../core/models';
import { MaquinaFakeService } from '../../core/fake/maquina.fake';
import { PageHeader } from '../../shared/components/page-header/page-header';
import { StatusTag, statusOptions, TONE_MAP } from '../../shared/components/status-tag/status-tag';
import { TableStateComponent, TableState } from '../../shared/components/table-state/table-state';
import { ListToolbarComponent } from '../../shared/components/list-toolbar/list-toolbar';
import { StatStripComponent } from '../../shared/components/stat-strip/stat-strip';
import { SortOrder, ariaSortValue, compareSortValues, nextSortOrder, sortIconClass } from '../../shared/table-sort';

@Component({
  selector: 'app-maquinas-list',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule, StatStripComponent, PageHeader, TableStateComponent, StatusTag, ListToolbarComponent, TableModule, ButtonModule],
  template: `
    <div class="bento">
      <app-page-header
        class="bento__header"
      title="Máquinas"
      subtitle="Máquinas injetoras da fábrica"
      actionLabel="Nova"
      (action)="goToNew()"
    />
      <div class="bento__side">
        <app-stat-strip [items]="stats()" label="Resumo da lista" />
      </div>

      <div class="panel bento__main">
      <app-list-toolbar
        placeholder="Buscar por identificação, fabricante ou modelo..."
        [search]="search()"
        [status]="statusFilter()"
        [statusOptions]="statusOptions"
        (searchChange)="search.set($event)"
        (statusChange)="statusFilter.set($event)"
        (clear)="clearFilters()"
      />

      <app-table-state
        [state]="state()"
        emptyMessage="Nenhuma máquina cadastrada"
        emptyActionLabel="Nova máquina"
        (emptyAction)="goToNew()"
          (retry)="load()"
      />

      @if (state() === 'ready') {
        <p-table
          [value]="sorted()"
          styleClass="p-table-striped"
          [tableStyle]="{ 'min-width': '36rem' }"
          [paginator]="true"
          [rows]="10"
          [rowsPerPageOptions]="[5, 10, 20]"
          [showCurrentPageReport]="true"
          currentPageReportTemplate="Mostrando {first} a {last} de {totalRecords}"
          paginatorPosition="bottom"
        >
          <ng-template #header>
            <tr>
              <th scope="col" class="col-sort" (click)="toggleSort('identificacao')" [attr.aria-sort]="ariaSort('identificacao')" title="Ordenar por Identificação">
                <span class="col-sort__label">Identificação</span>
                <i class="col-sort__icon" [ngClass]="sortIcon('identificacao')" aria-hidden="true"></i>
              </th>
              <th scope="col" class="col-sort" (click)="toggleSort('fabricante')" [attr.aria-sort]="ariaSort('fabricante')" title="Ordenar por Fabricante">
                <span class="col-sort__label">Fabricante</span>
                <i class="col-sort__icon" [ngClass]="sortIcon('fabricante')" aria-hidden="true"></i>
              </th>
              <th scope="col" class="col-sort" (click)="toggleSort('modelo')" [attr.aria-sort]="ariaSort('modelo')" title="Ordenar por Modelo">
                <span class="col-sort__label">Modelo</span>
                <i class="col-sort__icon" [ngClass]="sortIcon('modelo')" aria-hidden="true"></i>
              </th>
              <th scope="col" class="col-sort" (click)="toggleSort('capacidade')" [attr.aria-sort]="ariaSort('capacidade')" title="Ordenar por Capacidade (t)">
                <span class="col-sort__label">Capacidade (t)</span>
                <i class="col-sort__icon" [ngClass]="sortIcon('capacidade')" aria-hidden="true"></i>
              </th>
              <th scope="col" class="col-sort" (click)="toggleSort('status')" [attr.aria-sort]="ariaSort('status')" title="Ordenar por Status">
                <span class="col-sort__label">Status</span>
                <i class="col-sort__icon" [ngClass]="sortIcon('status')" aria-hidden="true"></i>
              </th>
              <th scope="col" style="width: 120px">Ações</th>
            </tr>
          </ng-template>
          <ng-template #body let-maquina>
            <tr>
              <td>{{ maquina.identificacao }}</td>
              <td>{{ maquina.fabricante }}</td>
              <td>{{ maquina.modelo }}</td>
              <td>{{ maquina.capacidade }}</td>
              <td><app-status-tag [status]="maquina.status" /></td>
              <td>
                <div class="actions">
                  <p-button icon="pi pi-pencil" [attr.aria-label]="'Editar ' + (maquina.identificacao)" [text]="true" severity="secondary" (onClick)="edit(maquina)" />
                  <p-button icon="pi pi-trash" [attr.aria-label]="'Excluir ' + (maquina.identificacao)" [text]="true" severity="danger" (onClick)="confirmDelete(maquina)" />
                </div>
              </td>
            </tr>
          </ng-template>
          <ng-template #emptymessage>
            <tr>
              <td colspan="6">{{ emptyLabel() }}</td>
            </tr>
          </ng-template>
        </p-table>
      }
    </div>
    </div>
`,
  styles: `
    .panel {
      padding: 18px;
      overflow-x: auto;
    }

    .actions {
      display: flex;
      gap: 4px;
      justify-content: flex-end;
    }
  `,
})
export class MaquinasListPage implements OnInit {
  private readonly service = inject(MaquinaFakeService);
  private readonly router = inject(Router);
  private readonly messageService = inject(MessageService);
  private readonly confirmationService = inject(ConfirmationService);

  readonly maquinas = signal<Maquina[]>([]);
  readonly state = signal<TableState>('loading');
  readonly search = signal('');
  readonly statusFilter = signal<string | null>(null);
  readonly statusOptions = statusOptions(['disponivel', 'manutencao', 'parada']);

  readonly filtered = computed(() => {
    const term = this.search().trim().toLowerCase();
    const status = this.statusFilter();
    return this.maquinas().filter((m) => {
      if (status && m.status !== status) return false;
      if (!term) return true;
      return [m.identificacao, m.fabricante, m.modelo].some((f) => f.toLowerCase().includes(term));
    });
  });


  readonly sortField = signal<string | null>(null);
  readonly sortOrder = signal<SortOrder>(1);

  readonly sorted = computed(() => {
    const field = this.sortField();
    const rows = this.filtered();
    if (!field) return rows;
    const dir = this.sortOrder();
    return [...rows].sort((a, b) => compareSortValues(this.sortValue(a as object, field), this.sortValue(b as object, field)) * dir);
  });

  sortValue(row: object, field: string): unknown {
    const r = row as Record<string, any>;
    switch (field) {

      default:
        return r[field];
    }
  }

  toggleSort(field: string): void {
    const order = nextSortOrder(this.sortField(), this.sortOrder(), field);
    this.sortField.set(field);
    this.sortOrder.set(order);
  }

  ariaSort(field: string): 'ascending' | 'descending' | null {
    return ariaSortValue(this.sortField(), this.sortOrder(), field);
  }

  sortIcon(field: string): string {
    return sortIconClass(this.sortField(), this.sortOrder(), field);
  }


  readonly itemsAll = this.maquinas;

  readonly stats = computed(() => {
    const all = this.itemsAll();
    const shown = this.filtered();
    const byStatus = new Map<string, number>();
    for (const item of all) {
      const s = (item as { status?: string }).status;
      if (s) byStatus.set(s, (byStatus.get(s) ?? 0) + 1);
    }
    const statusCards = this.statusOptions.map((opt) => ({
      label: opt.label,
      value: byStatus.get(opt.value) ?? 0,
      tone: TONE_MAP[opt.value] ?? ('default' as const),
      icon: 'pi pi-circle',
    }));
    return [
      { label: 'Total', value: all.length, icon: 'pi pi-database' },
      { label: 'Exibindo', value: shown.length, icon: 'pi pi-filter' },
      ...statusCards,
    ];
  });

  async ngOnInit(): Promise<void> {
    await this.load();
  }

  async load(): Promise<void> {
    this.state.set('loading');
    try {
      const data = await this.service.getAll();
      this.maquinas.set(data);
      this.state.set(data.length ? 'ready' : 'empty');
    } catch {
      this.state.set('error');
    }
  }

  clearFilters(): void {
    this.search.set('');
    this.statusFilter.set(null);
  }

  emptyLabel(): string {
    return this.search() || this.statusFilter() ? 'Nenhum resultado para os filtros' : 'Nenhuma máquina cadastrada';
  }

  goToNew(): void {
    void this.router.navigate(['/maquinas/novo']);
  }

  edit(maquina: Maquina): void {
    void this.router.navigate(['/maquinas', maquina.id]);
  }

  confirmDelete(maquina: Maquina): void {
    this.confirmationService.confirm({
      message: `Excluir a máquina "${maquina.identificacao}"?`,
      header: 'Confirmar exclusão',
      icon: 'pi pi-exclamation-triangle',
      acceptButtonProps: { label: 'Excluir', severity: 'danger' },
      rejectButtonProps: { label: 'Cancelar', severity: 'secondary', text: true },
      accept: async () => {
        try {
          await this.service.remove(maquina.id);
          this.messageService.add({ severity: 'success', summary: 'Excluída', detail: 'Máquina removida.' });
          await this.load();
        } catch {
          this.messageService.add({ severity: 'error', summary: 'Erro', detail: 'Não foi possível excluir.' });
        }
      },
    });
  }
}
