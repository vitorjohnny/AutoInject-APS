
import { Component, inject, signal } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { Router } from '@angular/router';

import {
  ItemPlanejamentoService,
  ItemPlanejamentoRequest
} from '../services/item-planejamento';

import {
  PlanejamentoService,
  PlanejamentoApi,
  PlanejamentoRequest,
  PaginaApi
} from '../services/planejamento';

import {
  OrdemProducaoService,
  OrdemProducaoApi
} from '../services/ordem-producao';

import {
  MaquinaService,
  MaquinaApi
} from '../services/maquina';

import {
  MoldeService,
  MoldeApi
} from '../services/molde';

@Component({
  selector: 'app-registro-itens-planej',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './registro-itens-planej.html',
  styleUrl: './registro-itens-planej.scss',
})
export class RegistroItensPlanej {

  private readonly fb = inject(FormBuilder);
  private readonly router = inject(Router);

  private readonly planejamentoService = inject(PlanejamentoService);
  private readonly itemPlanejamentoService = inject(ItemPlanejamentoService);
  private readonly ordemProducaoService = inject(OrdemProducaoService);
  private readonly maquinaService = inject(MaquinaService);
  private readonly moldeService = inject(MoldeService);

  // ESTADO DA TELA

  readonly planejamentoCriado = signal<PlanejamentoApi | null>(null);

  readonly submetidoPlanejamento = signal(false);
  readonly submetidoItem = signal(false);

  readonly salvandoPlanejamento = signal(false);
  readonly salvandoItem = signal(false);

  readonly confirmado = signal(false);

  readonly erroPlanejamento = signal<string | null>(null);
  readonly erroItem = signal<string | null>(null);

  // LISTAS DOS SELECTS

  ordens: { value: string; label: string }[] = [];
  maquinas: { value: string; label: string }[] = [];
  moldes: { value: string; label: string }[] = [];

  carregandoOrdens = false;
  carregandoMaquinas = false;
  carregandoMoldes = false;

  // PRIMEIRA ETAPA: FORMULÁRIO DO PLANEJAMENTO

  readonly planejamentoForm = this.fb.group({
    codigo: ['', [Validators.required, Validators.maxLength(20)]],
    descricao: ['', [Validators.required, Validators.maxLength(150)]],
    dataInicio: ['', Validators.required],
    dataFim: ['', Validators.required],
  });

  // SEGUNDA ETAPA: FORMULÁRIO DOS ITENS

  readonly form = this.fb.group({
    ordemProducao: ['', Validators.required],
    maquina: ['', Validators.required],
    moldeId: [''],

    inicioPrevisto: ['', Validators.required],
    fimPrevisto: ['', Validators.required],

    inicioReal: [''],
    fimReal: [''],

    quantidadeProgramada: [
      null as number | null,
      [Validators.required, Validators.min(1)]
    ],

    sequencia: [
      null as number | null,
      [Validators.required, Validators.min(1)]
    ],

    status: ['', Validators.required],

    ativo: [true],
    riscoAtraso: [false],
  });

  constructor() {
    this.carregarOrdens();
    this.carregarMaquinas();
    this.carregarMoldes();

    this.planejamentoForm.valueChanges.subscribe(() => {
      this.erroPlanejamento.set(null);
    });

    this.form.valueChanges.subscribe(() => {
      this.confirmado.set(false);
      this.erroItem.set(null);
    });
  }

  // ==========================================
  // PRIMEIRA ETAPA: CRIAR PLANEJAMENTO
  // ==========================================

  criarPlanejamento(): void {

    this.submetidoPlanejamento.set(true);
    this.erroPlanejamento.set(null);

    if (this.planejamentoForm.invalid) {
      this.planejamentoForm.markAllAsTouched();
      return;
    }

    const dados = this.planejamentoForm.getRawValue();

    if (dados.dataInicio! > dados.dataFim!) {
      this.erroPlanejamento.set(
        'A data de início não pode ser posterior à data de término.'
      );
      return;
    }

    const request: PlanejamentoRequest = {
      codigo: dados.codigo!.trim(),
      descricao: dados.descricao!.trim(),
      dataInicio: dados.dataInicio!,
      dataFim: dados.dataFim!,
      ativo: true,
    };

    this.salvandoPlanejamento.set(true);

    this.planejamentoService.criar(request).subscribe({

      next: (planejamento: PlanejamentoApi) => {

        this.planejamentoCriado.set(planejamento);

        this.salvandoPlanejamento.set(false);
        this.submetidoPlanejamento.set(false);

        console.log('Planejamento criado:', planejamento);
      },

      error: (erro: unknown) => {

        this.salvandoPlanejamento.set(false);

        console.error('Erro ao criar planejamento:', erro);

        const error = erro as {
          status?: number;
          error?: { message?: string };
        };

        if (error.status === 0) {

          this.erroPlanejamento.set(
            'Não foi possível conectar ao servidor. Verifique se o backend está rodando.'
          );

        } else if (error.status === 409) {

          this.erroPlanejamento.set(
            'Já existe um planejamento com esse código.'
          );

        } else if (error.status === 400) {

          this.erroPlanejamento.set(
            error.error?.message || 'Dados inválidos. Verifique os campos.'
          );

        } else {

          this.erroPlanejamento.set(
            error.error?.message || 'Erro ao criar planejamento.'
          );
        }
      },
    });
  }

  // ==========================================
  // CARREGAR ORDENS DE PRODUÇÃO
  // ==========================================

  carregarOrdens(): void {

    this.carregandoOrdens = true;

    this.ordemProducaoService.listar(0, 100).subscribe({

      next: (pagina: PaginaApi<OrdemProducaoApi>) => {

        this.ordens = pagina.content.map((o) => ({
          value: String(o.id),
          label: `${o.numero} - ${o.produtoDescricao ?? ''}`,
        }));

        this.carregandoOrdens = false;
      },

      error: () => {
        this.carregandoOrdens = false;
      },
    });
  }

  // ==========================================
  // CARREGAR MÁQUINAS
  // ==========================================

  carregarMaquinas(): void {

    this.carregandoMaquinas = true;

    this.maquinaService.listar(0, 100).subscribe({

      next: (pagina: PaginaApi<MaquinaApi>) => {

        this.maquinas = pagina.content.map((m) => ({
          value: String(m.id),
          label: `${m.codigo} - ${m.nome}`,
        }));

        this.carregandoMaquinas = false;
      },

      error: () => {
        this.carregandoMaquinas = false;
      },
    });
  }

  // ==========================================
  // CARREGAR MOLDES
  // ==========================================

  carregarMoldes(): void {

    this.carregandoMoldes = true;

    this.moldeService.listar(0, 100).subscribe({

      next: (pagina) => {

        this.moldes = pagina.content.map((m: MoldeApi) => ({
          value: String(m.id),
          label: `${m.codigo} - ${m.descricao}`,
        }));

        this.carregandoMoldes = false;
      },

      error: () => {
        this.carregandoMoldes = false;
      },
    });
  }

  // ==========================================
  // SEGUNDA ETAPA: CADASTRAR ITEM
  // ==========================================

  onSubmit(): void {

    this.submetidoItem.set(true);
    this.erroItem.set(null);

    const planejamento = this.planejamentoCriado();

    if (!planejamento) {
      this.erroItem.set(
        'Crie um planejamento antes de adicionar itens.'
      );
      return;
    }

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const dados = this.form.getRawValue();

    const request: ItemPlanejamentoRequest = {

      planejamentoId: planejamento.id,

      ordemProducaoId: Number(dados.ordemProducao),
      maquinaId: Number(dados.maquina),
      moldeId: dados.moldeId
        ? Number(dados.moldeId)
        : null,

      inicioPrevisto: dados.inicioPrevisto!,
      fimPrevisto: dados.fimPrevisto!,

      inicioReal: dados.inicioReal || null,
      fimReal: dados.fimReal || null,

      quantidadeProgramada: Number(dados.quantidadeProgramada),
      sequencia: Number(dados.sequencia),

      status: dados.status!,

      ativo: dados.ativo ?? true,
      riscoAtraso: dados.riscoAtraso ?? false,
    };

    this.salvandoItem.set(true);

    this.itemPlanejamentoService.criar(request).subscribe({

      next: () => {

        this.salvandoItem.set(false);
        this.confirmado.set(true);

        setTimeout(() => {
          this.router.navigate(['/planejamento']);
        }, 1000);
      },

      error: (erro: unknown) => {

        this.salvandoItem.set(false);
        this.confirmado.set(false);

        console.error('Erro ao cadastrar item:', erro);

        const error = erro as {
          status?: number;
          error?: { message?: string };
        };

        if (error.status === 0) {

          this.erroItem.set(
            'Não foi possível conectar ao servidor.'
          );

        } else if (error.status === 400) {

          this.erroItem.set(
            error.error?.message || 'Dados inválidos. Verifique os campos.'
          );

        } else if (error.status === 404) {

          this.erroItem.set(
            'Planejamento, máquina ou ordem de produção não encontrado.'
          );

        } else {

          this.erroItem.set(
            error.error?.message || 'Erro ao cadastrar item de planejamento.'
          );
        }
      },
    });
  }

  // ==========================================
  // VALIDAÇÃO DOS FORMULÁRIOS
  // ==========================================

  isInvalid(
    formulario: 'planejamento' | 'item',
    name: string
  ): boolean {

    const control = formulario === 'planejamento'
      ? this.planejamentoForm.get(name)
      : this.form.get(name);

    const submitted = formulario === 'planejamento'
      ? this.submetidoPlanejamento()
      : this.submetidoItem();

    return !!control && control.invalid && (control.touched || submitted);
  }

  errorMessage(
    formulario: 'planejamento' | 'item',
    name: string
  ): string {

    const errors = formulario === 'planejamento'
      ? this.planejamentoForm.get(name)?.errors
      : this.form.get(name)?.errors;

    if (!errors) return '';

    if (errors['required']) {
      return 'Campo obrigatório';
    }

    if (errors['maxlength']) {
      return 'Texto muito longo';
    }

    if (errors['min']) {
      return `O valor mínimo é ${errors['min'].min}`;
    }

    return 'Valor inválido';
  }

  // ==========================================
  // CANCELAR
  // ==========================================

  onCancel(): void {
    this.router.navigate(['/planejamento']);
  }
}
