import { Component, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';

import { ApontamentoProducaoService, ApontamentoProducaoRequest } from '../services/apontamento-producao';
import { MaquinaService, MaquinaApi, PaginaApi } from '../services/maquina';
import { ProdutoService, ProdutoApi } from '../services/produto';

interface SelectOption {
  value: string;
  label: string;
}

@Component({
  selector: 'app-registro-apontamentos-prod',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './registro-apontamentos-prod.html',
  styleUrl: './registro-apontamentos-prod.scss',
})
export class RegistroApontamentosProd {
  private readonly fb = inject(FormBuilder);
  private readonly router = inject(Router);
  private readonly apontamentoService = inject(ApontamentoProducaoService);
  private readonly maquinaService = inject(MaquinaService);
  private readonly produtoService = inject(ProdutoService);

  readonly turnoOptions: { value: string; label: string }[] = [
    { value: '1º Turno', label: '1º Turno' },
    { value: '2º Turno', label: '2º Turno' },
    { value: '3º Turno', label: '3º Turno' },
  ];

  maquinas: { value: string; label: string }[] = [];

  carregandoMaquinas = false;

  readonly submitted = signal(false);
  readonly confirmado = signal(false);
  readonly salvando = signal(false);
  readonly erro = signal<string | null>(null);

  readonly form = this.fb.group({
    ordem: ['', [Validators.required]],
    operador: ['', [Validators.required]],
    maquina: ['', [Validators.required]],
    quantidade: [null as number | null, [Validators.required, Validators.min(0)]],
    turno: ['', [Validators.required]],
    dataHora: ['', [Validators.required]],
    ativo: [true, []],
  });

  private readonly initialValue = this.form.getRawValue();

  constructor() {
    this.form.valueChanges.pipe(takeUntilDestroyed()).subscribe(() => {
      this.confirmado.set(false);
      this.erro.set(null);
    });
    this.carregarMaquinas();
  }

  carregarMaquinas(): void {
    this.carregandoMaquinas = true;
    this.maquinaService.listar(0, 100).subscribe({
      next: (pagina) => {
        this.maquinas = pagina.content.map((m) => ({
          value: m.codigo,
          label: `${m.codigo} - ${m.nome}`,
        }));
        this.carregandoMaquinas = false;
      },
      error: () => {
        this.carregandoMaquinas = false;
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

    const formValue = this.form.value;
    const request: ApontamentoProducaoRequest = {
      ordem: formValue.ordem!,
      operador: formValue.operador!,
      maquina: formValue.maquina!,
      quantidade: formValue.quantidade!,
      turno: formValue.turno!,
      dataHora: formValue.dataHora!,
      ativo: formValue.ativo ?? true,
    };

    this.apontamentoService.criar(request).subscribe({
      next: () => {
        this.salvando.set(false);
        this.confirmado.set(true);
        setTimeout(() => {
          this.router.navigate(['/apontamento-producao']);
        }, 800);
      },
      error: (err: unknown) => {
        this.salvando.set(false);
        this.confirmado.set(false);
        console.error('Erro ao cadastrar apontamento:', err);
        const error = err as { status?: number; error?: { message?: string } };
        if (error.status === 0) {
          this.erro.set('Não foi possível conectar ao servidor. Verifique se o backend está rodando.');
        } else if (error.status === 400) {
          const msg = error.error?.message || 'Dados inválidos. Verifique os campos.';
          this.erro.set(msg);
        } else if (error.status === 409) {
          this.erro.set('Já existe um apontamento com esta ordem.');
        } else {
          this.erro.set('Erro ao cadastrar apontamento de produção. Tente novamente.');
        }
      },
    });
  }

  onCancel(): void {
    this.form.reset(this.initialValue);
    this.submitted.set(false);
    this.confirmado.set(false);
    this.erro.set(null);
    this.router.navigate(['/apontamento-producao']);
  }
}