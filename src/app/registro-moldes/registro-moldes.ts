import { Component, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { MoldeService, MoldeRequest } from '../services/molde';

interface Opcao {
  valor: string;
  rotulo: string;
}

type CampoObrigatorio = 'codigo' | 'descricao' | 'cavidadesPadrao' | 'situacao';

@Component({
  selector: 'app-registro-moldes',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './registro-moldes.html',
  styleUrl: './registro-moldes.scss',
})
export class RegistroMoldes {
  private readonly fb = inject(FormBuilder);
  private readonly router = inject(Router);
  private readonly moldeService = inject(MoldeService);

  readonly situacoes: Opcao[] = [
    { valor: 'EM_USO', rotulo: 'Em uso' },
    { valor: 'DISPONIVEL', rotulo: 'Disponível' },
    { valor: 'EM_MANUTENCAO', rotulo: 'Em manutenção' },
    { valor: 'RESERVA', rotulo: 'Reserva' },
    { valor: 'DESCARTADO', rotulo: 'Descartado' },
  ];

  readonly submitted = signal(false);
  readonly confirmado = signal(false);
  readonly salvando = signal(false);
  readonly erro = signal<string | null>(null);

  readonly form = this.fb.group({
    codigo: ['', [Validators.required]],
    descricao: ['', [Validators.required, Validators.minLength(3)]],
    cavidadesPadrao: [null as number | null, [Validators.required, Validators.min(1)]],
    situacao: ['', [Validators.required]],
    ativo: [true, []],
  });

  private readonly initialValue = this.form.getRawValue();

  constructor() {
    this.form.valueChanges.pipe(takeUntilDestroyed()).subscribe(() => {
      this.confirmado.set(false);
      this.erro.set(null);
    });
  }

  isInvalid(name: CampoObrigatorio): boolean {
    const control = this.form.get(name);
    return !!control && control.invalid && (control.touched || this.submitted());
  }

  errorMessage(name: CampoObrigatorio): string {
    const errors = this.form.get(name)?.errors;
    if (!errors) return '';
    if (errors['required']) return 'Campo obrigatório';
    if (errors['minlength']) return `Mínimo de ${errors['minlength'].requiredLength} caracteres`;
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

    const request: MoldeRequest = {
      codigo: this.form.value.codigo!,
      descricao: this.form.value.descricao!,
      cavidadesPadrao: this.form.value.cavidadesPadrao!,
      situacao: this.form.value.situacao!,
      ativo: this.form.value.ativo ?? true,
    };

    this.moldeService.criar(request).subscribe({
      next: () => {
        this.salvando.set(false);
        this.confirmado.set(true);
        setTimeout(() => {
          this.router.navigate(['/moldes']);
        }, 800);
      },
      error: (err: unknown) => {
        this.salvando.set(false);
        this.confirmado.set(false);
        console.error('Erro ao cadastrar molde:', err);
        const error = err as { status?: number; error?: { message?: string } };
        if (error.status === 0) {
          this.erro.set('Não foi possível conectar ao servidor. Verifique se o backend está rodando.');
        } else if (error.status === 400) {
          const msg = error.error?.message || 'Dados inválidos. Verifique os campos.';
          this.erro.set(msg);
        } else if (error.status === 409) {
          this.erro.set('Já existe um molde com este código.');
        } else {
          this.erro.set('Erro ao cadastrar molde. Tente novamente.');
        }
      },
    });
  }

  onCancel(): void {
    this.form.reset(this.initialValue);
    this.submitted.set(false);
    this.confirmado.set(false);
    this.erro.set(null);
    this.router.navigate(['/moldes']);
  }
}