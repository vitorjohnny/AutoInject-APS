import { Component, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { ProdutoService, ProdutoRequest } from '../services/produto';
import { ClienteService, ClienteApi, PaginaApi } from '../services/cliente';

interface Opcao {
  valor: string;
  rotulo: string;
}

type CampoObrigatorio = 'codigo' | 'descricao' | 'cliente' | 'unidade';

@Component({
  selector: 'app-registro-produtos',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './registro-produtos.html',
  styleUrl: './registro-produtos.scss',
})
export class RegistroProdutos {
  private readonly fb = inject(FormBuilder);
  private readonly router = inject(Router);
  private readonly produtoService = inject(ProdutoService);
  private readonly clienteService = inject(ClienteService);

  readonly unidades: Opcao[] = [
    { valor: 'UN', rotulo: 'Unidade (UN)' },
    { valor: 'PC', rotulo: 'Peça (PC)' },
    { valor: 'CX', rotulo: 'Caixa (CX)' },
    { valor: 'KG', rotulo: 'Quilograma (KG)' },
    { valor: 'M', rotulo: 'Metro (M)' },
    { valor: 'L', rotulo: 'Litro (L)' },
  ];

  clientes: Opcao[] = [];
  carregandoClientes = false;

  readonly submitted = signal(false);
  readonly confirmado = signal(false);
  readonly salvando = signal(false);
  readonly erro = signal<string | null>(null);

  readonly form = this.fb.group({
    codigo: ['', [Validators.required]],
    descricao: ['', [Validators.required, Validators.minLength(3)]],
    cliente: ['', [Validators.required]],
    unidade: ['', [Validators.required]],
    produtoMontado: [true, []],
    ativo: [true, []],
  });

  private readonly initialValue = this.form.getRawValue();

  constructor() {
    this.form.valueChanges.pipe(takeUntilDestroyed()).subscribe(() => {
      this.confirmado.set(false);
      this.erro.set(null);
    });
    this.carregarClientes();
  }

  carregarClientes(): void {
    this.carregandoClientes = true;
    this.clienteService.listar(0, 100).subscribe({
      next: (pagina: PaginaApi<ClienteApi>) => {
        this.clientes = pagina.content.map((c: ClienteApi) => ({
          valor: String(c.id),
          rotulo: `${c.codigo} - ${c.razaoSocial}`,
        }));
        this.carregandoClientes = false;
      },
      error: (erro: unknown) => {
        console.error('Erro ao carregar clientes:', erro);
        this.carregandoClientes = false;
      },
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

    const request: ProdutoRequest = {
      codigo: this.form.value.codigo!,
      descricao: this.form.value.descricao!,
      unidadeMedida: this.form.value.unidade || null,
      montado: this.form.value.produtoMontado ?? true,
      ativo: this.form.value.ativo ?? true,
      clienteId: Number(this.form.value.cliente),
    };

    this.produtoService.criar(request).subscribe({
      next: () => {
        this.salvando.set(false);
        this.confirmado.set(true);
        setTimeout(() => {
          this.router.navigate(['/produtos']);
        }, 800);
      },
      error: (err: unknown) => {
        this.salvando.set(false);
        this.confirmado.set(false);
        console.error('Erro ao cadastrar produto:', err);
        const error = err as { status?: number; error?: { message?: string } | Record<string, string> };
        if (error.status === 0) {
          this.erro.set('Não foi possível conectar ao servidor. Verifique se o backend está rodando.');
        } else if (error.status === 400) {
          const backendError = error.error as Record<string, string>;
          if (backendError && typeof backendError === 'object' && !backendError['message']) {
            // Validation errors with field names
            const messages = Object.values(backendError).join(', ');
            this.erro.set(messages || 'Dados inválidos. Verifique os campos.');
          } else {
            const msg = (error.error as { message?: string })?.message || 'Dados inválidos. Verifique os campos.';
            this.erro.set(msg);
          }
        } else if (error.status === 404) {
          const msg = (error.error as { message?: string })?.message || 'Cliente não encontrado.';
          this.erro.set(msg);
        } else if (error.status === 409) {
          const msg = (error.error as { message?: string })?.message || 'Já existe um produto com este código.';
          this.erro.set(msg);
        } else {
          this.erro.set('Erro ao cadastrar produto. Tente novamente.');
        }
      },
    });
  }

  onCancel(): void {
    this.form.reset(this.initialValue);
    this.submitted.set(false);
    this.confirmado.set(false);
    this.erro.set(null);
    this.router.navigate(['/produtos']);
  }
}