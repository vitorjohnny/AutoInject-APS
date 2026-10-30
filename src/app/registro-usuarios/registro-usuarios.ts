import { Component, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { UsuarioService, UsuarioRequest } from '../services/usuario';

interface Perfil {
  valor: string;
  rotulo: string;
}

@Component({
  selector: 'app-registro-usuarios',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './registro-usuarios.html',
  styleUrl: './registro-usuarios.scss',
})
export class RegistroUsuarios {
  private readonly fb = inject(FormBuilder);
  private readonly router = inject(Router);
  private readonly usuarioService = inject(UsuarioService);

  readonly perfis: Perfil[] = [
    { valor: 'ADMIN', rotulo: 'Administrador' },
    { valor: 'PLANEJADOR', rotulo: 'Planejador' },
    { valor: 'OPERADOR', rotulo: 'Operador' },
    { valor: 'VISUALIZADOR', rotulo: 'Visualizador' },
  ];

  readonly submitted = signal(false);
  readonly confirmado = signal(false);
  readonly salvando = signal(false);
  readonly erro = signal<string | null>(null);

  readonly form = this.fb.group({
    nome: ['', [Validators.required, Validators.minLength(3)]],
    email: ['', [Validators.required, Validators.email]],
    senha: ['', [Validators.required, Validators.minLength(6)]],
    perfil: ['', [Validators.required]],
    ativo: [true, []],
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
    if (errors['email']) return 'Informe um e-mail válido';
    if (errors['minlength']) return `Mínimo de ${errors['minlength'].requiredLength} caracteres`;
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

    const request: UsuarioRequest = {
      nome: this.form.value.nome!,
      email: this.form.value.email!,
      senha: this.form.value.senha!,
      perfil: this.form.value.perfil!,
      ativo: this.form.value.ativo ?? true,
    };

    this.usuarioService.criar(request).subscribe({
      next: () => {
        this.salvando.set(false);
        this.confirmado.set(true);
        setTimeout(() => {
          this.router.navigate(['/usuarios']);
        }, 800);
      },
      error: (err: unknown) => {
        this.salvando.set(false);
        this.confirmado.set(false);
        console.error('Erro ao cadastrar usuário:', err);
        const error = err as { status?: number; error?: { message?: string } | Record<string, string> };
        if (error.status === 0) {
          this.erro.set('Não foi possível conectar ao servidor. Verifique se o backend está rodando.');
        } else if (error.status === 400) {
          const backendError = error.error as Record<string, string>;
          if (backendError && typeof backendError === 'object' && !backendError['message']) {
            const messages = Object.values(backendError).join(', ');
            this.erro.set(messages || 'Dados inválidos. Verifique os campos.');
          } else {
            const msg = (error.error as { message?: string })?.message || 'Dados inválidos. Verifique os campos.';
            this.erro.set(msg);
          }
        } else if (error.status === 409) {
          const msg = (error.error as { message?: string })?.message || 'Já existe um usuário com este e-mail.';
          this.erro.set(msg);
        } else {
          this.erro.set('Erro ao cadastrar usuário. Tente novamente.');
        }
      },
    });
  }

  onCancel(): void {
    this.form.reset(this.initialValue);
    this.submitted.set(false);
    this.confirmado.set(false);
    this.erro.set(null);
    this.router.navigate(['/usuarios']);
  }
}