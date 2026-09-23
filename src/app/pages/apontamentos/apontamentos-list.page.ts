import { ChangeDetectionStrategy, Component, OnInit, computed, inject, signal  } from '@angular/core';
import { Router } from '@angular/router';
import { ConfirmationService, MessageService } from 'primeng/api';
import { CommonModule, DatePipe } from '@angular/common';
import { ButtonModule } from 'primeng/button';
import { TableModule } from 'primeng/table';
import { Apontamento } from '../../core/models';
import { ApontamentoFakeService } from '../../core/fake/apontamento.fake';
import { OrdemProducaoFakeService } from '../../core/fake/ordem-producao.fake';
import { MaquinaFakeService } from '../../core/fake/maquina.fake';
import { PageHeader } from '../../shared/components/page-header/page-header';
import { TableStateComponent, TableState } from '../../shared/components/table-state/table-state';
import { ListToolbarComponent } from '../../shared/components/list-toolbar/list-toolbar';
import { StatStripComponent } from '../../shared/components/stat-strip/stat-strip';
import { SortOrder, ariaSortValue, compareSortValues, nextSortOrder, sortIconClass } from '../../shared/table-sort';

@Component({
  selector: 'app-apontamentos-list',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule, StatStripComponent, PageHeader, TableStateComponent, ListToolbarComponent, TableModule, ButtonModule, DatePipe],
  template: `
    <div class="bento">
      <app-page-header
        class="bento__header"
      title="Apontamentos de produção"
      subtitle="Planejado x realizado"
      actionLabel="Novo"
      (action)="goToNew()"
    />
      <div class="bento__side">
        <app-stat-strip [items]="stats()" label="Resumo da lista" />
      </div>

      <div class="panel bento__main">
      <app-list-toolbar
        placeholder="Buscar por operador, ordem ou máquina..."
        [search]="search()"
        (searchChange)="search.set($event)"
        (clear)="clearFilters()"
      />

      <app-table-state
        [state]="state()"
        emptyMessage="Nenhum apontamento"
        emptyActionLabel="Novo apontamento"
        (emptyAction)="goToNew()"
          (retry)="load()"
      />

      @if (state() === 'ready') {
        <p-table
          [value]="sorted()"
          styleClass="p-table-striped"
          [tableStyle]="{ 'min-width': '52rem' }"
          [paginator]="true"
          [rows]="10"
          [rowsPerPageOptions]="[5, 10, 20]"
          [showCurrentPageReport]="true"
          currentPageReportTemplate="Mostrando {first} a {last} de {totalRecords}"
          paginatorPosition="bottom"
        >
          <ng-template #header>
            <tr>
              <th scope="col" class="col-sort" (click)="toggleSort('dataHora')" [attr.aria-sort]="ariaSort('dataHora')" title="Ordenar por Data/hora">
                <span class="col-sort__label">Data/hora</span>
                <i class="col-sort__icon" [ngClass]="sortIcon('dataHora')" aria-hidden="true"></i>
              </th>
              <th scope="col" class="col-sort" (click)="toggleSort('ordemId')" [attr.aria-sort]="ariaSort('ordemId')" title="Ordenar por Ordem">
                <span class="col-sort__label">Ordem</span>
                <i class="col-sort__icon" [ngClass]="sortIcon('ordemId')" aria-hidden="true"></i>
              </th>
              <th scope="col" class="col-sort" (click)="toggleSort('maquinaId')" [attr.aria-sort]="ariaSort('maquinaId')" title="Ordenar por Máquina">
                <span class="col-sort__label">Máquina</span>
                <i class="col-sort__icon" [ngClass]="sortIcon('maquinaId')" aria-hidden="true"></i>
              </th>
              <th scope="col" class="col-sort" (click)="toggleSort('operador')" [attr.aria-sort]="ariaSort('operador')" title="Ordenar por Operador">
                <span class="col-sort__label">Operador</span>
                <i class="col-sort__icon" [ngClass]="sortIcon('operador')" aria-hidden="true"></i>
              </th>
              <th scope="col" class="col-sort" (click)="toggleSort('quantidadeProduzida')" [attr.aria-sort]="ariaSort('quantidadeProduzida')" title="Ordenar por Produzido">
                <span class="col-sort__label">Produzido</span>
                <i class="col-sort__icon" [ngClass]="sortIcon('quantidadeProduzida')" aria-hidden="true"></i>
              </th>
              <th scope="col" class="col-sort" (click)="toggleSort('quantidadeRefugo')" [attr.aria-sort]="ariaSort('quantidadeRefugo')" title="Ordenar por Refugo">
                <span class="col-sort__label">Refugo</span>
                <i class="col-sort__icon" [ngClass]="sortIcon('quantidadeRefugo')" aria-hidden="true"></i>
              </th>
              <th scope="col" class="col-sort" (click)="toggleSort('motivoParada')" [attr.aria-sort]="ariaSort('motivoParada')" title="Ordenar por Motivo parada">
                <span class="col-sort__label">Motivo parada</span>
                <i class="col-sort__icon" [ngClass]="sortIcon('motivoParada')" aria-hidden="true"></i>
              </th>
              <th scope="col" style="width: 120px">Ações</th>
            </tr>
          </ng-template>
          <ng-template #body let-a>
            <tr>
              <td>{{ a.dataHora | date: 'dd/MM HH:mm' }}</td>
              <td>{{ ordemLabel(a.ordemId) }}</td>
              <td>{{ maquinaLabel(a.maquinaId) }}</td>
              <td>{{ a.operador }}</td>
              <td>{{ a.quantidadeProduzida }}</td>
              <td>{{ a.quantidadeRefugo }}</td>
              <td>{{ a.motivoParada || '—' }}</td>
              <td>
                <div class="actions">
                  <p-button icon="pi pi-pencil" [attr.aria-label]="'Editar ' + ('#' + a.id)" [text]="true" severity="secondary" (onClick)="edit(a)" />
                  <p-button icon="pi pi-trash" [attr.aria-label]="'Excluir ' + ('#' + a.id)" [text]="true" severity="danger" (onClick)="confirmDelete(a)" />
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
export class ApontamentosListPage implements OnInit {
  private readonly service = inject(ApontamentoFakeService);
  private readonly ordemService = inject(OrdemProducaoFakeService);
  private readonly maquinaService = inject(MaquinaFakeService);
  private readonly router = inject(Router);
  private readonly messageService = inject(MessageService);
  private readonly confirmationService = inject(ConfirmationService);

  readonly apontamentos = signal<Apontamento[]>([]);
  readonly state = signal<TableState>('loading');
  readonly search = signal('');

  readonly filtered = computed(() => {
    const term = this.search().trim().toLowerCase();
    if (!term) return this.apontamentos();
    return this.apontamentos().filter((a) =>
      [a.operador, this.ordemLabel(a.ordemId), this.maquinaLabel(a.maquinaId), a.motivoParada ?? ''].some((f) =>
        f.toLowerCase().includes(term),
      ),
    );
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


  readonly itemsAll = this.apontamentos;

  readonly stats = computed(() => {
    const all = this.itemsAll();
    const shown = this.filtered();
    const produzido = all.reduce((sum, a) => sum + a.quantidadeProduzida, 0);
    const refugo = all.reduce((sum, a) => sum + a.quantidadeRefugo, 0);
    const comParada = all.filter((a) => a.motivoParada).length;
    return [
      { label: 'Total', value: all.length, icon: 'pi pi-database' },
      { label: 'Exibindo', value: shown.length, icon: 'pi pi-filter' },
      { label: 'Peças produzidas', value: produzido, tone: 'success' as const, icon: 'pi pi-box' },
      { label: 'Refugo acumulado', value: refugo, tone: refugo > 0 ? ('warn' as const) : ('default' as const), icon: 'pi pi-times-circle' },
      { label: 'Com motivo de parada', value: comParada, tone: comParada > 0 ? ('danger' as const) : ('default' as const), icon: 'pi pi-pause-circle' },
    ];
  });

  async ngOnInit(): Promise<void> {
    await Promise.all([this.ordemService.getAll(), this.maquinaService.getAll()]);
    await this.load();
  }

  async load(): Promise<void> {
    this.state.set('loading');
    try {
      const data = await this.service.getAll();
      this.apontamentos.set(data);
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
  }

  emptyLabel(): string {
    return this.search() ? 'Nenhum resultado para a busca' : 'Nenhum apontamento';
  }

  goToNew(): void {
    void this.router.navigate(['/apontamentos/novo']);
  }

  edit(a: Apontamento): void {
    void this.router.navigate(['/apontamentos', a.id]);
  }

  confirmDelete(a: Apontamento): void {
    this.confirmationService.confirm({
      message: `Excluir o apontamento de "${a.operador}"?`,
      header: 'Confirmar exclusão',
      icon: 'pi pi-exclamation-triangle',
      acceptButtonProps: { label: 'Excluir', severity: 'danger' },
      rejectButtonProps: { label: 'Cancelar', severity: 'secondary', text: true },
      accept: async () => {
        try {
          await this.service.remove(a.id);
          this.messageService.add({ severity: 'success', summary: 'Excluído', detail: 'Apontamento removido.' });
          await this.load();
        } catch {
          this.messageService.add({ severity: 'error', summary: 'Erro', detail: 'Não foi possível excluir.' });
        }
      },
    });
  }
}
