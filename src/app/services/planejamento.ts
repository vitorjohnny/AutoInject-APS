import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface PlanejamentoApi {
  id: number;
  codigo: string;
  descricao: string;
  dataInicio: string;
  dataFim: string;
  ativo: boolean;
}

export interface PaginaApi<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  number: number;
  size: number;
}

export interface PlanejamentoRequest {
  codigo: string;
  descricao: string;
  dataInicio: string;
  dataFim: string;
  ativo: boolean;
}

@Injectable({
  providedIn: 'root'
})
export class PlanejamentoService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = 'http://localhost:8080/api/planejamentos';

  listar(page: number, size: number): Observable<PaginaApi<PlanejamentoApi>> {
    const params = new HttpParams()
      .set('page', page)
      .set('size', size);

    return this.http.get<PaginaApi<PlanejamentoApi>>(
      this.apiUrl,
      { params }
    );
  }

  criar(planejamento: PlanejamentoRequest): Observable<PlanejamentoApi> {
    return this.http.post<PlanejamentoApi>(this.apiUrl, planejamento);
  }

  excluir(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}