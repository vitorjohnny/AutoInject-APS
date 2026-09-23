import { ChangeDetectionStrategy, Component, OnInit, computed, inject, signal  } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { MessageService } from 'primeng/api';
import { ButtonModule } from 'primeng/button';
import { SkeletonModule } from 'primeng/skeleton';
import { InputNumberModule } from 'primeng/inputnumber';
import { SelectModule } from 'primeng/select';
import { FormsModule, ReactiveFormsModule, NonNullableFormBuilder, Validators } from '@angular/forms';
import { ParametroProducao } from '../../core/models';
import { ParametroProducaoFakeService } from '../../core/fake/parametro-producao.fake';
import { ProdutoFakeService } from '../../core/fake/produto.fake';
import { MoldeFakeService } from '../../core/fake/molde.fake';
import { MaquinaFakeService } from '../../core/fake/maquina.fake';
import { FormAsideComponent } from '../../shared/components/form-aside/form-aside';
import { PageHeader } from '../../shared/components/page-header/page-header';

@Component({
  selector: 'app-parametros-form',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SkeletonModule, FormAsideComponent, PageHeader, FormsModule, ReactiveFormsModule, InputNumberModule, SelectModule, ButtonModule, RouterLink],
  template: `
    <div class="bento">
      <app-page-header
        class="bento__header"
      [title]="isEdit() ? 'Editar parâmetros' : 'Novo parâmetro'"
      subtitle="Combinação produto + molde + máquina"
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
            <label for="tempoCiclo">Tempo de ciclo (s) *</label>
            <p-inputnumber inputId="tempoCiclo" formControlName="tempoCiclo" [min]="1" [useGrouping]="false" [attr.aria-invalid]="fieldInvalid('tempoCiclo') ? true : null" [attr.aria-describedby]="fieldInvalid('tempoCiclo') ? 'tempoCiclo-error' : null" aria-required="true" />
            @if (fieldInvalid('tempoCiclo')) {
              <small class="error" id="tempoCiclo-error" role="alert">Obrigatório.</small>
            }
          </div>

          <div class="field">
            <label for="temperatura">Temperatura (°C) *</label>
            <p-inputnumber inputId="temperatura" formControlName="temperatura" [min]="0" [useGrouping]="false" [attr.aria-invalid]="fieldInvalid('temperatura') ? true : null" [attr.aria-describedby]="fieldInvalid('temperatura') ? 'temperatura-error' : null" aria-required="true" />
            @if (fieldInvalid('temperatura')) {
              <small class="error" id="temperatura-error" role="alert">Obrigatório.</small>
            }
          </div>

          <div class="field">
            <label for="pressao">Pressão (bar) *</label>
            <p-inputnumber inputId="pressao" formControlName="pressao" [min]="0" [useGrouping]="false" [attr.aria-invalid]="fieldInvalid('pressao') ? true : null" [attr.aria-describedby]="fieldInvalid('pressao') ? 'pressao-error' : null" aria-required="true" />
            @if (fieldInvalid('pressao')) {
              <small class="error" id="pressao-error" role="alert">Obrigatório.</small>
            }
          </div>

          <div class="field">
            <label for="velocidadeInjecao">Velocidade de injeção *</label>
            <p-inputnumber inputId="velocidadeInjecao" formControlName="velocidadeInjecao" [min]="0" [useGrouping]="false" [attr.aria-invalid]="fieldInvalid('velocidadeInjecao') ? true : null" [attr.aria-describedby]="fieldInvalid('velocidadeInjecao') ? 'velocidadeInjecao-error' : null" aria-required="true" />
            @if (fieldInvalid('velocidadeInjecao')) {
              <small class="error" id="velocidadeInjecao-error" role="alert">Obrigatório.</small>
            }
          </div>

          <div class="form-actions">
            <p-button label="Cancelar" severity="secondary" [text]="true" routerLink="/parametros" />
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
export class ParametrosFormPage implements OnInit {
  private readonly service = inject(ParametroProducaoFakeService);
  private readonly produtoService = inject(ProdutoFakeService);
  private readonly moldeService = inject(MoldeFakeService);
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
    { label: 'Parâmetros', routerLink: '/parametros' },
    { label: this.isEdit() ? 'Editar' : 'Novo' },
  ]);


  readonly produtos = signal<{ label: string; value: number }[]>([]);
  readonly moldes = signal<{ label: string; value: number }[]>([]);
  readonly maquinas = signal<{ label: string; value: number }[]>([]);

  readonly asideTips: string[] = [
    'Parâmetros orientam tempo padrão e refugo.',
    'Produto, molde e máquina formam a combinação-chave.',
    'Valores negativos ou zero são descartados na validação.',
    'Ajustes aqui impactam novos planejamentos.',
  ];

  readonly form = this.fb.group({
    produtoId: [0, [Validators.required, Validators.min(1)]],
    moldeId: [0, [Validators.required, Validators.min(1)]],
    maquinaId: [0, [Validators.required, Validators.min(1)]],
    tempoCiclo: [1, [Validators.required, Validators.min(1)]],
    temperatura: [0, Validators.required],
    pressao: [0, Validators.required],
    velocidadeInjecao: [0, Validators.required],
  });

  private editId?: number;

  async ngOnInit(): Promise<void> {
    const [produtos, moldes, maquinas] = await Promise.all([
      this.produtoService.getAll(),
      this.moldeService.getAll(),
      this.maquinaService.getAll(),
    ]);
    this.produtos.set(produtos.map((p) => ({ label: `${p.codigo} — ${p.descricao}`, value: p.id })));
    this.moldes.set(moldes.map((m) => ({ label: m.codigo, value: m.id })));
    this.maquinas.set(maquinas.map((m) => ({ label: `${m.identificacao} — ${m.modelo}`, value: m.id })));

    const idParam = this.route.snapshot.paramMap.get('id');
    if (idParam && idParam !== 'novo') {
      this.editId = Number(idParam);
      this.isEdit.set(true);
      this.loading.set(true);
      try {
              const param = await this.service.getById(this.editId);
      if (!param) {
        this.messageService.add({ severity: 'warn', summary: 'Não encontrado', detail: 'Parâmetro não existe.' });
        void this.router.navigate(['/parametros']);
        return;
      }
      const { id: _id, atualizadoEm: _atualizadoEm, ...rest } = param;
      this.form.patchValue(rest);
      } finally {
        this.loading.set(false);
      }
    }
  }

  fieldInvalid(
    name: 'produtoId' | 'moldeId' | 'maquinaId' | 'tempoCiclo' | 'temperatura' | 'pressao' | 'velocidadeInjecao',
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
      const payload: Omit<ParametroProducao, 'id'> = {
        ...value,
        atualizadoEm: new Date(),
      };
      if (this.editId != null) {
        await this.service.update(this.editId, payload);
        this.messageService.add({ severity: 'success', summary: 'Salvo', detail: 'Parâmetro atualizado.' });
      } else {
        await this.service.create(payload);
        this.messageService.add({ severity: 'success', summary: 'Salvo', detail: 'Parâmetro criado.' });
      }
      void this.router.navigate(['/parametros']);
    } catch {
      this.messageService.add({ severity: 'error', summary: 'Erro', detail: 'Não foi possível salvar.' });
    } finally {
      this.saving.set(false);
    }
  }
}
