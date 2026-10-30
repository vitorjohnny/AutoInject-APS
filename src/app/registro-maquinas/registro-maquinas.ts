import { Component, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { MaquinaService, MaquinaRequest } from '../services/maquina';

interface SelectOption {
  value: string;
  label: string;
}

@Component({
  selector: 'app-registro-maquinas',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './registro-maquinas.html',
  styleUrl: './registro-maquinas.scss',
})
export class RegistroMaquinas {
  private readonly fb = inject(FormBuilder);
  private readonly router = inject(Router);
  private readonly maquinaService = inject(MaquinaService);

  readonly situacaoOptions: SelectOption[] = [
    { value: 'EM_PRODUCAO', label: 'Em Produção' },
    { value: 'DISPONIVEL', label: 'Disponível' },
    { value: 'EM_SETUP', label: 'Em Setup' },
    { value: 'PARADA', label: 'Parada' },
  ];

  readonly submitted = signal(false);
  readonly confirmado = signal(false);
  readonly salvando = signal(false);
  readonly erro = signal<string | null>(null);

  readonly form = this.fb.group({
    codigo: ['', [Validators.required]],
    nome: ['', [Validators.required]],
    setor: ['', [Validators.required]],
    tonelagem: [null as number | null, [Validators.required, Validators.min(0)]],
    capacidade: [null as number | null, [Validators.required, Validators.min(0)]],
    situacao: ['', [Validators.required]],
    maquinaFixa: [true, []],
    ativa: [true, []],
  });

  private readonly initialValue = this.form.getRawValue();

  constructor() {
    this.form.valueChanges.pipe(takeUntilDestroyed()).subscribe(() => {
      this.confirmado.set(false);
      this.erro.set(null);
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

    const request: MaquinaRequest = {
      codigo: this.form.value.codigo!,
      nome: this.form.value.nome!,
      setor: this.form.value.setor!,
      tonelagem: this.form.value.tonelagem!,
      capacidade: this.form.value.capacidade!,
      situacao: this.form.value.situacao!,
      maquinaFixa: this.form.value.maquinaFixa ?? true,
      ativo: this.form.value.ativa ?? true,
    };

    this.maquinaService.criar(request).subscribe({
      next: () => {
        this.salvando.set(false);
        this.confirmado.set(true);
        setTimeout(() => {
          this.router.navigate(['/maquinas']);
        }, 800);
      },
      error: (err: unknown) => {
        this.salvando.set(false);
        this.confirmado.set(false);
        console.error('Erro ao cadastrar máquina:', err);
        const error = err as { status?: number; error?: { message?: string } };
        if (error.status === 0) {
          this.erro.set('Não foi possível conectar ao servidor. Verifique se o backend está rodando.');
        } else if (error.status === 400) {
          const msg = error.error?.message || 'Dados inválidos. Verifique os campos.';
          this.erro.set(msg);
        } else if (error.status === 409) {
          this.erro.set('Já existe uma máquina com este código.');
        } else {
          this.erro.set('Erro ao cadastrar máquina. Tente novamente.');
        }
      },
    });
  }

  onCancel(): void {
    this.form.reset(this.initialValue);
    this.submitted.set(false);
    this.confirmado.set(false);
    this.erro.set(null);
    this.router.navigate(['/maquinas']);
  }
}