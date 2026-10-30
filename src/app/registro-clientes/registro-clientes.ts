import { Component, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, ValidatorFn, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { ClienteService, ClienteRequest } from '../services/cliente';

interface SelectOption {
  value: string;
  label: string;
}

const cnpjValidator: ValidatorFn = (control) => {
  const digits = String(control.value ?? '').replace(/\D/g, '');
  return !digits || digits.length === 14 ? null : { cnpj: true };
};

const maxLengthValidator = (max: number): ValidatorFn => (control) => {
  const value = String(control.value ?? '');
  return value.length <= max ? null : { maxlength: { requiredLength: max, actualLength: value.length } };
};

@Component({
  selector: 'app-registro-clientes',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './registro-clientes.html',
  styleUrl: './registro-clientes.scss',
})
export class RegistroClientes {
  private readonly fb = inject(FormBuilder);
  private readonly router = inject(Router);
  private readonly clienteService = inject(ClienteService);

  readonly estadoOptions: SelectOption[] = [
    { value: 'AC', label: 'AC' },
    { value: 'AL', label: 'AL' },
    { value: 'AP', label: 'AP' },
    { value: 'AM', label: 'AM' },
    { value: 'BA', label: 'BA' },
    { value: 'CE', label: 'CE' },
    { value: 'DF', label: 'DF' },
    { value: 'ES', label: 'ES' },
    { value: 'GO', label: 'GO' },
    { value: 'MA', label: 'MA' },
    { value: 'MT', label: 'MT' },
    { value: 'MS', label: 'MS' },
    { value: 'MG', label: 'MG' },
    { value: 'PA', label: 'PA' },
    { value: 'PB', label: 'PB' },
    { value: 'PR', label: 'PR' },
    { value: 'PE', label: 'PE' },
    { value: 'PI', label: 'PI' },
    { value: 'RJ', label: 'RJ' },
    { value: 'RN', label: 'RN' },
    { value: 'RS', label: 'RS' },
    { value: 'RO', label: 'RO' },
    { value: 'RR', label: 'RR' },
    { value: 'SC', label: 'SC' },
    { value: 'SP', label: 'SP' },
    { value: 'SE', label: 'SE' },
    { value: 'TO', label: 'TO' },
  ];

  readonly form = this.fb.group({
    codigo: ['', [Validators.required, maxLengthValidator(20)]],
    razaoSocial: ['', [Validators.required, maxLengthValidator(150)]],
    nomeFantasia: ['', [maxLengthValidator(150)]],
    cnpj: ['', [cnpjValidator, maxLengthValidator(18)]],
    cidade: ['', [maxLengthValidator(100)]],
    estado: ['', [maxLengthValidator(2)]],
    ativo: [true, []],
  });

  private readonly initialValue = this.form.getRawValue();

  readonly submitted = signal(false);
  readonly confirmado = signal(false);
  readonly salvando = signal(false);
  readonly erro = signal<string | null>(null);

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
    if (errors['cnpj']) return 'Informe um CNPJ com 14 dígitos';
    if (errors['maxlength']) return `Máximo de ${errors['maxlength'].requiredLength} caracteres`;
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

    const request: ClienteRequest = {
      codigo: this.form.value.codigo!,
      razaoSocial: this.form.value.razaoSocial!,
      nomeFantasia: this.form.value.nomeFantasia || null,
      cnpj: this.form.value.cnpj || null,
      cidade: this.form.value.cidade || null,
      estado: this.form.value.estado || null,
      ativo: this.form.value.ativo ?? true,
    };

    this.clienteService.criar(request).subscribe({
      next: () => {
        this.salvando.set(false);
        this.confirmado.set(true);
        setTimeout(() => {
          this.router.navigate(['/clientes']);
        }, 800);
      },
      error: (err: unknown) => {
        this.salvando.set(false);
        this.confirmado.set(false);
        console.error('Erro ao cadastrar cliente:', err);
        const error = err as { status?: number; error?: { message?: string } };
        if (error.status === 0) {
          this.erro.set('Não foi possível conectar ao servidor. Verifique se o backend está rodando.');
        } else if (error.status === 400) {
          const msg = error.error?.message || 'Dados inválidos. Verifique os campos.';
          this.erro.set(msg);
        } else if (error.status === 409) {
          this.erro.set('Já existe um cliente com este CNPJ.');
        } else {
          this.erro.set('Erro ao cadastrar cliente. Tente novamente.');
        }
      },
    });
  }

  onCancel(): void {
    this.form.reset(this.initialValue);
    this.submitted.set(false);
    this.confirmado.set(false);
    this.erro.set(null);
    this.router.navigate(['/clientes']);
  }
}