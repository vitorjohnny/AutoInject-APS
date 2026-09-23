import { ChangeDetectionStrategy, Component, OnInit, computed, inject, signal  } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { MessageService } from 'primeng/api';
import { ButtonModule } from 'primeng/button';
import { SkeletonModule } from 'primeng/skeleton';
import { InputNumberModule } from 'primeng/inputnumber';
import { InputTextModule } from 'primeng/inputtext';
import { SelectModule } from 'primeng/select';
import { TextareaModule } from 'primeng/textarea';
import { DatePickerModule } from 'primeng/datepicker';
import { FormsModule, ReactiveFormsModule, NonNullableFormBuilder, Validators } from '@angular/forms';
import { OrdemProducao, PrioridadeOrdem, StatusOrdem } from '../../core/models';
import { OrdemProducaoFakeService } from '../../core/fake/ordem-producao.fake';
import { ProdutoFakeService } from '../../core/fake/produto.fake';
import { ClienteFakeService } from '../../core/fake/cliente.fake';
import { FormAsideComponent } from '../../shared/components/form-aside/form-aside';
import { PageHeader } from '../../shared/components/page-header/page-header';

@Component({
  selector: 'app-ordens-form',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SkeletonModule, FormAsideComponent, PageHeader, FormsModule, ReactiveFormsModule, InputTextModule, InputNumberModule, SelectModule, TextareaModule, DatePickerModule, ButtonModule, RouterLink],
  template: `
    <div class="bento">
      <app-page-header
        class="bento__header"
      [title]="isEdit() ? 'Editar ordem' : 'Nova ordem de produção'"
      subtitle="Produto, quantidade, prazo e prioridade"
      [breadcrumbs]="breadcrumbs()"
    />

    <div class="panel bento__main">
            @if (loading()) {
        <div class="form-loading" aria-busy="true" role="status">
          <span class="sr-only">Carregando registro…</span>
          <p-skeleton styleClass="mb-2" />
          <p-skeleton styleClass="mb-2" width="60%" />
          <p-skeleton styleClass="mb-2" width="80%" />
          <p-skeleton styleClass="mb-2" width="40%" />
        </div>
      } @else {
      <div class="form-layout">
        <form [formGroup]="form" (ngSubmit)="save()" class="form-grid">
          <div class="field">
            <label for="numero">Número *</label>
            <input pInputText id="numero" formControlName="numero" placeholder="OP-0000" [attr.aria-invalid]="fieldInvalid('numero') ? true : null" [attr.aria-describedby]="fieldInvalid('numero') ? 'numero-error' : null" aria-required="true" />
            @if (fieldInvalid('numero')) {
              <small class="error" id="numero-error" role="alert">Número é obrigatório.</small>
            }
          </div>

          <div class="field">
            <label for="produtoId">Produto *</label>
            <p-select
              inputId="produtoId"
              formControlName="produtoId"
              [options]="produtos()"
              optionLabel="label"
              optionValue="value"
              placeholder="Selecione"
              [attr.aria-invalid]="fieldInvalid('produtoId') ? true : null"
              [attr.aria-describedby]="fieldInvalid('produtoId') ? 'produtoId-error' : null"
              aria-required="true"
            />
            @if (fieldInvalid('produtoId')) {
              <small class="error" id="produtoId-error" role="alert">Produto é obrigatório.</small>
            }
          </div>

          <div class="field">
            <label for="clienteId">Cliente</label>
            <p-select
              inputId="clienteId"
              formControlName="clienteId"
              [options]="clientes()"
              optionLabel="label"
              optionValue="value"
              placeholder="Opcional"
              showClear
            />
          </div>

          <div class="field">
            <label for="quantidade">Quantidade *</label>
            <p-inputnumber inputId="quantidade" formControlName="quantidade" [min]="1" [useGrouping]="true" [attr.aria-invalid]="fieldInvalid('quantidade') ? true : null" [attr.aria-describedby]="fieldInvalid('quantidade') ? 'quantidade-error' : null" aria-required="true" />
            @if (fieldInvalid('quantidade')) {
              <small class="error" id="quantidade-error" role="alert">Quantidade é obrigatória.</small>
            }
          </div>

          <div class="field">
            <label for="prazo">Prazo *</label>
            <p-datepicker
              inputId="prazo"
              formControlName="prazo"
              dateFormat="dd/mm/yy"
              [showIcon]="true"
              [readonlyInput]="true"
              [attr.aria-invalid]="fieldInvalid('prazo') ? true : null"
              [attr.aria-describedby]="fieldInvalid('prazo') ? 'prazo-error' : null"
              aria-required="true"
            />
            @if (fieldInvalid('prazo')) {
              <small class="error" id="prazo-error" role="alert">Prazo é obrigatório.</small>
            }
          </div>

          <div class="field">
            <label for="prioridade">Prioridade *</label>
            <p-select
              inputId="prioridade"
              formControlName="prioridade"
              [options]="prioridades"
              optionLabel="label"
              optionValue="value"
              aria-required="true"
            />
          </div>

          <div class="field">
            <label for="status">Status *</label>
            <p-select
              inputId="status"
              formControlName="status"
              [options]="statuses"
              optionLabel="label"
              optionValue="value"
              aria-required="true"
            />
          </div>

          <div class="field field--full">
            <label for="observacoes">Observações</label>
            <textarea pTextarea id="observacoes" formControlName="observacoes" rows="3"></textarea>
          </div>

          <div class="form-actions">
            <p-button label="Cancelar" severity="secondary" [text]="true" routerLink="/ordens" />
            <p-button label="Salvar" icon="pi pi-check" type="submit" [loading]="saving()" />
          </div>
        </form>
      </div>
      }
      </div>

      <div class="bento__side">
        <app-form-aside [tips]="asideTips" />
      </div>
    </div>
`,
  styles: `
    .form-loading {
      display: flex;
      flex-direction: column;
      gap: 12px;
      padding: 8px 0;
    }

    .panel {
      padding: 24px;
    }


    .form-layout {
      display: block;
    }

    .form-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 16px;
    }

    .field {
      display: flex;
      flex-direction: column;
      gap: 6px;
    }

    .field--full {
      grid-column: 1 / -1;
    }

    label {
      font-size: 13px;
      color: var(--makko-text-secondary);
    }

    .error {
      color: var(--makko-danger);
      font-size: 12px;
    }

    .form-actions {
      grid-column: 1 / -1;
      display: flex;
      justify-content: flex-end;
      gap: 8px;
      margin-top: 8px;
    }

    @media (max-width: 640px) {
      .form-actions {
        flex-direction: column-reverse;
      }

      .form-actions ::ng-deep .p-button {
        width: 100%;
      }
    }

    @media (max-width: 640px) {
      .form-grid {
        grid-template-columns: 1fr;
      }
    }
  `,
})
export class OrdensFormPage implements OnInit {
  private readonly service = inject(OrdemProducaoFakeService);
  private readonly produtoService = inject(ProdutoFakeService);
  private readonly clienteService = inject(ClienteFakeService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly messageService = inject(MessageService);

  readonly isEdit = signal(false);
  readonly saving = signal(false);
  readonly loading = signal(false);

  readonly breadcrumbs = computed(() => [
    { label: 'Início', routerLink: '/' },
    { label: 'Ordens', routerLink: '/ordens' },
    { label: this.isEdit() ? 'Editar' : 'Novo' },
  ]);


  readonly produtos = signal<{ label: string; value: number }[]>([]);
  readonly clientes = signal<{ label: string; value: number }[]>([]);

  readonly prioridades: { label: string; value: PrioridadeOrdem }[] = [
    { label: 'Baixa', value: 'baixa' },
    { label: 'Média', value: 'media' },
    { label: 'Alta', value: 'alta' },
  ];

  readonly statuses: { label: string; value: StatusOrdem }[] = [
    { label: 'Pendente', value: 'pendente' },
    { label: 'Em produção', value: 'em_producao' },
    { label: 'Concluída', value: 'concluida' },
    { label: 'Cancelada', value: 'cancelada' },
  ];

  readonly asideTips: string[] = [
    'Número da OP é único no sistema.',
    'Prioridade alta sobe na fila de planejamento.',
    'Prazo alimenta os alertas de atraso.',
    'Observações ficam visíveis para o chão de fábrica.',
  ];

  readonly form = this.fb.group({
    numero: ['', Validators.required],
    produtoId: [0, [Validators.required, Validators.min(1)]],
    clienteId: [null as number | null],
    quantidade: [1, [Validators.required, Validators.min(1)]],
    prazo: [new Date() as Date, Validators.required],
    prioridade: ['media' as PrioridadeOrdem, Validators.required],
    status: ['pendente' as StatusOrdem, Validators.required],
    observacoes: [''],
  });

  private editId?: number;

  async ngOnInit(): Promise<void> {
    const [produtos, clientes] = await Promise.all([
      this.produtoService.getAll(),
      this.clienteService.getAll(),
    ]);
    this.produtos.set(produtos.map((p) => ({ label: `${p.codigo} — ${p.descricao}`, value: p.id })));
    this.clientes.set(clientes.map((c) => ({ label: c.nome, value: c.id })));

    const idParam = this.route.snapshot.paramMap.get('id');
    if (idParam && idParam !== 'novo') {
      this.editId = Number(idParam);
      this.isEdit.set(true);
      this.loading.set(true);
      try {
              const ordem = await this.service.getById(this.editId);
      if (!ordem) {
        this.messageService.add({ severity: 'warn', summary: 'Não encontrada', detail: 'Ordem não existe.' });
        void this.router.navigate(['/ordens']);
        return;
      }
      const { id: _id, prazo, ...rest } = ordem;
      this.form.patchValue({
        ...rest,
        prazo: prazo instanceof Date ? prazo : new Date(prazo),
      });

      } finally {
        this.loading.set(false);
      }
    }
  }

  fieldInvalid(name: 'numero' | 'produtoId' | 'quantidade' | 'prazo'): boolean {
    const control = this.form.controls[name];
    return control.invalid && (control.dirty || control.touched);
  }

  async save(): Promise<void> {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.saving.set(true);
    try {
      const value = this.form.getRawValue();
      const payload: Omit<OrdemProducao, 'id'> = {
        ...value,
        clienteId: value.clienteId ?? undefined,
        observacoes: value.observacoes || undefined,
      };
      if (this.editId != null) {
        await this.service.update(this.editId, payload);
        this.messageService.add({ severity: 'success', summary: 'Salva', detail: 'Ordem atualizada.' });
      } else {
        await this.service.create(payload);
        this.messageService.add({ severity: 'success', summary: 'Salva', detail: 'Ordem criada.' });
      }
      void this.router.navigate(['/ordens']);
    } catch {
      this.messageService.add({ severity: 'error', summary: 'Erro', detail: 'Não foi possível salvar.' });
    } finally {
      this.saving.set(false);
    }
  }
}
