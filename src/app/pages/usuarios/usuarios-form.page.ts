import { ChangeDetectionStrategy, Component, OnInit, computed, inject, signal  } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { MessageService } from 'primeng/api';
import { ButtonModule } from 'primeng/button';
import { SkeletonModule } from 'primeng/skeleton';
import { InputTextModule } from 'primeng/inputtext';
import { SelectModule } from 'primeng/select';
import { FormsModule, ReactiveFormsModule, NonNullableFormBuilder, Validators } from '@angular/forms';
import { PerfilUsuario, StatusUsuario, Usuario } from '../../core/models';
import { UsuarioFakeService } from '../../core/fake/usuario.fake';
import { FormAsideComponent } from '../../shared/components/form-aside/form-aside';
import { PageHeader } from '../../shared/components/page-header/page-header';

@Component({
  selector: 'app-usuarios-form',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SkeletonModule, FormAsideComponent, PageHeader, FormsModule, ReactiveFormsModule, InputTextModule, SelectModule, ButtonModule, RouterLink],
  template: `
    <div class="bento">
      <app-page-header
        class="bento__header"
      [title]="isEdit() ? 'Editar usuário' : 'Novo usuário'"
      subtitle="Dados de acesso ao sistema"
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
            <label for="nome">Nome *</label>
            <input pInputText id="nome" formControlName="nome" placeholder="Nome completo" [attr.aria-invalid]="fieldInvalid('nome') ? true : null" [attr.aria-describedby]="fieldInvalid('nome') ? 'nome-error' : null" aria-required="true" />
            @if (fieldInvalid('nome')) {
              <small class="error" id="nome-error" role="alert">Nome é obrigatório.</small>
            }
          </div>

          <div class="field">
            <label for="email">E-mail *</label>
            <input pInputText id="email" formControlName="email" placeholder="email@makko.com" [attr.aria-invalid]="fieldInvalid('email') ? true : null" [attr.aria-describedby]="fieldInvalid('email') ? 'email-error' : null" aria-required="true" />
            @if (fieldInvalid('email')) {
              <small class="error" id="email-error" role="alert">Informe um e-mail válido.</small>
            }
          </div>

          <div class="field">
            <label for="perfil">Perfil *</label>
            <p-select
              inputId="perfil"
              formControlName="perfil"
              [options]="perfis"
              optionLabel="label"
              optionValue="value"
              placeholder="Selecione"
              [attr.aria-invalid]="fieldInvalid('perfil') ? true : null"
              [attr.aria-describedby]="fieldInvalid('perfil') ? 'perfil-error' : null"
              aria-required="true"
            />
            @if (fieldInvalid('perfil')) {
              <small class="error" id="perfil-error" role="alert">Perfil é obrigatório.</small>
            }
          </div>

          <div class="field">
            <label for="status">Status *</label>
            <p-select
              inputId="status"
              formControlName="status"
              [options]="statuses"
              optionLabel="label"
              optionValue="value"
              placeholder="Selecione"
              aria-required="true"
            />
          </div>

          <div class="form-actions">
            <p-button label="Cancelar" severity="secondary" [text]="true" routerLink="/usuarios" />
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
export class UsuariosFormPage implements OnInit {
  private readonly service = inject(UsuarioFakeService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly messageService = inject(MessageService);

  readonly isEdit = signal(false);
  readonly saving = signal(false);
  readonly loading = signal(false);

  readonly breadcrumbs = computed(() => [
    { label: 'Início', routerLink: '/' },
    { label: 'Usuários', routerLink: '/usuarios' },
    { label: this.isEdit() ? 'Editar' : 'Novo' },
  ]);


  readonly perfis: { label: string; value: PerfilUsuario }[] = [
    { label: 'Admin', value: 'Admin' },
    { label: 'Integrante', value: 'Integrante' },
  ];

  readonly statuses: { label: string; value: StatusUsuario }[] = [
    { label: 'Ativo', value: 'ativo' },
    { label: 'Inativo', value: 'inativo' },
  ];

  readonly asideTips: string[] = [
    'E-mail deve ser único e válido para acesso ao sistema.',
    'Perfil Admin gerencia cadastros e parâmetros.',
    'Perfil Integrante opera listas e apontamentos.',
    'Usuário inativo perde acesso imediatamente.',
  ];

  readonly form = this.fb.group({
    nome: ['', [Validators.required, Validators.minLength(2)]],
    email: ['', [Validators.required, Validators.email]],
    perfil: ['Integrante' as PerfilUsuario, Validators.required],
    status: ['ativo' as StatusUsuario, Validators.required],
  });

  private editId?: number;

  async ngOnInit(): Promise<void> {
    const idParam = this.route.snapshot.paramMap.get('id');
    if (idParam && idParam !== 'novo') {
      this.editId = Number(idParam);
      this.isEdit.set(true);
      this.loading.set(true);
      try {
              const user = await this.service.getById(this.editId);
      if (!user) {
        this.messageService.add({ severity: 'warn', summary: 'Não encontrado', detail: 'Usuário não existe.' });
        void this.router.navigate(['/usuarios']);
        return;
      }
      this.form.patchValue({
        nome: user.nome,
        email: user.email,
        perfil: user.perfil,
        status: user.status,
      });

      } finally {
        this.loading.set(false);
      }
    }
  }

  fieldInvalid(name: 'nome' | 'email' | 'perfil'): boolean {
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
        this.messageService.add({ severity: 'success', summary: 'Salvo', detail: 'Usuário atualizado.' });
      } else {
        await this.service.create(value);
        this.messageService.add({ severity: 'success', summary: 'Salvo', detail: 'Usuário criado.' });
      }
      void this.router.navigate(['/usuarios']);
    } catch {
      this.messageService.add({ severity: 'error', summary: 'Erro', detail: 'Não foi possível salvar.' });
    } finally {
      this.saving.set(false);
    }
  }
}
