import { Component, signal, inject, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { LucideUpload, LucideX, LucideRefreshCw, LucideCheck, LucideAlertCircle, LucideTrash2, LucideClock } from '@lucide/angular';

interface ArquivoSelecao {
  arquivo: File;
  tamanho: string;
  tipo: string;
  invalido: boolean;
  motivo?: string;
}

interface ImportacaoPreviewResponse {
  previewId: string;
  arquivo: string;
  tipoArquivo: string;
  tamanhoBytes: number;
  linhasLidas: number;
  registrosValidos: number;
  registrosInvalidos: number;
  erros: ImportacaoErro[];
  dadosParaImportar: ImportacaoRegistro[];
}

interface ImportacaoErro {
  linha: number;
  campo: string;
  mensagem: string;
}

interface ImportacaoRegistro {
  tipo: string;
  identificador: string;
  resumo: string;
  jaExiste?: boolean;
}

interface ImportacaoCarteiraResponse {
  linhasLidas: number;
  clientesImportados: number;
  produtosImportados: number;
  ordensImportadas: number;
  maquinasImportados: number;
  moldesImportados: number;
  parametrosImportados: number;
  itensCronogramaImportados: number;
  planejamento: string;
  arquivo: string;
}

interface HistoricoImportacao {
  id: number;
  usuarioResponsavel: string;
  nomeArquivo: string;
  tipoArquivo: string;
  tamanhoBytes: number;
  status: string;
  registrosLidos: number;
  registrosValidos: number;
  registrosInvalidos: number;
  resultadoJson: string;
  dataImportacao: string;
  arquivoOrigem: string;
}

@Component({
  selector: 'app-importacao-arquivos',
  imports: [CommonModule, FormsModule, LucideUpload, LucideX, LucideRefreshCw, LucideCheck, LucideAlertCircle, LucideTrash2, LucideClock],
  styleUrl: './importacao-arquivos.css',
  templateUrl: './importacao-arquivos.html',
})
export class ImportacaoArquivos implements OnInit, OnDestroy {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = 'http://localhost:8080/api/importacao';

  readonly arquivos = signal<ArquivoSelecao[]>([]);
  readonly preview = signal<ImportacaoPreviewResponse | null>(null);
  readonly resultado = signal<ImportacaoCarteiraResponse | null>(null);
  readonly historico = signal<HistoricoImportacao[]>([]);
  readonly erro = signal<string | null>(null);
  readonly enviando = signal(false);
  readonly confirmando = signal(false);
  readonly progresso = signal(0);
  readonly dropAtivo = signal(false);
  readonly carregandoHistorico = signal(false);

  readonly iconeUpload = LucideUpload;
  readonly iconeRemover = LucideX;
  readonly iconeProcessar = LucideRefreshCw;
  readonly iconeConfirmar = LucideCheck;
  readonly iconeAlerta = LucideAlertCircle;
  readonly iconeExcluir = LucideTrash2;
  readonly iconeClock = LucideClock;

  get previewArquivo(): string | null {
    return this.preview()?.arquivo ?? null;
  }

  get previewTamanho(): number | null {
    return this.preview()?.tamanhoBytes ?? null;
  }

  get previewValidos(): number {
    return this.preview()?.registrosValidos ?? 0;
  }

  get previewInvalidos(): number {
    return this.previewErros.length;
  }

  get previewParaAtualizar(): number {
    return this.previewRegistros.filter(r => r.jaExiste === true).length;
  }

  get previewNaoEncontrados(): number {
    return this.previewErros.filter(e => e.mensagem.toLowerCase().includes("não encontrado")).length;
  }

  get previewLidas(): number {
    return this.preview()?.linhasLidas ?? 0;
  }

  get previewErros(): ImportacaoErro[] {
    return this.preview()?.erros ?? [];
  }

  get previewRegistros(): ImportacaoRegistro[] {
    return this.preview()?.dadosParaImportar ?? [];
  }

  get temErros(): boolean {
    return this.previewErros.length > 0;
  }

  ngOnInit(): void {
    window.addEventListener('dragover', this.onWindowDragOver.bind(this));
    window.addEventListener('drop', this.onWindowDrop.bind(this));
    this.carregarHistorico();
  }

  ngOnDestroy(): void {
    window.removeEventListener('dragover', this.onWindowDragOver.bind(this));
    window.removeEventListener('drop', this.onWindowDrop.bind(this));
  }

  async carregarHistorico(): Promise<void> {
    this.carregandoHistorico.set(true);
    try {
      const resposta = await this.http.get<HistoricoImportacao[]>(`${this.apiUrl}/historico`).toPromise();
      this.historico.set(resposta ?? []);
    } catch (err: any) {
      console.error('[ImportacaoArquivos] Erro ao carregar histórico:', err);
      this.historico.set([]);
    } finally {
      this.carregandoHistorico.set(false);
    }
  }

  async excluirHistorico(id: number): Promise<void> {
    try {
      await this.http.delete(`${this.apiUrl}/historico/${id}`).toPromise();
      this.historico.update((lista) => lista.filter((h) => h.id !== id));
    } catch (err: any) {
      this.erro.set(err?.error?.message || err?.message || 'Erro ao excluir histórico.');
    }
  }

  private onWindowDragOver(event: DragEvent): void {
    event.preventDefault();
  }

  private onWindowDrop(event: DragEvent): void {
    event.preventDefault();
  }

  onDragOver(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();
    this.dropAtivo.set(true);
  }

  onDragLeave(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();
    this.dropAtivo.set(false);
  }

  onDrop(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();
    this.dropAtivo.set(false);
    const files = event.dataTransfer?.files;
    if (files) this.adicionarArquivos(Array.from(files));
  }

  abrirSeletorArquivos(event: MouseEvent, fileInput: HTMLInputElement): void {
    // Evitar abrir o seletor se o clique originou de um botão/link interno
    const alvo = event.target as HTMLElement;
    const dentroDoBotao = alvo.closest('button, a');
    if (dentroDoBotao) return;

    fileInput.value = '';
    fileInput.click();
  }

  selecionarArquivos(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files) this.adicionarArquivos(Array.from(input.files));
    input.value = '';
  }

  private adicionarArquivos(files: File[]): void {
    const MAX_TAMANHO = 10 * 1024 * 1024;
    const permitidas = ['xlsx', 'csv'];
    const novos: ArquivoSelecao[] = [];

    for (const arquivo of files) {
      const nome = arquivo.name ?? '';
      const partes = nome.split('.');
      const extensao = partes.length > 1 ? partes.pop()?.toLowerCase() : '';
      const tamanho = arquivo.size ?? 0;
      let invalido = false;
      let motivo = '';

      if (!extensao) {
        invalido = true;
        motivo = 'Arquivo sem extensão reconhecida. Use .xlsx ou .csv.';
      } else if (!permitidas.includes(extensao)) {
        invalido = true;
        motivo = `Formato não suportado: .${extensao}. Use .xlsx ou .csv.`;
      } else if (tamanho > MAX_TAMANHO) {
        invalido = true;
        motivo = `Arquivo excede 10 MB (${this.formatarTamanho(tamanho)}).`;
      } else if (tamanho === 0) {
        invalido = true;
        motivo = 'Arquivo vazio.';
      }

      novos.push({
        arquivo,
        tamanho: this.formatarTamanho(tamanho),
        tipo: extensao ? `.${extensao}` : '',
        invalido,
        motivo,
      });
    }

    this.arquivos.update((lista) => [...lista, ...novos]);
    this.erro.set(null);
  }

  removerArquivo(index: number): void {
    this.arquivos.update((lista) => lista.filter((_, i) => i !== index));
    if (this.arquivos().length === 0) {
      this.preview.set(null);
      this.resultado.set(null);
    }
  }

  limpar(): void {
    this.arquivos.set([]);
    this.preview.set(null);
    this.resultado.set(null);
    this.erro.set(null);
    this.progresso.set(0);
    this.enviando.set(false);
    this.confirmando.set(false);
  }

  async enviarArquivo(): Promise<void> {
    const validos = this.arquivos().filter((a) => !a.invalido);
    if (validos.length === 0) {
      this.erro.set('Nenhum arquivo válido para enviar.');
      return;
    }

    const arquivo = validos[0];
    this.enviando.set(true);
    this.progresso.set(0);
    this.erro.set(null);
    this.preview.set(null);
    this.resultado.set(null);

    try {
      const formData = new FormData();
      const fileToSend = arquivo.arquivo;
      if (!fileToSend) throw new Error('Arquivo não encontrado.');
      formData.append('arquivo', fileToSend);

      const resposta = await this.http
        .post<ImportacaoPreviewResponse>(`${this.apiUrl}/preview`, formData)
        .toPromise();
      if (!resposta) throw new Error('Sem resposta do servidor.');

      await this.animarProgresso(fileToSend.size);
      this.progresso.set(100);
      this.preview.set(resposta);
    } catch (err: any) {
      const msg = err?.error?.message || err?.message || 'Erro ao enviar o arquivo para análise.';
      this.erro.set(msg);
      console.error('[ImportacaoArquivos] Erro ao enviar:', err);
    } finally {
      this.enviando.set(false);
    }
  }

  private animarProgresso(tamanhoBytes: number): Promise<void> {
    return new Promise((resolve) => {
      const duracao = Math.min(2000, Math.max(800, tamanhoBytes / 5000));
      let atual = 0;
      const intervalo = setInterval(() => {
        atual += 10;
        if (atual >= 90) {
          clearInterval(intervalo);
          resolve();
        } else {
          this.progresso.set(atual);
        }
      }, duracao / 10);
    });
  }

  async confirmarImportacao(): Promise<void> {
    const p = this.preview();
    if (!p) return;

    this.confirmando.set(true);
    this.erro.set(null);

    try {
      const resposta = await this.http
        .post<ImportacaoCarteiraResponse>(
          `${this.apiUrl}/confirmar`,
          null,
          {
            params: {
              previewId: p.previewId,
              usuarioResponsavel: 'equipe.makko@autoinject.com',
            },
          }
        )
        .toPromise();

      if (!resposta) throw new Error('Sem resposta do servidor.');

      this.resultado.set(resposta);
      this.progresso.set(0);
    } catch (err: any) {
      this.erro.set(err?.error?.message || err?.message || 'Erro ao confirmar a importação.');
    } finally {
      this.confirmando.set(false);
    }
  }

  private formatarTamanho(bytes: number): string {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const tamanhos = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + tamanhos[i];
  }
}
