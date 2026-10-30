import { Component, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';

import { ParametroProducaoService, ParametroProducaoRequest } from '../services/parametro-producao';
import { ProdutoService, ProdutoApi, PaginaApi } from '../services/produto';
import { MaquinaService, MaquinaApi } from '../services/maquina';
import { MoldeService, MoldeApi } from '../services/molde';

interface SelectOption {
  value: string;
  label: string;
}

@Component({
  selector: 'app-registro-parametros-prod',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './registro-parametros-prod.html',
  styleUrl: './registro-parametros-prod.scss',
})
export class RegistroParametrosProd {
  private readonly fb = inject(FormBuilder);
  private readonly router = inject(Router);
  private readonly parametroService = inject(ParametroProducaoService);
  private readonly produtoService = inject(ProdutoService);
  private readonly maquinaService = inject(MaquinaService);
  private readonly moldeService = inject(MoldeService);

  produtos: { value: string; label: string }[] = [];
  maquinas: { value: string; label: string }[] = [];
  moldes: { value: string; label: string }[] = [];

  carregandoProdutos = false;
  carregandoMaquinas = false;
  carregandoMoldes = false;

  readonly submitted = signal(false);
  readonly confirmado = signal(false);
  readonly salvando = signal(false);
  readonly erro = signal<string | null>(null);

  readonly form = this.fb.group({
    produtoId: ['', [Validators.required]],
    maquinaId: ['', [Validators.required]],
    moldeId: ['', [Validators.required]],
    cicloSegundos: [null as number | null, [Validators.required, Validators.min(1)]],
    ativo: [true, []],
  });

  private readonly initialValue = this.form.getRawValue();

  constructor() {
    this.form.valueChanges.pipe(takeUntilDestroyed()).subscribe(() => {
      this.confirmado.set(false);
      this.erro.set(null);
    });
    this.carregarProdutos();
    this.carregarMaquinas();
    this.carregarMoldes();
  }

  carregarProdutos(): void {
    this.carregandoProdutos = true;
    this.produtoService.listar(0, 100).subscribe({
      next: (pagina) => {
        this.produtos = pagina.content.map((p) => ({
          value: String(p.id),
          label: `${p.codigo} - ${p.descricao}`,
        }));
        this.carregandoProdutos = false;
      },
      error: () => {
        this.carregandoProdutos = false;
      },
    });
  }

  carregarMaquinas(): void {
    this.carregandoMaquinas = true;
    this.maquinaService.listar(0, 100).subscribe({
      next: (pagina) => {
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

  carregarMoldes(): void {
    this.carregandoMoldes = true;
    this.moldeService.listar(0, 100).subscribe({
      next: (pagina) => {
        this.moldes = pagina.content.map((m) => ({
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

  isInvalid(name: string): boolean {
    const control = this.form.get(name);
    return !!control && control.invalid && (control.touched || this.submitted());
  }

  errorMessage(name: string): string {
    const errors = this.form.get(name)?.errors;
    if (!errors) return '';
    if (errors['required']) return 'Campo obrigatório';
    if (errors['min']) return `O valor mínimo é ${errors['min'].min}`;
    return 'Valor inválido';
  }

  onSubmit(): void {
    this.submitted.set(true);
    this.erro.set(null);

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.confirmado.set(false);
      return;
    }

    this.salvando.set(true);

    const request: ParametroProducaoRequest = {
      produtoId: Number(this.form.value.produtoId),
      maquinaId: Number(this.form.value.maquinaId),
      moldeId: Number(this.form.value.moldeId),
      cicloSegundos: this.form.value.cicloSegundos!,
      ativo: this.form.value.ativo ?? true,
    };

    this.parametroService.criar(request).subscribe({
      next: () => {
        this.salvando.set(false);
        this.confirmado.set(true);
        setTimeout(() => {
          this.router.navigate(['/parametros-producao']);
        }, 800);
      },
      error: (err: unknown) => {
        this.salvando.set(false);
        this.confirmado.set(false);
        console.error('Erro ao cadastrar parâmetro:', err);
        const error = err as { status?: number; error?: { message?: string } };
        if (error.status === 0) {
          this.erro.set('Não foi possível conectar ao servidor. Verifique se o backend está rodando.');
        } else if (error.status === 400) {
          const msg = error.error?.message || 'Dados inválidos. Verifique os campos.';
          this.erro.set(msg);
        } else if (error.status === 409) {
          this.erro.set('Já existe um parâmetro para esta combinação produto/máquina/molde.');
        } else {
          this.erro.set('Erro ao cadastrar parâmetro de produção. Tente novamente.');
        }
      },
    });
  }

  onCancel(): void {
    this.form.reset({ produtoId: '', maquinaId: '', moldeId: '', cicloSegundos: null, ativo: true });
    this.submitted.set(false);
    this.confirmado.set(false);
    this.erro.set(null);
    this.router.navigate(['/parametros-producao']);
  }
}