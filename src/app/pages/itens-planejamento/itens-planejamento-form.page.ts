import { ChangeDetectionStrategy, Component, OnInit, computed, inject, signal  } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { MessageService } from 'primeng/api';
import { ButtonModule } from 'primeng/button';
import { SkeletonModule } from 'primeng/skeleton';
import { DatePickerModule } from 'primeng/datepicker';
import { InputNumberModule } from 'primeng/inputnumber';
import { SelectModule } from 'primeng/select';
import { FormsModule, ReactiveFormsModule, NonNullableFormBuilder, Validators } from '@angular/forms';
import { ItemPlanejamento, StatusItemPlanejamento } from '../../core/models';
import { ItemPlanejamentoFakeService } from '../../core/fake/item-planejamento.fake';
import { PlanejamentoFakeService } from '../../core/fake/planejamento.fake';
import { OrdemProducaoFakeService } from '../../core/fake/ordem-producao.fake';
import { MaquinaFakeService } from '../../core/fake/maquina.fake';
import { FormAsideComponent } from '../../shared/components/form-aside/form-aside';
import { PageHeader } from '../../shared/components/page-header/page-header';

@Component({
  selector: 'app-itens-planejamento-form',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SkeletonModule, FormAsideComponent, PageHeader, FormsModule, ReactiveFormsModule, SelectModule, InputNumberModule, DatePickerModule, ButtonModule, RouterLink],
  template: `
    <div class="bento">
      <app-page-header
        class="bento__header"
      [title]="isEdit() ? 'Editar item' : 'Novo item de planejamento'"
      subtitle="Lote/etapa vinculada ao planejamento"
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
            <label for="planejamentoId">Planejamento *</label>
            <p-select
              inputId="planejamentoId"
              formControlName="planejamentoId"
              [options]="planejamentos()"
              optionLabel="label"
              optionValue="value"
              placeholder="Selecione"
              [attr.aria-invalid]="fieldInvalid('planejamentoId') ? true : null"
              [attr.aria-describedby]="fieldInvalid('planejamentoId') ? 'planejamentoId-error' : null"
              aria-required="true"
            />
            @if (fieldInvalid('planejamentoId')) {
              <small class="error" id="planejamentoId-error" role="alert">Planejamento é obrigatório.</small>
            }
          </div>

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
            <label for="quantidadePlanejada">Quantidade planejada *</label>
            <p-inputnumber inputId="quantidadePlanejada" formControlName="quantidadePlanejada" [min]="1" [attr.aria-invalid]="fieldInvalid('quantidadePlanejada') ? true : null" [attr.aria-describedby]="fieldInvalid('quantidadePlanejada') ? 'quantidadePlanejada-error' : null" aria-required="true" />
            @if (fieldInvalid('quantidadePlanejada')) {
              <small class="error" id="quantidadePlanejada-error" role="alert">Quantidade é obrigatória.</small>
            }
          </div>

          <div class="field">
            <label for="inicio">Início *</label>
            <p-datepicker
              inputId="inicio"
              formControlName="inicio"
              dateFormat="dd/mm/yy HH:MM"
              [showTime]="true"
              [showIcon]="true"
              [attr.aria-invalid]="fieldInvalid('inicio') ? true : null"
              [attr.aria-describedby]="fieldInvalid('inicio') ? 'inicio-error' : null"
              aria-required="true"
            />
            @if (fieldInvalid('inicio')) {
              <small class="error" id="inicio-error" role="alert">Início é obrigatório.</small>
            }
          </div>

          <div class="field">
            <label for="fim">Fim *</label>
            <p-datepicker
              inputId="fim"
              formControlName="fim"
              dateFormat="dd/mm/yy HH:MM"
              [showTime]="true"
              [showIcon]="true"
              [attr.aria-invalid]="fieldInvalid('fim') ? true : null"
              [attr.aria-describedby]="fieldInvalid('fim') ? 'fim-error' : null"
              aria-required="true"
            />
            @if (fieldInvalid('fim')) {
              <small class="error" id="fim-error" role="alert">Fim é obrigatório.</small>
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

          <div class="form-actions">
            <p-button label="Cancelar" severity="secondary" [text]="true" routerLink="/itens-planejamento" />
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
export class ItensPlanejamentoFormPage implements OnInit {
  private readonly service = inject(ItemPlanejamentoFakeService);
  private readonly planejamentoService = inject(PlanejamentoFakeService);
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
    { label: 'Itens de planejamento', routerLink: '/itens-planejamento' },
    { label: this.isEdit() ? 'Editar' : 'Novo' },
  ]);


  readonly planejamentos = signal<{ label: string; value: number }[]>([]);
  readonly ordens = signal<{ label: string; value: number }[]>([]);
  readonly maquinas = signal<{ label: string; value: number }[]>([]);

  readonly statuses: { label: string; value: StatusItemPlanejamento }[] = [
    { label: 'Pendente', value: 'pendente' },
    { label: 'Em andamento', value: 'em_andamento' },
    { label: 'Concluído', value: 'concluido' },
  ];

  readonly asideTips: string[] = [
    'Cada item representa uma etapa do planejamento.',
    'Ordem e máquina vinculam o item à operação.',
    'Quantidade prevista guia o apontamento por etapa.',
    'Status concluído encerra o item sem afetar a OP.',
  ];

  readonly form = this.fb.group({
    planejamentoId: [0, [Validators.required, Validators.min(1)]],
    ordemId: [0, [Validators.required, Validators.min(1)]],
    maquinaId: [0, [Validators.required, Validators.min(1)]],
    inicio: [new Date() as Date, Validators.required],
    fim: [new Date() as Date, Validators.required],
    quantidadePlanejada: [1, [Validators.required, Validators.min(1)]],
    status: ['pendente' as StatusItemPlanejamento, Validators.required],
  });

  private editId?: number;

  async ngOnInit(): Promise<void> {
    const [planejamentos, ordens, maquinas] = await Promise.all([
      this.planejamentoService.getAll(),
      this.ordemService.getAll(),
      this.maquinaService.getAll(),
    ]);
    this.planejamentos.set(planejamentos.map((p) => ({ label: `#${p.id}`, value: p.id })));
    this.ordens.set(ordens.map((o) => ({ label: o.numero, value: o.id })));
    this.maquinas.set(maquinas.map((m) => ({ label: m.identificacao, value: m.id })));

    const idParam = this.route.snapshot.paramMap.get('id');
    if (idParam && idParam !== 'novo') {
      this.editId = Number(idParam);
      this.isEdit.set(true);
      this.loading.set(true);
      try {
              const item = await this.service.getById(this.editId);
      if (!item) {
        this.messageService.add({ severity: 'warn', summary: 'Não encontrado', detail: 'Item não existe.' });
        void this.router.navigate(['/itens-planejamento']);
        return;
      }
      const { id: _id, inicio, fim, ...rest } = item;
      this.form.patchValue({
        ...rest,
        inicio: inicio instanceof Date ? inicio : new Date(inicio),
        fim: fim instanceof Date ? fim : new Date(fim),
      });

      } finally {
        this.loading.set(false);
      }
    }
  }

  fieldInvalid(
    name: 'planejamentoId' | 'ordemId' | 'maquinaId' | 'inicio' | 'fim' | 'quantidadePlanejada',
  ): boolean {
    const control = this.form.controls[name];
    return control.invalid && (control.dirty || control.touched);
  }

  async save(): Promise<void> {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const { inicio, fim } = this.form.getRawValue();
    if (fim <= inicio) {
      this.messageService.add({ severity: 'warn', summary: 'Inválido', detail: 'Fim deve ser depois do início.' });
      return;
    }

    this.saving.set(true);
    try {
      const value = this.form.getRawValue();
      if (this.editId != null) {
        await this.service.update(this.editId, value);
        this.messageService.add({ severity: 'success', summary: 'Salvo', detail: 'Item atualizado.' });
      } else {
        await this.service.create(value);
        this.messageService.add({ severity: 'success', summary: 'Salvo', detail: 'Item criado.' });
      }
      void this.router.navigate(['/itens-planejamento']);
    } catch {
      this.messageService.add({ severity: 'error', summary: 'Erro', detail: 'Não foi possível salvar.' });
    } finally {
      this.saving.set(false);
    }
  }
}
