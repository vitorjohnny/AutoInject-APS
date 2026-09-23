import { ChangeDetectionStrategy, Component, OnInit, computed, inject, signal  } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { MessageService } from 'primeng/api';
import { ButtonModule } from 'primeng/button';
import { SkeletonModule } from 'primeng/skeleton';
import { InputNumberModule } from 'primeng/inputnumber';
import { InputTextModule } from 'primeng/inputtext';
import { SelectModule } from 'primeng/select';
import { FormsModule, ReactiveFormsModule, NonNullableFormBuilder, Validators } from '@angular/forms';
import { Maquina, StatusMaquina } from '../../core/models';
import { MaquinaFakeService } from '../../core/fake/maquina.fake';
import { FormAsideComponent } from '../../shared/components/form-aside/form-aside';
import { PageHeader } from '../../shared/components/page-header/page-header';

@Component({
  selector: 'app-maquinas-form',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SkeletonModule, FormAsideComponent, PageHeader, FormsModule, ReactiveFormsModule, InputTextModule, InputNumberModule, SelectModule, ButtonModule, RouterLink],
  template: `
    <div class="bento">
      <app-page-header
        class="bento__header"
      [title]="isEdit() ? 'Editar máquina' : 'Nova máquina'"
      subtitle="Identificação e capacidade da injetora"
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
            <label for="identificacao">Identificação *</label>
            <input pInputText id="identificacao" formControlName="identificacao" placeholder="INJ-00" [attr.aria-invalid]="fieldInvalid('identificacao') ? true : null" [attr.aria-describedby]="fieldInvalid('identificacao') ? 'identificacao-error' : null" aria-required="true" />
            @if (fieldInvalid('identificacao')) {
              <small class="error" id="identificacao-error" role="alert">Identificação é obrigatória.</small>
            }
          </div>

          <div class="field">
            <label for="capacidade">Capacidade (t) *</label>
            <p-inputnumber inputId="capacidade" formControlName="capacidade" [min]="0" mode="decimal" [maxFractionDigits]="1" [attr.aria-invalid]="fieldInvalid('capacidade') ? true : null" [attr.aria-describedby]="fieldInvalid('capacidade') ? 'capacidade-error' : null" aria-required="true" />
            @if (fieldInvalid('capacidade')) {
              <small class="error" id="capacidade-error" role="alert">Capacidade é obrigatória.</small>
            }
          </div>

          <div class="field">
            <label for="fabricante">Fabricante</label>
            <input pInputText id="fabricante" formControlName="fabricante" />
          </div>

          <div class="field">
            <label for="modelo">Modelo</label>
            <input pInputText id="modelo" formControlName="modelo" />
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
            <p-button label="Cancelar" severity="secondary" [text]="true" routerLink="/maquinas" />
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
export class MaquinasFormPage implements OnInit {
  private readonly service = inject(MaquinaFakeService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly messageService = inject(MessageService);

  readonly isEdit = signal(false);
  readonly saving = signal(false);
  readonly loading = signal(false);

  readonly breadcrumbs = computed(() => [
    { label: 'Início', routerLink: '/' },
    { label: 'Máquinas', routerLink: '/maquinas' },
    { label: this.isEdit() ? 'Editar' : 'Novo' },
  ]);


  readonly statuses: { label: string; value: StatusMaquina }[] = [
    { label: 'Disponível', value: 'disponivel' },
    { label: 'Manutenção', value: 'manutencao' },
    { label: 'Parada', value: 'parada' },
  ];

  readonly asideTips: string[] = [
    'Identificação é o código exibido no Gantt.',
    'Status disponível habilita a máquina no planejamento.',
    'Em manutenção ou parada, a máquina sai da fila.',
    'Fabricante e modelo auxiliam a manutenção preventiva.',
  ];

  readonly form = this.fb.group({
    identificacao: ['', Validators.required],
    capacidade: [0, [Validators.required, Validators.min(0.1)]],
    fabricante: [''],
    modelo: [''],
    status: ['disponivel' as StatusMaquina, Validators.required],
  });

  private editId?: number;

  async ngOnInit(): Promise<void> {
    const idParam = this.route.snapshot.paramMap.get('id');
    if (idParam && idParam !== 'novo') {
      this.editId = Number(idParam);
      this.isEdit.set(true);
      this.loading.set(true);
      try {
              const maquina = await this.service.getById(this.editId);
      if (!maquina) {
        this.messageService.add({ severity: 'warn', summary: 'Não encontrada', detail: 'Máquina não existe.' });
        void this.router.navigate(['/maquinas']);
        return;
      }
      const { id: _id, ...rest } = maquina;
      this.form.patchValue(rest);
      } finally {
        this.loading.set(false);
      }
    }
  }

  fieldInvalid(name: 'identificacao' | 'capacidade'): boolean {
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
        this.messageService.add({ severity: 'success', summary: 'Salva', detail: 'Máquina atualizada.' });
      } else {
        await this.service.create(value);
        this.messageService.add({ severity: 'success', summary: 'Salva', detail: 'Máquina criada.' });
      }
      void this.router.navigate(['/maquinas']);
    } catch {
      this.messageService.add({ severity: 'error', summary: 'Erro', detail: 'Não foi possível salvar.' });
    } finally {
      this.saving.set(false);
    }
  }
}
