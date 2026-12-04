import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface ImportacaoCarteiraResumo {
  arquivo: string;
  linhasLidas: number;
  clientesImportados: number;
  produtosImportados: number;
  ordensImportadas: number;
  maquinasImportadas: number;
  moldesImportados: number;
  parametrosImportados: number;
  itensCronogramaImportados: number;
  planejamento: string;
}

@Injectable({ providedIn: 'root' })
export class ImportacaoCarteiraService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = 'http://localhost:8080/api/importacao/carteiras';

  importar(arquivo: File): Observable<ImportacaoCarteiraResumo> {
    const dados = new FormData();
    dados.append('arquivo', arquivo);
    return this.http.post<ImportacaoCarteiraResumo>(this.apiUrl, dados);
  }
}
