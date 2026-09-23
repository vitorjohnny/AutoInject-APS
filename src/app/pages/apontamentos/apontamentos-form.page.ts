import { ChangeDetectionStrategy, Component, OnInit, computed, inject, signal  } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { MessageService } from 'primeng/api';
import { ButtonModule } from 'primeng/button';
import { SkeletonModule } from 'primeng/skeleton';
import { DatePickerModule } from 'primeng/datepicker';
import { InputNumberModule } from 'primeng/inputnumber';
import { InputTextModule } from 'primeng/inputtext';
import { SelectModule } from 'primeng/select';
import { TextareaModule } from 'primeng/textarea';
import { FormsModule, ReactiveFormsModule, NonNullableFormBuilder, Validators } from '@angular/forms';
import { Apontamento } from '../../core/models';
import { ApontamentoFakeService } from '../../core/fake/apontamento.fake';
import { OrdemProducaoFakeService } from '../../core/fake/ordem-producao.fake';
import { MaquinaFakeService } from '../../core/fake/maquina.fake';
import { FormAsideComponent } from '../../shared/components/form-aside/form-aside';
import { PageHeader } from '../../shared/components/page-header/page-header';

@Component({
  selector: 'app-apontamentos-form',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SkeletonModule, FormAsideComponent, PageHeader, FormsModule, ReactiveFormsModule, InputTextModule, InputNumberModule, SelectModule, DatePickerModule, TextareaModule, ButtonModule, RouterLink],
  template: `
    <div class="bento">
      <app-page-header
        class="bento__header"
      [title]="isEdit() ? 'Editar apontamento' : 'Novo apontamento'"
      subtitle="Quantidades produzidas e paradas"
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
            <label for="ordemId">Ordem *</label>
            <p-select
              inputId="ordemId"
              formControlName="ordemId"
              [options]="ordens()"
              optionLabel="label"
              optionValue="value"
              placeholder="Selecione"
              [attr.aria-invalid]="fieldInvalid('ordemId') ? true : null"
              [attr.aria-describedby]="fieldInvalid('ordemId') ? 'ordemId-error' : null"
              aria-required="true"
            />
            @if (fieldInvalid('ordemId')) {
              <small class="error" id="ordemId-error" role="alert">Ordem é obrigatória.</small>
            }
          </div>

          <div class="field">
            <label for="maquinaId">Máquina *</label>
            <p-select
              inputId="maquinaId"
              formControlName="maquinaId"
              [options]="maquinas()"
              optionLabel="label"
              optionValue="value"
              placeholder="Selecione"
              [attr.aria-invalid]="fieldInvalid('maquinaId') ? true : null"
              [attr.aria-describedby]="fieldInvalid('maquinaId') ? 'maquinaId-error' : null"
              aria-required="true"
            />
            @if (fieldInvalid('maquinaId')) {
              <small class="error" id="maquinaId-error" role="alert">Máquina é obrigatória.</small>
            }
          </div>

          <div class="field">
            <label for="operador">Operador *</label>
            <input pInputText id="operador" formControlName="operador" [attr.aria-invalid]="fieldInvalid('operador') ? true : null" [attr.aria-describedby]="fieldInvalid('operador') ? 'operador-error' : null" aria-required="true" />
            @if (fieldInvalid('operador')) {
              <small class="error" id="operador-error" role="alert">Operador é obrigatório.</small>
            }
          </div>

          <div class="field">
            <label for="dataHora">Data/hora *</label>
            <p-datepicker
              inputId="dataHora"
              formControlName="dataHora"
              dateFormat="dd/mm/yy HH:MM"
              [showTime]="true"
              [showIcon]="true"
              [attr.aria-invalid]="fieldInvalid('dataHora') ? true : null"
              [attr.aria-describedby]="fieldInvalid('dataHora') ? 'dataHora-error' : null"
              aria-required="true"
            />
            @if (fieldInvalid('dataHora')) {
              <small class="error" id="dataHora-error" role="alert">Data/hora é obrigatória.</small>
            }
          </div>

          <div class="field">
            <label for="quantidadeProduzida">Produzido *</label>
            <p-inputnumber inputId="quantidadeProduzida" formControlName="quantidadeProduzida" [min]="0" [attr.aria-invalid]="fieldInvalid('quantidadeProduzida') ? true : null" [attr.aria-describedby]="fieldInvalid('quantidadeProduzida') ? 'quantidadeProduzida-error' : null" aria-required="true" />
            @if (fieldInvalid('quantidadeProduzida')) {
              <small class="error" id="quantidadeProduzida-error" role="alert">Obrigatório.</small>
            }
          </div>

          <div class="field">
            <label for="quantidadeRefugo">Refugo</label>
            <p-inputnumber inputId="quantidadeRefugo" formControlName="quantidadeRefugo" [min]="0" />
          </div>

          <div class="field field--full">
            <label for="motivoParada">Motivo de parada</label>
            <input pInputText id="motivoParada" formControlName="motivoParada" />
          </div>

          <div class="field field--full">
            <label for="observacoes">Observações</label>
            <textarea pTextarea id="observacoes" formControlName="observacoes" rows="3"></textarea>
          </div>

          <div class="form-actions">
            <p-button label="Cancelar" severity="secondary" [text]="true" routerLink="/apontamentos" />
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
export class ApontamentosFormPage implements OnInit {
  private readonly service = inject(ApontamentoFakeService);
  private readonly ordemService = inject(OrdemProducaoFakeService);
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
    { label: 'Apontamentos', routerLink: '/apontamentos' },
    { label: this.isEdit() ? 'Editar' : 'Novo' },
  ]);


  readonly ordens = signal<{ label: string; value: number }[]>([]);
  readonly maquinas = signal<{ label: string; value: number }[]>([]);

  readonly asideTips: string[] = [
    'Registre início e fim reais da execução.',
    'Motivo de parada é obrigatório quando houver interrupção.',
    'Horas produzidas alimentam o apontamento do dia.',
    'Use observações para detalhes de qualidade ou retrabalho.',
  ];

  readonly form = this.fb.group({
    ordemId: [0, [Validators.required, Validators.min(1)]],
    maquinaId: [0, [Validators.required, Validators.min(1)]],
    operador: ['', Validators.required],
    quantidadeProduzida: [0, Validators.required],
    quantidadeRefugo: [0],
    motivoParada: [''],
    observacoes: [''],
    dataHora: [new Date() as Date, Validators.required],
  });

  private editId?: number;

  async ngOnInit(): Promise<void> {
    const [ordens, maquinas] = await Promise.all([
      this.ordemService.getAll(),
      this.maquinaService.getAll(),
    ]);
    this.ordens.set(ordens.map((o) => ({ label: o.numero, value: o.id })));
    this.maquinas.set(maquinas.map((m) => ({ label: m.identificacao, value: m.id })));

    const idParam = this.route.snapshot.paramMap.get('id');
    if (idParam && idParam !== 'novo') {
      this.editId = Number(idParam);
      this.isEdit.set(true);
      this.loading.set(true);
      try {
              const a = await this.service.getById(this.editId);
      if (!a) {
        this.messageService.add({ severity: 'warn', summary: 'Não encontrado', detail: 'Apontamento não existe.' });
        void this.router.navigate(['/apontamentos']);
        return;
      }
      const { id: _id, dataHora, ...rest } = a;
      this.form.patchValue({
        ...rest,
        dataHora: dataHora instanceof Date ? dataHora : new Date(dataHora),
      });

      } finally {
        this.loading.set(false);
      }
    }
  }

  fieldInvalid(
    name: 'ordemId' | 'maquinaId' | 'operador' | 'quantidadeProduzida' | 'dataHora',
  ): boolean {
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
      const payload: Omit<Apontamento, 'id'> = {
        ...value,
        motivoParada: value.motivoParada || undefined,
        observacoes: value.observacoes || undefined,
      };
      if (this.editId != null) {
        await this.service.update(this.editId, payload);
        this.messageService.add({ severity: 'success', summary: 'Salvo', detail: 'Apontamento atualizado.' });
      } else {
        await this.service.create(payload);
        this.messageService.add({ severity: 'success', summary: 'Salvo', detail: 'Apontamento criado.' });
      }
      void this.router.navigate(['/apontamentos']);
    } catch {
      this.messageService.add({ severity: 'error', summary: 'Erro', detail: 'Não foi possível salvar.' });
    } finally {
      this.saving.set(false);
    }
  }
}
