import { Component, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';

import { OrdemProducaoService, OrdemProducaoRequest } from '../services/ordem-producao';
import { ProdutoService, ProdutoApi, PaginaApi } from '../services/produto';
import { ClienteService, ClienteApi } from '../services/cliente';

interface SelectOption {
  value: string;
  label: string;
}

@Component({
  selector: 'app-registro-ordens-prod',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './registro-ordens-prod.html',
  styleUrl: './registro-ordens-prod.scss',
})
export class RegistroOrdensProd {
  private readonly fb = inject(FormBuilder);
  private readonly router = inject(Router);
  private readonly ordemService = inject(OrdemProducaoService);
  private readonly produtoService = inject(ProdutoService);
  private readonly clienteService = inject(ClienteService);

  clientes: { value: string; label: string }[] = [];
  produtos: { value: string; label: string }[] = [];

  carregandoClientes = false;
  carregandoProdutos = false;

  readonly submitted = signal(false);
  readonly confirmado = signal(false);
  readonly salvando = signal(false);
  readonly erro = signal<string | null>(null);

  readonly form = this.fb.group({
    numero: ['', [Validators.required]],
    clienteId: ['', [Validators.required]],
    produtoId: ['', [Validators.required]],
    quantidadePlanejada: [null as number | null, [Validators.required, Validators.min(1)]],
    quantidadeProduzida: [0, [Validators.min(0)]],
    dataEntrega: ['', [Validators.required]],
    prioridade: [1, [Validators.required, Validators.min(1)]],
    status: ['planejada', [Validators.required]],
    arquivoOrigem: [''],
    dataImportacao: [''],
    ativo: [true, []],
  });

  private readonly initialValue = this.form.getRawValue();

  constructor() {
    this.form.valueChanges.pipe(takeUntilDestroyed()).subscribe(() => {
      this.confirmado.set(false);
      this.erro.set(null);
    });
    this.carregarClientes();
    this.carregarProdutos();
  }

  carregarClientes(): void {
    this.carregandoClientes = true;
    this.clienteService.listar(0, 100).subscribe({
      next: (pagina) => {
        this.clientes = pagina.content.map((c) => ({
          value: String(c.id),
          label: `${c.codigo} - ${c.razaoSocial}`,
        }));
        this.carregandoClientes = false;
      },
      error: () => {
        this.carregandoClientes = false;
      },
    });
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

  isInvalid(name: string): boolean {
    const control = this.form.get(name);
    return !!control && control.invalid && (control.touched || this.submitted());
  }

  errorMessage(name: string): string {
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

    const request: OrdemProducaoRequest = {
      numero: this.form.value.numero!,
      clienteId: Number(this.form.value.clienteId),
      produtoId: Number(this.form.value.produtoId),
      quantidadePlanejada: this.form.value.quantidadePlanejada!,
      quantidadeProduzida: this.form.value.quantidadeProduzida ?? 0,
      dataEntrega: this.form.value.dataEntrega!,
      prioridade: this.form.value.prioridade!,
      status: this.form.value.status!,
      ativo: this.form.value.ativo ?? true,
    };

    this.ordemService.criar(request).subscribe({
      next: () => {
        this.salvando.set(false);
        this.confirmado.set(true);
        setTimeout(() => {
          this.router.navigate(['/ordens-producao']);
        }, 800);
      },
      error: (err: unknown) => {
        this.salvando.set(false);
        this.confirmado.set(false);
        console.error('Erro ao cadastrar ordem:', err);
        const error = err as { status?: number; error?: { message?: string } };
        if (error.status === 0) {
          this.erro.set('Não foi possível conectar ao servidor. Verifique se o backend está rodando.');
        } else if (error.status === 400) {
          const msg = error.error?.message || 'Dados inválidos. Verifique os campos.';
          this.erro.set(msg);
        } else if (error.status === 409) {
          this.erro.set('Já existe uma ordem com este número.');
        } else {
          this.erro.set('Erro ao cadastrar ordem de produção. Tente novamente.');
        }
      },
    });
  }

  onCancel(): void {
    this.form.reset({ numero: '', clienteId: '', produtoId: '', quantidadePlanejada: null, quantidadeProduzida: 0, dataEntrega: '', prioridade: 1, status: 'planejada', arquivoOrigem: '', dataImportacao: '', ativo: true });
    this.submitted.set(false);
    this.confirmado.set(false);
    this.erro.set(null);
    this.router.navigate(['/ordens-producao']);
  }
}