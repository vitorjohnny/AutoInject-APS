import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, OnInit, computed, inject, signal  } from '@angular/core';
import { Router } from '@angular/router';
import { ConfirmationService, MessageService } from 'primeng/api';
import { ButtonModule } from 'primeng/button';
import { TableModule } from 'primeng/table';
import { Usuario } from '../../core/models';
import { UsuarioFakeService } from '../../core/fake/usuario.fake';
import { PageHeader } from '../../shared/components/page-header/page-header';
import { StatusTag, statusOptions, TONE_MAP } from '../../shared/components/status-tag/status-tag';
import { TableStateComponent, TableState } from '../../shared/components/table-state/table-state';
import { ListToolbarComponent } from '../../shared/components/list-toolbar/list-toolbar';
import { StatStripComponent } from '../../shared/components/stat-strip/stat-strip';
import { SortOrder, ariaSortValue, compareSortValues, nextSortOrder, sortIconClass } from '../../shared/table-sort';

@Component({
  selector: 'app-usuarios-list',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule, StatStripComponent, PageHeader, TableStateComponent, StatusTag, ListToolbarComponent, TableModule, ButtonModule],
  template: `
    <div class="bento">
      <app-page-header
        class="bento__header"
        title="Usuários"
        subtitle="Gerencie quem tem acesso ao sistema"
        actionLabel="Novo"
        (action)="goToNew()"
      />

      <div class="bento__side">
        <app-stat-strip [items]="stats()" label="Resumo da lista" />
      </div>

      <div class="panel bento__main">
        <app-list-toolbar
          placeholder="Buscar por nome, e-mail ou perfil..."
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
              <th scope="col" class="col-sort" (click)="toggleSort('nome')" [attr.aria-sort]="ariaSort('nome')" title="Ordenar por Nome">
                <span class="col-sort__label">Nome</span>
                <i class="col-sort__icon" [ngClass]="sortIcon('nome')" aria-hidden="true"></i>
              </th>
              <th scope="col" class="col-sort" (click)="toggleSort('email')" [attr.aria-sort]="ariaSort('email')" title="Ordenar por E-mail">
                <span class="col-sort__label">E-mail</span>
                <i class="col-sort__icon" [ngClass]="sortIcon('email')" aria-hidden="true"></i>
              </th>
              <th scope="col" class="col-sort" (click)="toggleSort('perfil')" [attr.aria-sort]="ariaSort('perfil')" title="Ordenar por Perfil">
                <span class="col-sort__label">Perfil</span>
                <i class="col-sort__icon" [ngClass]="sortIcon('perfil')" aria-hidden="true"></i>
              </th>
              <th scope="col" class="col-sort" (click)="toggleSort('status')" [attr.aria-sort]="ariaSort('status')" title="Ordenar por Status">
                <span class="col-sort__label">Status</span>
                <i class="col-sort__icon" [ngClass]="sortIcon('status')" aria-hidden="true"></i>
              </th>
              <th scope="col" style="width: 120px">Ações</th>
            </tr>
            </ng-template>
            <ng-template #body let-usuario>
              <tr>
                <td>{{ usuario.nome }}</td>
                <td>{{ usuario.email }}</td>
                <td>{{ usuario.perfil }}</td>
                <td><app-status-tag [status]="usuario.status" /></td>
                <td>
                  <div class="actions">
                    <p-button icon="pi pi-pencil" [attr.aria-label]="'Editar ' + (usuario.nome)" [text]="true" severity="secondary" (onClick)="edit(usuario)" />
                    <p-button icon="pi pi-trash" [attr.aria-label]="'Excluir ' + (usuario.nome)" [text]="true" severity="danger" (onClick)="confirmDelete(usuario)" />
                  </div>
                </td>
              </tr>
            </ng-template>
            <ng-template #emptymessage>
              <tr>
                <td colspan="5">{{ emptyLabel() }}</td>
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
export class UsuariosListPage implements OnInit {
  private readonly service = inject(UsuarioFakeService);
  private readonly router = inject(Router);
  private readonly messageService = inject(MessageService);
  private readonly confirmationService = inject(ConfirmationService);

  readonly usuarios = signal<Usuario[]>([]);
  readonly state = signal<TableState>('loading');
  readonly search = signal('');
  readonly statusFilter = signal<string | null>(null);
  readonly statusOptions = statusOptions(['ativo', 'inativo']);

  readonly filtered = computed(() => {
    const term = this.search().trim().toLowerCase();
    const status = this.statusFilter();
    return this.usuarios().filter((u) => {
      if (status && u.status !== status) return false;
      if (!term) return true;
      return [u.nome, u.email, u.perfil].some((f) => f.toLowerCase().includes(term));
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


  readonly itemsAll = this.usuarios;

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
      this.usuarios.set(data);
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
    return this.search() || this.statusFilter() ? 'Nenhum resultado para os filtros' : 'Nenhum registro cadastrado';
  }

  goToNew(): void {
    void this.router.navigate(['/usuarios/novo']);
  }

  edit(usuario: Usuario): void {
    void this.router.navigate(['/usuarios', usuario.id]);
  }

  confirmDelete(usuario: Usuario): void {
    this.confirmationService.confirm({
      message: `Excluir o usuário "${usuario.nome}"?`,
      header: 'Confirmar exclusão',
      icon: 'pi pi-exclamation-triangle',
      acceptButtonProps: { label: 'Excluir', severity: 'danger' },
      rejectButtonProps: { label: 'Cancelar', severity: 'secondary', text: true },
      accept: async () => {
        try {
          await this.service.remove(usuario.id);
          this.messageService.add({ severity: 'success', summary: 'Excluído', detail: 'Usuário removido.' });
          await this.load();
        } catch {
          this.messageService.add({ severity: 'error', summary: 'Erro', detail: 'Não foi possível excluir.' });
        }
      },
    });
  }
}
