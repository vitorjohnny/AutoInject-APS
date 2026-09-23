import { ChangeDetectionStrategy, Component, OnInit, computed, inject, signal  } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { MessageService } from 'primeng/api';
import { ButtonModule } from 'primeng/button';
import { SkeletonModule } from 'primeng/skeleton';
import { InputTextModule } from 'primeng/inputtext';
import { SelectModule } from 'primeng/select';
import { FormsModule, ReactiveFormsModule, NonNullableFormBuilder, Validators } from '@angular/forms';
import { Cliente, StatusCadastro } from '../../core/models';
import { ClienteFakeService } from '../../core/fake/cliente.fake';
import { FormAsideComponent } from '../../shared/components/form-aside/form-aside';
import { PageHeader } from '../../shared/components/page-header/page-header';

const UFS = [
  'AC','AL','AP','AM','BA','CE','DF','ES','GO','MA','MT','MS','MG',
  'PA','PB','PR','PE','PI','RJ','RN','RS','RO','RR','SC','SP','SE','TO',
];

@Component({
  selector: 'app-clientes-form',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SkeletonModule, FormAsideComponent, PageHeader, FormsModule, ReactiveFormsModule, InputTextModule, SelectModule, ButtonModule, RouterLink],
  template: `
    <div class="bento">
      <app-page-header
        class="bento__header"
      [title]="isEdit() ? 'Editar cliente' : 'Novo cliente'"
      subtitle="Cadastro e endereço do cliente"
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
          <div class="field field--full">
            <label for="nome">Nome / Razão social *</label>
            <input pInputText id="nome" formControlName="nome" [attr.aria-invalid]="fieldInvalid('nome') ? true : null" [attr.aria-describedby]="fieldInvalid('nome') ? 'nome-error' : null" aria-required="true" />
            @if (fieldInvalid('nome')) {
              <small class="error" id="nome-error" role="alert">Nome é obrigatório.</small>
            }
          </div>

          <div class="field">
            <label for="documento">CPF / CNPJ *</label>
            <input pInputText id="documento" formControlName="documento" placeholder="00.000.000/0000-00" [attr.aria-invalid]="fieldInvalid('documento') ? true : null" [attr.aria-describedby]="fieldInvalid('documento') ? 'documento-error' : null" aria-required="true" />
            @if (fieldInvalid('documento')) {
              <small class="error" id="documento-error" role="alert">Documento é obrigatório.</small>
            }
          </div>

          <div class="field">
            <label for="email">E-mail</label>
            <input pInputText id="email" formControlName="email" [attr.aria-invalid]="fieldInvalid('email') ? true : null" [attr.aria-describedby]="fieldInvalid('email') ? 'email-error' : null" />
            @if (fieldInvalid('email')) {
              <small class="error" id="email-error" role="alert">E-mail inválido.</small>
            }
          </div>

          <div class="field">
            <label for="telefone">Telefone</label>
            <input pInputText id="telefone" formControlName="telefone" />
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

          <div class="field">
            <label for="cep">CEP</label>
            <input pInputText id="cep" formControlName="cep" />
          </div>

          <div class="field field--grow">
            <label for="logradouro">Logradouro</label>
            <input pInputText id="logradouro" formControlName="logradouro" />
          </div>

          <div class="field field--narrow">
            <label for="numero">Número</label>
            <input pInputText id="numero" formControlName="numero" />
          </div>

          <div class="field">
            <label for="complemento">Complemento</label>
            <input pInputText id="complemento" formControlName="complemento" />
          </div>

          <div class="field">
            <label for="bairro">Bairro</label>
            <input pInputText id="bairro" formControlName="bairro" />
          </div>

          <div class="field field--grow">
            <label for="cidade">Cidade</label>
            <input pInputText id="cidade" formControlName="cidade" />
          </div>

          <div class="field field--narrow">
            <label for="uf">UF</label>
            <p-select inputId="uf" formControlName="uf" [options]="ufs" placeholder="UF" />
          </div>

          <div class="form-actions">
            <p-button label="Cancelar" severity="secondary" [text]="true" routerLink="/clientes" />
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
      grid-template-columns: 2fr 1fr 1fr;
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

    .field--grow {
      grid-column: span 2;
    }

    .field--narrow {
      max-width: 120px;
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

      .field--grow,
      .field--narrow {
        grid-column: auto;
        max-width: none;
      }
    }
  `,
})
export class ClientesFormPage implements OnInit {
  private readonly service = inject(ClienteFakeService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly messageService = inject(MessageService);

  readonly isEdit = signal(false);
  readonly saving = signal(false);
  readonly loading = signal(false);

  readonly breadcrumbs = computed(() => [
    { label: 'Início', routerLink: '/' },
    { label: 'Clientes', routerLink: '/clientes' },
    { label: this.isEdit() ? 'Editar' : 'Novo' },
  ]);

  readonly ufs = UFS;

  readonly statuses: { label: string; value: StatusCadastro }[] = [
    { label: 'Ativo', value: 'ativo' },
    { label: 'Inativo', value: 'inativo' },
  ];

  readonly asideTips: string[] = [
    'Documento deve conter apenas números (CPF/CNPJ).',
    'Cidade e UF são usadas no filtro de listagem.',
    'Clientes inativos deixam de aparecer em novos vínculos.',
    'Telefone aceita DDD + número, com ou sem máscara.',
  ];

  readonly form = this.fb.group({
    nome: ['', Validators.required],
    documento: ['', Validators.required],
    email: ['', Validators.email],
    telefone: [''],
    cep: [''],
    logradouro: [''],
    numero: [''],
    complemento: [''],
    bairro: [''],
    cidade: [''],
    uf: [''],
    status: ['ativo' as StatusCadastro, Validators.required],
  });

  private editId?: number;

  async ngOnInit(): Promise<void> {
    const idParam = this.route.snapshot.paramMap.get('id');
    if (idParam && idParam !== 'novo') {
      this.editId = Number(idParam);
      this.isEdit.set(true);
      this.loading.set(true);
      try {
              const cliente = await this.service.getById(this.editId);
      if (!cliente) {
        this.messageService.add({ severity: 'warn', summary: 'Não encontrado', detail: 'Cliente não existe.' });
        void this.router.navigate(['/clientes']);
        return;
      }
      const { id: _id, ...rest } = cliente;
      this.form.patchValue(rest);
      } finally {
        this.loading.set(false);
      }
    }
  }

  fieldInvalid(name: 'nome' | 'documento' | 'email'): boolean {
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
      if (this.editId != null) {
        await this.service.update(this.editId, value);
        this.messageService.add({ severity: 'success', summary: 'Salvo', detail: 'Cliente atualizado.' });
      } else {
        await this.service.create(value);
        this.messageService.add({ severity: 'success', summary: 'Salvo', detail: 'Cliente criado.' });
      }
      void this.router.navigate(['/clientes']);
    } catch {
      this.messageService.add({ severity: 'error', summary: 'Erro', detail: 'Não foi possível salvar.' });
    } finally {
      this.saving.set(false);
    }
  }
}
