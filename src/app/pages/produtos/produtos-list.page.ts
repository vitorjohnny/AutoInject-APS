import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, OnInit, computed, inject, signal  } from '@angular/core';
import { Router } from '@angular/router';
import { ConfirmationService, MessageService } from 'primeng/api';
import { ButtonModule } from 'primeng/button';
import { TableModule } from 'primeng/table';
import { Produto } from '../../core/models';
import { ProdutoFakeService } from '../../core/fake/produto.fake';
import { MoldeFakeService } from '../../core/fake/molde.fake';
import { PageHeader } from '../../shared/components/page-header/page-header';
import { StatusTag, statusOptions, TONE_MAP } from '../../shared/components/status-tag/status-tag';
import { TableStateComponent, TableState } from '../../shared/components/table-state/table-state';
import { ListToolbarComponent } from '../../shared/components/list-toolbar/list-toolbar';
import { StatStripComponent } from '../../shared/components/stat-strip/stat-strip';
import { SortOrder, ariaSortValue, compareSortValues, nextSortOrder, sortIconClass } from '../../shared/table-sort';

@Component({
  selector: 'app-produtos-list',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule, StatStripComponent, PageHeader, TableStateComponent, StatusTag, ListToolbarComponent, TableModule, ButtonModule],
  template: `
    <div class="bento">
      <app-page-header
        class="bento__header"
      title="Produtos"
      subtitle="Produtos fabricados e moldes vinculados"
      actionLabel="Novo"
      (action)="goToNew()"
    />
      <div class="bento__side">
        <app-stat-strip [items]="stats()" label="Resumo da lista" />
      </div>

      <div class="panel bento__main">
      <app-list-toolbar
        placeholder="Buscar por código ou descrição..."
        [search]="search()"
        [status]="statusFilter()"
        [statusOptions]="statusOptions"
        (searchChange)="search.set($event)"
        (statusChange)="statusFilter.set($event)"
        (clear)="clearFilters()"
      />

      <app-table-state
        [state]="state()"
        emptyMessage="Nenhum registro cadastrado"
        emptyActionLabel="Novo registro"
        (emptyAction)="goToNew()"
          (retry)="load()"
      />

      @if (state() === 'ready') {
        <p-table
          [value]="sorted()"
          styleClass="p-table-striped"
          [tableStyle]="{ 'min-width': '40rem' }"
          [paginator]="true"
          [rows]="10"
          [rowsPerPageOptions]="[5, 10, 20]"
          [showCurrentPageReport]="true"
          currentPageReportTemplate="Mostrando {first} a {last} de {totalRecords}"
          paginatorPosition="bottom"
        >
          <ng-template #header>
            <tr>
              <th scope="col" class="col-sort" (click)="toggleSort('codigo')" [attr.aria-sort]="ariaSort('codigo')" title="Ordenar por Código">
                <span class="col-sort__label">Código</span>
                <i class="col-sort__icon" [ngClass]="sortIcon('codigo')" aria-hidden="true"></i>
              </th>
              <th scope="col" class="col-sort" (click)="toggleSort('descricao')" [attr.aria-sort]="ariaSort('descricao')" title="Ordenar por Descrição">
                <span class="col-sort__label">Descrição</span>
                <i class="col-sort__icon" [ngClass]="sortIcon('descricao')" aria-hidden="true"></i>
              </th>
              <th scope="col" class="col-sort" (click)="toggleSort('moldeId')" [attr.aria-sort]="ariaSort('moldeId')" title="Ordenar por Molde">
                <span class="col-sort__label">Molde</span>
                <i class="col-sort__icon" [ngClass]="sortIcon('moldeId')" aria-hidden="true"></i>
              </th>
              <th scope="col" class="col-sort" (click)="toggleSort('unidade')" [attr.aria-sort]="ariaSort('unidade')" title="Ordenar por Unidade">
                <span class="col-sort__label">Unidade</span>
                <i class="col-sort__icon" [ngClass]="sortIcon('unidade')" aria-hidden="true"></i>
              </th>
              <th scope="col" class="col-sort" (click)="toggleSort('peso')" [attr.aria-sort]="ariaSort('peso')" title="Ordenar por Peso (g)">
                <span class="col-sort__label">Peso (g)</span>
                <i class="col-sort__icon" [ngClass]="sortIcon('peso')" aria-hidden="true"></i>
              </th>
              <th scope="col" class="col-sort" (click)="toggleSort('status')" [attr.aria-sort]="ariaSort('status')" title="Ordenar por Status">
                <span class="col-sort__label">Status</span>
                <i class="col-sort__icon" [ngClass]="sortIcon('status')" aria-hidden="true"></i>
              </th>
              <th scope="col" style="width: 120px">Ações</th>
            </tr>
          </ng-template>
          <ng-template #body let-produto>
            <tr>
              <td>{{ produto.codigo }}</td>
              <td>{{ produto.descricao }}</td>
              <td>{{ moldeCodigo(produto.moldeId) }}</td>
              <td>{{ produto.unidade }}</td>
              <td>{{ produto.peso ?? '—' }}</td>
              <td><app-status-tag [status]="produto.status" /></td>
              <td>
                <div class="actions">
                  <p-button icon="pi pi-pencil" [attr.aria-label]="'Editar ' + (produto.descricao)" [text]="true" severity="secondary" (onClick)="edit(produto)" />
                  <p-button icon="pi pi-trash" [attr.aria-label]="'Excluir ' + (produto.descricao)" [text]="true" severity="danger" (onClick)="confirmDelete(produto)" />
                </div>
              </td>
            </tr>
          </ng-template>
          <ng-template #emptymessage>
            <tr>
              <td colspan="7">{{ emptyLabel() }}</td>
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
export class ProdutosListPage implements OnInit {
  private readonly service = inject(ProdutoFakeService);
  private readonly moldeService = inject(MoldeFakeService);
  private readonly router = inject(Router);
  private readonly messageService = inject(MessageService);
  private readonly confirmationService = inject(ConfirmationService);

  readonly produtos = signal<Produto[]>([]);
  readonly state = signal<TableState>('loading');
  readonly search = signal('');
  readonly statusFilter = signal<string | null>(null);
  readonly statusOptions = statusOptions(['ativo', 'inativo']);

  readonly filtered = computed(() => {
    const term = this.search().trim().toLowerCase();
    const status = this.statusFilter();
    return this.produtos().filter((p) => {
      if (status && p.status !== status) return false;
      if (!term) return true;
      return [p.codigo, p.descricao, p.unidade, this.moldeCodigo(p.moldeId)].some((f) =>
        f.toLowerCase().includes(term),
      );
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
        case 'moldeId':
          return this.moldeCodigo(r['moldeId']);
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


  readonly itemsAll = this.produtos;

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
    await this.moldeService.getAll();
    await this.load();
  }

  async load(): Promise<void> {
    this.state.set('loading');
    try {
      const data = await this.service.getAll();
      this.produtos.set(data);
      this.state.set(data.length ? 'ready' : 'empty');
    } catch {
      this.state.set('error');
    }
  }

  moldeCodigo(moldeId: number): string {
    const molde = this.moldeService.list().find((m) => m.id === moldeId);
    return molde ? molde.codigo : `#${moldeId}`;
  }

  clearFilters(): void {
    this.search.set('');
    this.statusFilter.set(null);
  }

  emptyLabel(): string {
    return this.search() || this.statusFilter() ? 'Nenhum resultado para os filtros' : 'Nenhum registro cadastrado';
  }

  goToNew(): void {
    void this.router.navigate(['/produtos/novo']);
  }

  edit(produto: Produto): void {
    void this.router.navigate(['/produtos', produto.id]);
  }

  confirmDelete(produto: Produto): void {
    this.confirmationService.confirm({
      message: `Excluir o produto "${produto.descricao}"?`,
      header: 'Confirmar exclusão',
      icon: 'pi pi-exclamation-triangle',
      acceptButtonProps: { label: 'Excluir', severity: 'danger' },
      rejectButtonProps: { label: 'Cancelar', severity: 'secondary', text: true },
      accept: async () => {
        try {
          await this.service.remove(produto.id);
          this.messageService.add({ severity: 'success', summary: 'Excluído', detail: 'Produto removido.' });
          await this.load();
        } catch {
          this.messageService.add({ severity: 'error', summary: 'Erro', detail: 'Não foi possível excluir.' });
        }
      },
    });
  }
}
