import { ChangeDetectionStrategy, Component, OnInit, computed, inject, signal  } from '@angular/core';
import { Router } from '@angular/router';
import { ConfirmationService, MessageService } from 'primeng/api';
import { CommonModule, DatePipe } from '@angular/common';
import { ButtonModule } from 'primeng/button';
import { TableModule } from 'primeng/table';
import { OrdemProducao } from '../../core/models';
import { OrdemProducaoFakeService } from '../../core/fake/ordem-producao.fake';
import { ProdutoFakeService } from '../../core/fake/produto.fake';
import { ClienteFakeService } from '../../core/fake/cliente.fake';
import { PageHeader } from '../../shared/components/page-header/page-header';
import { StatusTag, statusOptions, TONE_MAP } from '../../shared/components/status-tag/status-tag';
import { TableStateComponent, TableState } from '../../shared/components/table-state/table-state';
import { ListToolbarComponent } from '../../shared/components/list-toolbar/list-toolbar';
import { StatStripComponent } from '../../shared/components/stat-strip/stat-strip';
import { SortOrder, ariaSortValue, compareSortValues, nextSortOrder, sortIconClass } from '../../shared/table-sort';

const PRIORIDADE_LABEL: Record<string, string> = {
  baixa: 'Baixa',
  media: 'Média',
  alta: 'Alta',
};

@Component({
  selector: 'app-ordens-list',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule, StatStripComponent, PageHeader, TableStateComponent, StatusTag, ListToolbarComponent, TableModule, ButtonModule, DatePipe],
  template: `
    <div class="bento">
      <app-page-header
        class="bento__header"
      title="Ordens de produção"
      subtitle="OPs, quantidades e prazos"
      actionLabel="Nova OP"
      (action)="goToNew()"
    />
      <div class="bento__side">
        <app-stat-strip [items]="stats()" label="Resumo da lista" />
      </div>

      <div class="panel bento__main">
      <app-list-toolbar
        placeholder="Buscar por número, produto ou cliente..."
        [search]="search()"
        [status]="statusFilter()"
        [statusOptions]="statusOptions"
        (searchChange)="search.set($event)"
        (statusChange)="statusFilter.set($event)"
        (clear)="clearFilters()"
      />

      <app-table-state
        [state]="state()"
        emptyMessage="Nenhuma ordem de produção"
        emptyActionLabel="Nova OP"
        (emptyAction)="goToNew()"
          (retry)="load()"
      />

      @if (state() === 'ready') {
        <p-table
          [value]="sorted()"
          styleClass="p-table-striped"
          [tableStyle]="{ 'min-width': '48rem' }"
          [paginator]="true"
          [rows]="10"
          [rowsPerPageOptions]="[5, 10, 20]"
          [showCurrentPageReport]="true"
          currentPageReportTemplate="Mostrando {first} a {last} de {totalRecords}"
          paginatorPosition="bottom"
        >
          <ng-template #header>
            <tr>
              <th scope="col" class="col-sort" (click)="toggleSort('numero')" [attr.aria-sort]="ariaSort('numero')" title="Ordenar por Número">
                <span class="col-sort__label">Número</span>
                <i class="col-sort__icon" [ngClass]="sortIcon('numero')" aria-hidden="true"></i>
              </th>
              <th scope="col" class="col-sort" (click)="toggleSort('produtoId')" [attr.aria-sort]="ariaSort('produtoId')" title="Ordenar por Produto">
                <span class="col-sort__label">Produto</span>
                <i class="col-sort__icon" [ngClass]="sortIcon('produtoId')" aria-hidden="true"></i>
              </th>
              <th scope="col" class="col-sort" (click)="toggleSort('clienteId')" [attr.aria-sort]="ariaSort('clienteId')" title="Ordenar por Cliente">
                <span class="col-sort__label">Cliente</span>
                <i class="col-sort__icon" [ngClass]="sortIcon('clienteId')" aria-hidden="true"></i>
              </th>
              <th scope="col" class="col-sort" (click)="toggleSort('quantidade')" [attr.aria-sort]="ariaSort('quantidade')" title="Ordenar por Qtd">
                <span class="col-sort__label">Qtd</span>
                <i class="col-sort__icon" [ngClass]="sortIcon('quantidade')" aria-hidden="true"></i>
              </th>
              <th scope="col" class="col-sort" (click)="toggleSort('prazo')" [attr.aria-sort]="ariaSort('prazo')" title="Ordenar por Prazo">
                <span class="col-sort__label">Prazo</span>
                <i class="col-sort__icon" [ngClass]="sortIcon('prazo')" aria-hidden="true"></i>
              </th>
              <th scope="col" class="col-sort" (click)="toggleSort('prioridade')" [attr.aria-sort]="ariaSort('prioridade')" title="Ordenar por Prioridade">
                <span class="col-sort__label">Prioridade</span>
                <i class="col-sort__icon" [ngClass]="sortIcon('prioridade')" aria-hidden="true"></i>
              </th>
              <th scope="col" class="col-sort" (click)="toggleSort('status')" [attr.aria-sort]="ariaSort('status')" title="Ordenar por Status">
                <span class="col-sort__label">Status</span>
                <i class="col-sort__icon" [ngClass]="sortIcon('status')" aria-hidden="true"></i>
              </th>
              <th scope="col" style="width: 120px">Ações</th>
            </tr>
          </ng-template>
          <ng-template #body let-ordem>
            <tr>
              <td>{{ ordem.numero }}</td>
              <td>{{ produtoLabel(ordem.produtoId) }}</td>
              <td>{{ ordem.clienteId ? clienteLabel(ordem.clienteId) : '—' }}</td>
              <td>{{ ordem.quantidade }}</td>
              <td>{{ ordem.prazo | date: 'dd/MM/yyyy' }}</td>
              <td>{{ prioridadeLabel(ordem.prioridade) }}</td>
              <td><app-status-tag [status]="ordem.status" /></td>
              <td>
                <div class="actions">
                  <p-button icon="pi pi-pencil" [attr.aria-label]="'Editar ' + (ordem.numero)" [text]="true" severity="secondary" (onClick)="edit(ordem)" />
                  <p-button icon="pi pi-trash" [attr.aria-label]="'Excluir ' + (ordem.numero)" [text]="true" severity="danger" (onClick)="confirmDelete(ordem)" />
                </div>
              </td>
            </tr>
          </ng-template>
          <ng-template #emptymessage>
            <tr>
              <td colspan="8">{{ emptyLabel() }}</td>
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
export class OrdensListPage implements OnInit {
  private readonly service = inject(OrdemProducaoFakeService);
  private readonly produtoService = inject(ProdutoFakeService);
  private readonly clienteService = inject(ClienteFakeService);
  private readonly router = inject(Router);
  private readonly messageService = inject(MessageService);
  private readonly confirmationService = inject(ConfirmationService);

  readonly ordens = signal<OrdemProducao[]>([]);
  readonly state = signal<TableState>('loading');
  readonly search = signal('');
  readonly statusFilter = signal<string | null>(null);
  readonly statusOptions = statusOptions(['pendente', 'em_producao', 'concluida', 'cancelada']);

  readonly filtered = computed(() => {
    const term = this.search().trim().toLowerCase();
    const status = this.statusFilter();
    return this.ordens().filter((o) => {
      if (status && o.status !== status) return false;
      if (!term) return true;
      return [o.numero, this.produtoLabel(o.produtoId), o.clienteId ? this.clienteLabel(o.clienteId) : ''].some(
        (f) => f.toLowerCase().includes(term),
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
      case 'produtoId':
        return this.produtoLabel(r['produtoId']);
      case 'clienteId':
        return r['clienteId'] ? this.clienteLabel(r['clienteId']) : '';
      case 'prioridade':
        return this.prioridadeLabel(r['prioridade']);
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


  readonly itemsAll = this.ordens;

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
    await Promise.all([this.produtoService.getAll(), this.clienteService.getAll()]);
    await this.load();
  }

  async load(): Promise<void> {
    this.state.set('loading');
    try {
      const data = await this.service.getAll();
      this.ordens.set(data);
      this.state.set(data.length ? 'ready' : 'empty');
    } catch {
      this.state.set('error');
    }
  }

  produtoLabel(id: number): string {
    const p = this.produtoService.list().find((x) => x.id === id);
    return p ? p.codigo : `#${id}`;
  }

  clienteLabel(id: number): string {
    const c = this.clienteService.list().find((x) => x.id === id);
    return c ? c.nome : `#${id}`;
  }

  prioridadeLabel(p: string): string {
    return PRIORIDADE_LABEL[p] ?? p;
  }

  clearFilters(): void {
    this.search.set('');
    this.statusFilter.set(null);
  }

  emptyLabel(): string {
    return this.search() || this.statusFilter() ? 'Nenhum resultado para os filtros' : 'Nenhuma ordem de produção';
  }

  goToNew(): void {
    void this.router.navigate(['/ordens/novo']);
  }

  edit(ordem: OrdemProducao): void {
    void this.router.navigate(['/ordens', ordem.id]);
  }

  confirmDelete(ordem: OrdemProducao): void {
    this.confirmationService.confirm({
      message: `Excluir a ordem "${ordem.numero}"?`,
      header: 'Confirmar exclusão',
      icon: 'pi pi-exclamation-triangle',
      acceptButtonProps: { label: 'Excluir', severity: 'danger' },
      rejectButtonProps: { label: 'Cancelar', severity: 'secondary', text: true },
      accept: async () => {
        try {
          await this.service.remove(ordem.id);
          this.messageService.add({ severity: 'success', summary: 'Excluída', detail: 'Ordem removida.' });
          await this.load();
        } catch {
          this.messageService.add({ severity: 'error', summary: 'Erro', detail: 'Não foi possível excluir.' });
        }
      },
    });
  }
}
