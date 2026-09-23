import { ChangeDetectionStrategy, Component, OnInit, computed, inject, signal  } from '@angular/core';
import { Router } from '@angular/router';
import { ConfirmationService, MessageService } from 'primeng/api';
import { CommonModule, DatePipe } from '@angular/common';
import { ButtonModule } from 'primeng/button';
import { TableModule } from 'primeng/table';
import { ParametroProducao } from '../../core/models';
import { ParametroProducaoFakeService } from '../../core/fake/parametro-producao.fake';
import { ProdutoFakeService } from '../../core/fake/produto.fake';
import { MoldeFakeService } from '../../core/fake/molde.fake';
import { MaquinaFakeService } from '../../core/fake/maquina.fake';
import { PageHeader } from '../../shared/components/page-header/page-header';
import { TableStateComponent, TableState } from '../../shared/components/table-state/table-state';
import { ListToolbarComponent } from '../../shared/components/list-toolbar/list-toolbar';
import { StatStripComponent } from '../../shared/components/stat-strip/stat-strip';
import { SortOrder, ariaSortValue, compareSortValues, nextSortOrder, sortIconClass } from '../../shared/table-sort';

@Component({
  selector: 'app-parametros-list',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule, StatStripComponent, PageHeader, TableStateComponent, ListToolbarComponent, TableModule, ButtonModule, DatePipe],
  template: `
    <div class="bento">
      <app-page-header
        class="bento__header"
      title="Parâmetros de produção"
      subtitle="Parâmetros produto + molde + máquina"
      actionLabel="Novo"
      (action)="goToNew()"
    />
      <div class="bento__side">
        <app-stat-strip [items]="stats()" label="Resumo da lista" />
      </div>

      <div class="panel bento__main">
      <app-list-toolbar
        placeholder="Buscar por produto, molde ou máquina..."
        [search]="search()"
        (searchChange)="search.set($event)"
        (clear)="clearFilters()"
      />

      <app-table-state
        [state]="state()"
        emptyMessage="Nenhum parâmetro cadastrado"
        emptyActionLabel="Novo parâmetro"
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
              <th scope="col" class="col-sort" (click)="toggleSort('produtoId')" [attr.aria-sort]="ariaSort('produtoId')" title="Ordenar por Produto">
                <span class="col-sort__label">Produto</span>
                <i class="col-sort__icon" [ngClass]="sortIcon('produtoId')" aria-hidden="true"></i>
              </th>
              <th scope="col" class="col-sort" (click)="toggleSort('moldeId')" [attr.aria-sort]="ariaSort('moldeId')" title="Ordenar por Molde">
                <span class="col-sort__label">Molde</span>
                <i class="col-sort__icon" [ngClass]="sortIcon('moldeId')" aria-hidden="true"></i>
              </th>
              <th scope="col" class="col-sort" (click)="toggleSort('maquinaId')" [attr.aria-sort]="ariaSort('maquinaId')" title="Ordenar por Máquina">
                <span class="col-sort__label">Máquina</span>
                <i class="col-sort__icon" [ngClass]="sortIcon('maquinaId')" aria-hidden="true"></i>
              </th>
              <th scope="col" class="col-sort" (click)="toggleSort('tempoCiclo')" [attr.aria-sort]="ariaSort('tempoCiclo')" title="Ordenar por Ciclo (s)">
                <span class="col-sort__label">Ciclo (s)</span>
                <i class="col-sort__icon" [ngClass]="sortIcon('tempoCiclo')" aria-hidden="true"></i>
              </th>
              <th scope="col" class="col-sort" (click)="toggleSort('temperatura')" [attr.aria-sort]="ariaSort('temperatura')" title="Ordenar por Temp (°C)">
                <span class="col-sort__label">Temp (°C)</span>
                <i class="col-sort__icon" [ngClass]="sortIcon('temperatura')" aria-hidden="true"></i>
              </th>
              <th scope="col" class="col-sort" (click)="toggleSort('pressao')" [attr.aria-sort]="ariaSort('pressao')" title="Ordenar por Pressão (bar)">
                <span class="col-sort__label">Pressão (bar)</span>
                <i class="col-sort__icon" [ngClass]="sortIcon('pressao')" aria-hidden="true"></i>
              </th>
              <th scope="col" class="col-sort" (click)="toggleSort('velocidadeInjecao')" [attr.aria-sort]="ariaSort('velocidadeInjecao')" title="Ordenar por Injeção">
                <span class="col-sort__label">Injeção</span>
                <i class="col-sort__icon" [ngClass]="sortIcon('velocidadeInjecao')" aria-hidden="true"></i>
              </th>
              <th scope="col" class="col-sort" (click)="toggleSort('atualizadoEm')" [attr.aria-sort]="ariaSort('atualizadoEm')" title="Ordenar por Atualizado">
                <span class="col-sort__label">Atualizado</span>
                <i class="col-sort__icon" [ngClass]="sortIcon('atualizadoEm')" aria-hidden="true"></i>
              </th>
              <th scope="col" style="width: 120px">Ações</th>
            </tr>
          </ng-template>
          <ng-template #body let-parametro>
            <tr>
              <td>{{ produtoLabel(parametro.produtoId) }}</td>
              <td>{{ moldeLabel(parametro.moldeId) }}</td>
              <td>{{ maquinaLabel(parametro.maquinaId) }}</td>
              <td>{{ parametro.tempoCiclo }}</td>
              <td>{{ parametro.temperatura }}</td>
              <td>{{ parametro.pressao }}</td>
              <td>{{ parametro.velocidadeInjecao }}</td>
              <td>{{ parametro.atualizadoEm | date: 'dd/MM/yyyy' }}</td>
              <td>
                <div class="actions">
                  <p-button icon="pi pi-pencil" [attr.aria-label]="'Editar ' + ('#' + parametro.id)" [text]="true" severity="secondary" (onClick)="edit(parametro)" />
                  <p-button icon="pi pi-trash" [attr.aria-label]="'Excluir ' + ('#' + parametro.id)" [text]="true" severity="danger" (onClick)="confirmDelete(parametro)" />
                </div>
              </td>
            </tr>
          </ng-template>
          <ng-template #emptymessage>
            <tr>
              <td colspan="9">{{ emptyLabel() }}</td>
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
export class ParametrosListPage implements OnInit {
  private readonly service = inject(ParametroProducaoFakeService);
  private readonly produtoService = inject(ProdutoFakeService);
  private readonly moldeService = inject(MoldeFakeService);
  private readonly maquinaService = inject(MaquinaFakeService);
  private readonly router = inject(Router);
  private readonly messageService = inject(MessageService);
  private readonly confirmationService = inject(ConfirmationService);

  readonly parametros = signal<ParametroProducao[]>([]);
  readonly state = signal<TableState>('loading');
  readonly search = signal('');

  readonly filtered = computed(() => {
    const term = this.search().trim().toLowerCase();
    if (!term) return this.parametros();
    return this.parametros().filter((p) =>
      [this.produtoLabel(p.produtoId), this.moldeLabel(p.moldeId), this.maquinaLabel(p.maquinaId)].some((f) =>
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
        case 'produtoId':
          return this.produtoLabel(r['produtoId']);
        case 'moldeId':
          return this.moldeLabel(r['moldeId']);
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


  readonly itemsAll = this.parametros;

  readonly stats = computed(() => {
    const all = this.itemsAll();
    const shown = this.filtered();
    const produtos = new Set(all.map((p) => p.produtoId)).size;
    const maquinas = new Set(all.map((p) => p.maquinaId)).size;
    const moldes = new Set(all.map((p) => p.moldeId)).size;
    return [
      { label: 'Total', value: all.length, icon: 'pi pi-database' },
      { label: 'Exibindo', value: shown.length, icon: 'pi pi-filter' },
      { label: 'Produtos', value: produtos, tone: 'info' as const, icon: 'pi pi-box' },
      { label: 'Moldes', value: moldes, tone: 'warn' as const, icon: 'pi pi-objects-column' },
      { label: 'Máquinas', value: maquinas, tone: 'success' as const, icon: 'pi pi-cog' },
    ];
  });

  async ngOnInit(): Promise<void> {
    await Promise.all([
      this.produtoService.getAll(),
      this.moldeService.getAll(),
      this.maquinaService.getAll(),
    ]);
    await this.load();
  }

  async load(): Promise<void> {
    this.state.set('loading');
    try {
      const data = await this.service.getAll();
      this.parametros.set(data);
      this.state.set(data.length ? 'ready' : 'empty');
    } catch {
      this.state.set('error');
    }
  }

  produtoLabel(id: number): string {
    const p = this.produtoService.list().find((x) => x.id === id);
    return p ? `${p.codigo} — ${p.descricao}` : `#${id}`;
  }

  moldeLabel(id: number): string {
    const m = this.moldeService.list().find((x) => x.id === id);
    return m ? m.codigo : `#${id}`;
  }

  maquinaLabel(id: number): string {
    const m = this.maquinaService.list().find((x) => x.id === id);
    return m ? m.identificacao : `#${id}`;
  }

  clearFilters(): void {
    this.search.set('');
  }

  emptyLabel(): string {
    return this.search() ? 'Nenhum resultado para a busca' : 'Nenhum parâmetro cadastrado';
  }

  goToNew(): void {
    void this.router.navigate(['/parametros/novo']);
  }

  edit(parametro: ParametroProducao): void {
    void this.router.navigate(['/parametros', parametro.id]);
  }

  confirmDelete(parametro: ParametroProducao): void {
    this.confirmationService.confirm({
      message: `Excluir os parâmetros de "${this.produtoLabel(parametro.produtoId)}"?`,
      header: 'Confirmar exclusão',
      icon: 'pi pi-exclamation-triangle',
      acceptButtonProps: { label: 'Excluir', severity: 'danger' },
      rejectButtonProps: { label: 'Cancelar', severity: 'secondary', text: true },
      accept: async () => {
        try {
          await this.service.remove(parametro.id);
          this.messageService.add({ severity: 'success', summary: 'Excluído', detail: 'Parâmetro removido.' });
          await this.load();
        } catch {
          this.messageService.add({ severity: 'error', summary: 'Erro', detail: 'Não foi possível excluir.' });
        }
      },
    });
  }
}
