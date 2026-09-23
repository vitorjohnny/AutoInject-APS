import { ChangeDetectionStrategy, Component, OnInit, computed, inject, signal  } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { MessageService } from 'primeng/api';
import { ButtonModule } from 'primeng/button';
import { SkeletonModule } from 'primeng/skeleton';
import { InputNumberModule } from 'primeng/inputnumber';
import { InputTextModule } from 'primeng/inputtext';
import { MultiSelectModule } from 'primeng/multiselect';
import { SelectModule } from 'primeng/select';
import { FormsModule, ReactiveFormsModule, NonNullableFormBuilder, Validators } from '@angular/forms';
import { Molde, StatusMolde } from '../../core/models';
import { MoldeFakeService } from '../../core/fake/molde.fake';
import { MaquinaFakeService } from '../../core/fake/maquina.fake';
import { FormAsideComponent } from '../../shared/components/form-aside/form-aside';
import { PageHeader } from '../../shared/components/page-header/page-header';

@Component({
  selector: 'app-moldes-form',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SkeletonModule, FormAsideComponent, PageHeader, FormsModule, ReactiveFormsModule, InputTextModule, InputNumberModule, SelectModule, MultiSelectModule, ButtonModule, RouterLink],
  template: `
    <div class="bento">
      <app-page-header
        class="bento__header"
      [title]="isEdit() ? 'Editar molde' : 'Novo molde'"
      subtitle="Cavidades, ciclo e máquinas compatíveis"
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
            <input pInputText id="codigo" formControlName="codigo" placeholder="MLD-000" [attr.aria-invalid]="fieldInvalid('codigo') ? true : null" [attr.aria-describedby]="fieldInvalid('codigo') ? 'codigo-error' : null" aria-required="true" />
            @if (fieldInvalid('codigo')) {
              <small class="error" id="codigo-error" role="alert">Código é obrigatório.</small>
            }
          </div>

          <div class="field">
            <label for="cavidades">Cavidades *</label>
            <p-inputnumber inputId="cavidades" formControlName="cavidades" [min]="1" [useGrouping]="false" [attr.aria-invalid]="fieldInvalid('cavidades') ? true : null" [attr.aria-describedby]="fieldInvalid('cavidades') ? 'cavidades-error' : null" aria-required="true" />
            @if (fieldInvalid('cavidades')) {
              <small class="error" id="cavidades-error" role="alert">Cavidades é obrigatório.</small>
            }
          </div>

          <div class="field">
            <label for="tempoCicloPadrao">Tempo de ciclo (s) *</label>
            <p-inputnumber inputId="tempoCicloPadrao" formControlName="tempoCicloPadrao" [min]="1" [useGrouping]="false" [attr.aria-invalid]="fieldInvalid('tempoCicloPadrao') ? true : null" [attr.aria-describedby]="fieldInvalid('tempoCicloPadrao') ? 'tempoCicloPadrao-error' : null" aria-required="true" />
            @if (fieldInvalid('tempoCicloPadrao')) {
              <small class="error" id="tempoCicloPadrao-error" role="alert">Tempo de ciclo é obrigatório.</small>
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
              aria-required="true"
            />
          </div>

          <div class="field field--full">
            <label for="maquinasCompativeis">Máquinas compatíveis</label>
            <p-multiselect
              inputId="maquinasCompativeis"
              formControlName="maquinasCompativeis"
              [options]="maquinas()"
              optionLabel="label"
              optionValue="value"
              placeholder="Selecione as máquinas"
              filter
            />
          </div>

          <div class="form-actions">
            <p-button label="Cancelar" severity="secondary" [text]="true" routerLink="/moldes" />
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
export class MoldesFormPage implements OnInit {
  private readonly service = inject(MoldeFakeService);
  private readonly maquinaService = inject(MaquinaFakeService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly messageService = inject(MessageService);

  readonly isEdit = signal(false);
  readonly saving = signal(false);
  readonly loading = signal(false);

  readonly breadcrumbs = computed(() => [
    { label: 'Início', routerLink: '/' },
    { label: 'Moldes', routerLink: '/moldes' },
    { label: this.isEdit() ? 'Editar' : 'Novo' },
  ]);


  readonly maquinas = signal<{ label: string; value: number }[]>([]);

  readonly statuses: { label: string; value: StatusMolde }[] = [
    { label: 'Disponível', value: 'disponivel' },
    { label: 'Manutenção', value: 'manutencao' },
  ];

  readonly asideTips: string[] = [
    'Cavidades definem a produção por ciclo do molde.',
    'Tempo de ciclo em segundos alimenta o planejamento.',
    'Vincule as máquinas compatíveis para evitar erros de sequenciamento.',
    'Molde em manutenção some da alocação automática.',
  ];

  readonly form = this.fb.group({
    codigo: ['', Validators.required],
    cavidades: [1, [Validators.required, Validators.min(1)]],
    tempoCicloPadrao: [30, [Validators.required, Validators.min(1)]],
    maquinasCompativeis: [[] as number[]],
    status: ['disponivel' as StatusMolde, Validators.required],
  });

  private editId?: number;

  async ngOnInit(): Promise<void> {
    const maquinas = await this.maquinaService.getAll();
    this.maquinas.set(maquinas.map((m) => ({ label: `${m.identificacao} — ${m.modelo}`, value: m.id })));

    const idParam = this.route.snapshot.paramMap.get('id');
    if (idParam && idParam !== 'novo') {
      this.editId = Number(idParam);
      this.isEdit.set(true);
      this.loading.set(true);
      try {
              const molde = await this.service.getById(this.editId);
      if (!molde) {
        this.messageService.add({ severity: 'warn', summary: 'Não encontrado', detail: 'Molde não existe.' });
        void this.router.navigate(['/moldes']);
        return;
      }
      const { id: _id, ...rest } = molde;
      this.form.patchValue(rest);
      } finally {
        this.loading.set(false);
      }
    }
  }

  fieldInvalid(name: 'codigo' | 'cavidades' | 'tempoCicloPadrao'): boolean {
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
        this.messageService.add({ severity: 'success', summary: 'Salvo', detail: 'Molde atualizado.' });
      } else {
        await this.service.create(value);
        this.messageService.add({ severity: 'success', summary: 'Salvo', detail: 'Molde criado.' });
      }
      void this.router.navigate(['/moldes']);
    } catch {
      this.messageService.add({ severity: 'error', summary: 'Erro', detail: 'Não foi possível salvar.' });
    } finally {
      this.saving.set(false);
    }
  }
}
