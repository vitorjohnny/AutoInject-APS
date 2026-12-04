import { ChangeDetectionStrategy, Component, OnInit, computed, inject, signal  } from '@angular/core';
import { Router } from '@angular/router';
import { ConfirmationService, MessageService } from 'primeng/api';
import { CommonModule, DatePipe } from '@angular/common';
import { ButtonModule } from 'primeng/button';
import { TableModule } from 'primeng/table';
import { ItemPlanejamento } from '../../core/models';
import { ItemPlanejamentoFakeService } from '../../core/fake/item-planejamento.fake';
import { PlanejamentoFakeService } from '../../core/fake/planejamento.fake';
import { OrdemProducaoFakeService } from '../../core/fake/ordem-producao.fake';
import { MaquinaFakeService } from '../../core/fake/maquina.fake';
import { PageHeader } from '../../shared/components/page-header/page-header';
import { StatusTag, statusOptions, TONE_MAP } from '../../shared/components/status-tag/status-tag';
import { TableStateComponent, TableState } from '../../shared/components/table-state/table-state';
import { ListToolbarComponent } from '../../shared/components/list-toolbar/list-toolbar';
import { StatStripComponent } from '../../shared/components/stat-strip/stat-strip';
import { SortOrder, ariaSortValue, compareSortValues, nextSortOrder, sortIconClass } from '../../shared/table-sort';

@Component({
  selector: 'app-itens-planejamento-list',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule, StatStripComponent, PageHeader, TableStateComponent, StatusTag, ListToolbarComponent, TableModule, ButtonModule, DatePipe],
  template: `
    <div class="bento">
      <app-page-header
        class="bento__header"
      title="Itens de planejamento"
      subtitle="Etapas/lotes das alocações"
      actionLabel="Novo"
      (action)="goToNew()"
    />
      <div class="bento__side">
        <app-stat-strip [items]="stats()" label="Resumo da lista" />
      </div>

      <div class="panel bento__main">
      <app-list-toolbar
        placeholder="Buscar por ordem ou máquina..."
        [search]="search()"
        [status]="statusFilter()"
        [statusOptions]="statusOptions"
        (searchChange)="search.set($event)"
        (statusChange)="statusFilter.set($event)"
        (clear)="clearFilters()"
      />

      <app-table-state
        [state]="state()"
        emptyMessage="Nenhum item de planejamento"
        emptyActionLabel="Novo item"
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
              <th scope="col" class="col-sort" (click)="toggleSort('planejamentoId')" [attr.aria-sort]="ariaSort('planejamentoId')" title="Ordenar por Planejamento">
                <span class="col-sort__label">Planejamento</span>
                <i class="col-sort__icon" [ngClass]="sortIcon('planejamentoId')" aria-hidden="true"></i>
              </th>
              <th scope="col" class="col-sort" (click)="toggleSort('ordemId')" [attr.aria-sort]="ariaSort('ordemId')" title="Ordenar por Ordem">
                <span class="col-sort__label">Ordem</span>
                <i class="col-sort__icon" [ngClass]="sortIcon('ordemId')" aria-hidden="true"></i>
              </th>
              <th scope="col" class="col-sort" (click)="toggleSort('maquinaId')" [attr.aria-sort]="ariaSort('maquinaId')" title="Ordenar por Máquina">
                <span class="col-sort__label">Máquina</span>
                <i class="col-sort__icon" [ngClass]="sortIcon('maquinaId')" aria-hidden="true"></i>
              </th>
              <th scope="col" class="col-sort" (click)="toggleSort('inicio')" [attr.aria-sort]="ariaSort('inicio')" title="Ordenar por Início">
                <span class="col-sort__label">Início</span>
                <i class="col-sort__icon" [ngClass]="sortIcon('inicio')" aria-hidden="true"></i>
              </th>
              <th scope="col" class="col-sort" (click)="toggleSort('fim')" [attr.aria-sort]="ariaSort('fim')" title="Ordenar por Fim">
                <span class="col-sort__label">Fim</span>
                <i class="col-sort__icon" [ngClass]="sortIcon('fim')" aria-hidden="true"></i>
              </th>
              <th scope="col" class="col-sort" (click)="toggleSort('quantidadePlanejada')" [attr.aria-sort]="ariaSort('quantidadePlanejada')" title="Ordenar por Qtd planejada">
                <span class="col-sort__label">Qtd planejada</span>
                <i class="col-sort__icon" [ngClass]="sortIcon('quantidadePlanejada')" aria-hidden="true"></i>
              </th>
              <th scope="col" class="col-sort" (click)="toggleSort('status')" [attr.aria-sort]="ariaSort('status')" title="Ordenar por Status">
                <span class="col-sort__label">Status</span>
                <i class="col-sort__icon" [ngClass]="sortIcon('status')" aria-hidden="true"></i>
              </th>
              <th scope="col" style="width: 120px">Ações</th>
            </tr>
          </ng-template>
          <ng-template #body let-item>
            <tr>
              <td>#{{ item.planejamentoId }}</td>
              <td>{{ ordemLabel(item.ordemId) }}</td>
              <td>{{ maquinaLabel(item.maquinaId) }}</td>
              <td>{{ item.inicio | date: 'dd/MM HH:mm' }}</td>
              <td>{{ item.fim | date: 'dd/MM HH:mm' }}</td>
              <td>{{ item.quantidadePlanejada }}</td>
              <td><app-status-tag [status]="item.status" /></td>
              <td>
                <div class="actions">
                  <p-button icon="pi pi-pencil" [attr.aria-label]="'Editar ' + ('#' + item.id)" [text]="true" severity="secondary" (onClick)="edit(item)" />
                  <p-button icon="pi pi-trash" [attr.aria-label]="'Excluir ' + ('#' + item.id)" [text]="true" severity="danger" (onClick)="confirmDelete(item)" />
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
export class ItensPlanejamentoListPage implements OnInit {
  private readonly service = inject(ItemPlanejamentoFakeService);
  private readonly planejamentoService = inject(PlanejamentoFakeService);
  private readonly ordemService = inject(OrdemProducaoFakeService);
  private readonly maquinaService = inject(MaquinaFakeService);
  private readonly router = inject(Router);
  private readonly messageService = inject(MessageService);
  private readonly confirmationService = inject(ConfirmationService);

  readonly itens = signal<ItemPlanejamento[]>([]);
  readonly state = signal<TableState>('loading');
  readonly search = signal('');
  readonly statusFilter = signal<string | null>(null);
  readonly statusOptions = statusOptions(['pendente', 'em_andamento', 'concluido']);

  readonly filtered = computed(() => {
    const term = this.search().trim().toLowerCase();
    const status = this.statusFilter();
    return this.itens().filter((item) => {
      if (status && item.status !== status) return false;
      if (!term) return true;
      return [this.ordemLabel(item.ordemId), this.maquinaLabel(item.maquinaId), `#${item.planejamentoId}`].some(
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
        case 'ordemId':
          return this.ordemLabel(r['ordemId']);
        case 'maquinaId':
          return this.maquinaLabel(r['maquinaId']);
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


  readonly itemsAll = this.itens;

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
    await Promise.all([
      this.planejamentoService.getAll(),
      this.ordemService.getAll(),
      this.maquinaService.getAll(),
    ]);
    await this.load();
  }

  async load(): Promise<void> {
    this.state.set('loading');
    try {
      const data = await this.service.getAll();
      this.itens.set(data);
      this.state.set(data.length ? 'ready' : 'empty');
    } catch {
      this.state.set('error');
    }
  }

  ordemLabel(id: number): string {
    const o = this.ordemService.list().find((x) => x.id === id);
    return o ? o.numero : `#${id}`;
  }

  maquinaLabel(id: number): string {
    const m = this.maquinaService.list().find((x) => x.id === id);
    return m ? m.identificacao : `#${id}`;
  }

  clearFilters(): void {
    this.search.set('');
    this.statusFilter.set(null);
  }

  emptyLabel(): string {
    return this.search() || this.statusFilter() ? 'Nenhum resultado para os filtros' : 'Nenhum item de planejamento';
  }

  goToNew(): void {
    void this.router.navigate(['/itens-planejamento/novo']);
  }

  edit(item: ItemPlanejamento): void {
    void this.router.navigate(['/itens-planejamento', item.id]);
  }

  confirmDelete(item: ItemPlanejamento): void {
    this.confirmationService.confirm({
      message: `Excluir o item do planejamento #${item.planejamentoId}?`,
      header: 'Confirmar exclusão',
      icon: 'pi pi-exclamation-triangle',
      acceptButtonProps: { label: 'Excluir', severity: 'danger' },
      rejectButtonProps: { label: 'Cancelar', severity: 'secondary', text: true },
      accept: async () => {
        try {
          await this.service.remove(item.id);
          this.messageService.add({ severity: 'success', summary: 'Excluído', detail: 'Item removido.' });
          await this.load();
        } catch {
          this.messageService.add({ severity: 'error', summary: 'Erro', detail: 'Não foi possível excluir.' });
        }
      },
    });
  }
}
