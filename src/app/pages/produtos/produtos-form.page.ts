import { ChangeDetectionStrategy, Component, OnInit, computed, inject, signal  } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { MessageService } from 'primeng/api';
import { ButtonModule } from 'primeng/button';
import { SkeletonModule } from 'primeng/skeleton';
import { InputNumberModule } from 'primeng/inputnumber';
import { InputTextModule } from 'primeng/inputtext';
import { SelectModule } from 'primeng/select';
import { FormsModule, ReactiveFormsModule, NonNullableFormBuilder, Validators } from '@angular/forms';
import { Produto, StatusCadastro } from '../../core/models';
import { ProdutoFakeService } from '../../core/fake/produto.fake';
import { MoldeFakeService } from '../../core/fake/molde.fake';
import { FormAsideComponent } from '../../shared/components/form-aside/form-aside';
import { PageHeader } from '../../shared/components/page-header/page-header';

@Component({
  selector: 'app-produtos-form',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SkeletonModule, FormAsideComponent, PageHeader, FormsModule, ReactiveFormsModule, InputTextModule, InputNumberModule, SelectModule, ButtonModule, RouterLink],
  template: `
    <div class="bento">
      <app-page-header
        class="bento__header"
      [title]="isEdit() ? 'Editar produto' : 'Novo produto'"
      subtitle="Identificação, molde e unidade"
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
            <label for="codigo">Código *</label>
            <input pInputText id="codigo" formControlName="codigo" placeholder="PRT-000" [attr.aria-invalid]="fieldInvalid('codigo') ? true : null" [attr.aria-describedby]="fieldInvalid('codigo') ? 'codigo-error' : null" aria-required="true" />
            @if (fieldInvalid('codigo')) {
              <small class="error" id="codigo-error" role="alert">Código é obrigatório.</small>
            }
          </div>

          <div class="field field--full">
            <label for="descricao">Descrição *</label>
            <input pInputText id="descricao" formControlName="descricao" [attr.aria-invalid]="fieldInvalid('descricao') ? true : null" [attr.aria-describedby]="fieldInvalid('descricao') ? 'descricao-error' : null" aria-required="true" />
            @if (fieldInvalid('descricao')) {
              <small class="error" id="descricao-error" role="alert">Descrição é obrigatória.</small>
            }
          </div>

          <div class="field">
            <label for="moldeId">Molde *</label>
            <p-select
              inputId="moldeId"
              formControlName="moldeId"
              [options]="moldes()"
              optionLabel="label"
              optionValue="value"
              placeholder="Selecione"
              [attr.aria-invalid]="fieldInvalid('moldeId') ? true : null"
              [attr.aria-describedby]="fieldInvalid('moldeId') ? 'moldeId-error' : null"
              aria-required="true"
            />
            @if (fieldInvalid('moldeId')) {
              <small class="error" id="moldeId-error" role="alert">Molde é obrigatório.</small>
            }
          </div>

          <div class="field">
            <label for="unidade">Unidade *</label>
            <input pInputText id="unidade" formControlName="unidade" placeholder="un" [attr.aria-invalid]="fieldInvalid('unidade') ? true : null" [attr.aria-describedby]="fieldInvalid('unidade') ? 'unidade-error' : null" aria-required="true" />
            @if (fieldInvalid('unidade')) {
              <small class="error" id="unidade-error" role="alert">Unidade é obrigatória.</small>
            }
          </div>

          <div class="field">
            <label for="peso">Peso (g)</label>
            <p-inputnumber inputId="peso" formControlName="peso" mode="decimal" [minFractionDigits]="1" [maxFractionDigits]="2" />
          </div>

          <div class="field">
            <label for="dimensoes">Dimensões</label>
            <input pInputText id="dimensoes" formControlName="dimensoes" placeholder="100x50x20 mm" />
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

          <div class="form-actions">
            <p-button label="Cancelar" severity="secondary" [text]="true" routerLink="/produtos" />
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
      grid-template-columns: 1fr 1fr 1fr;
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
export class ProdutosFormPage implements OnInit {
  private readonly service = inject(ProdutoFakeService);
  private readonly moldeService = inject(MoldeFakeService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly messageService = inject(MessageService);

  readonly isEdit = signal(false);
  readonly saving = signal(false);
  readonly loading = signal(false);

  readonly breadcrumbs = computed(() => [
    { label: 'Início', routerLink: '/' },
    { label: 'Produtos', routerLink: '/produtos' },
    { label: this.isEdit() ? 'Editar' : 'Novo' },
  ]);


  readonly moldes = signal<{ label: string; value: number }[]>([]);

  readonly statuses: { label: string; value: StatusCadastro }[] = [
    { label: 'Ativo', value: 'ativo' },
    { label: 'Inativo', value: 'inativo' },
  ];

  readonly asideTips: string[] = [
    'Código é a referência usada nas ordens de produção.',
    'Descrição completa aparece nos selects do sistema.',
    'Unidade de medida define a leitura de quantidades.',
    'Produto inativo não entra em novas OPs.',
  ];

  readonly form = this.fb.group({
    codigo: ['', Validators.required],
    descricao: ['', Validators.required],
    moldeId: [0, [Validators.required, Validators.min(1)]],
    unidade: ['un', Validators.required],
    peso: [null as number | null],
    dimensoes: [''],
    status: ['ativo' as StatusCadastro, Validators.required],
  });

  private editId?: number;

  async ngOnInit(): Promise<void> {
    const moldes = await this.moldeService.getAll();
    this.moldes.set(moldes.map((m) => ({ label: m.codigo, value: m.id })));

    const idParam = this.route.snapshot.paramMap.get('id');
    if (idParam && idParam !== 'novo') {
      this.editId = Number(idParam);
      this.isEdit.set(true);
      this.loading.set(true);
      try {
              const produto = await this.service.getById(this.editId);
      if (!produto) {
        this.messageService.add({ severity: 'warn', summary: 'Não encontrado', detail: 'Produto não existe.' });
        void this.router.navigate(['/produtos']);
        return;
      }
      const { id: _id, ...rest } = produto;
      this.form.patchValue(rest);
      } finally {
        this.loading.set(false);
      }
    }
  }

  fieldInvalid(name: 'codigo' | 'descricao' | 'moldeId' | 'unidade'): boolean {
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
      const payload: Omit<Produto, 'id'> = {
        ...value,
        peso: value.peso ?? undefined,
        dimensoes: value.dimensoes || undefined,
      };
      if (this.editId != null) {
        await this.service.update(this.editId, payload);
        this.messageService.add({ severity: 'success', summary: 'Salvo', detail: 'Produto atualizado.' });
      } else {
        await this.service.create(payload);
        this.messageService.add({ severity: 'success', summary: 'Salvo', detail: 'Produto criado.' });
      }
      void this.router.navigate(['/produtos']);
    } catch {
      this.messageService.add({ severity: 'error', summary: 'Erro', detail: 'Não foi possível salvar.' });
    } finally {
      this.saving.set(false);
    }
  }
}
