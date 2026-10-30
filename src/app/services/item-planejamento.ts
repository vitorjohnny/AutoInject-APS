
import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface ItemPlanejamentoApi {
  id: number;

  planejamentoId: number;
  planejamento: string;

  ordemProducaoId: number;
  ordemProducao: string;

  maquinaId: number;
  maquina: string;

  moldeId: number | null;
  molde: string | null;

  inicioPrevisto: string;
  fimPrevisto: string;
  inicioReal: string | null;
  fimReal: string | null;

  quantidadeProgramada: number;
  sequencia: number;

  status: string;
  riscoAtraso: boolean;
  ativo: boolean;
}

export interface ItemPlanejamentoRequest {
  planejamentoId: number;
  ordemProducaoId: number;
  maquinaId: number;
  moldeId: number | null;

  inicioPrevisto: string;
  fimPrevisto: string;
  inicioReal?: string | null;
  fimReal?: string | null;

  quantidadeProgramada: number;
  sequencia: number;
  status: string;
  ativo: boolean;
  riscoAtraso: boolean;
}

@Injectable({
  providedIn: 'root'
})
export class ItemPlanejamentoService {

  private readonly http = inject(HttpClient);

  private readonly apiUrl =
    'http://localhost:8080/api/itens-planejamento';

  listar(planejamentoId?: number): Observable<ItemPlanejamentoApi[]> {
    const params = new HttpParams();

    if (planejamentoId !== undefined) {
      params.set('planejamentoId', planejamentoId.toString());
    }

    return this.http.get<ItemPlanejamentoApi[]>(
      this.apiUrl,
      { params }
    );
  }

  buscarPorId(id: number): Observable<ItemPlanejamentoApi> {
    return this.http.get<ItemPlanejamentoApi>(
      `${this.apiUrl}/${id}`
    );
  }

  criar(item: ItemPlanejamentoRequest): Observable<ItemPlanejamentoApi> {
    return this.http.post<ItemPlanejamentoApi>(
      this.apiUrl,
      item
    );
  }

  atualizar(
    id: number,
    item: ItemPlanejamentoRequest
  ): Observable<ItemPlanejamentoApi> {
    return this.http.put<ItemPlanejamentoApi>(
      `${this.apiUrl}/${id}`,
      item
    );
  }

  excluir(id: number): Observable<void> {
    return this.http.delete<void>(
      `${this.apiUrl}/${id}`
    );
  }
}
