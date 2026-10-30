import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface ParametroProducaoApi {
    id: number;
    produtoId: number;
    produtoCodigo: string | null;
    produtoDescricao: string | null;
    maquinaId: number;
    maquinaCodigo: string | null;
    maquinaNome: string | null;
    moldeId: number;
    moldeCodigo: string | null;
    moldeDescricao: string | null;
    cicloSegundos: number;
    ativo: boolean;
}

export interface PaginaApi<T> {
    content: T[];
    totalElements: number;
    totalPages: number;
    number: number;
    size: number;
}

export interface ParametroProducaoRequest {
    produtoId: number;
    maquinaId: number;
    moldeId: number;
    cicloSegundos: number;
    ativo: boolean;
}

@Injectable({
    providedIn: 'root'
})
export class ParametroProducaoService {
    private readonly http = inject(HttpClient);
    private readonly apiUrl = 'http://localhost:8080/api/parametros-producao';

    listar(page: number, size: number): Observable<PaginaApi<ParametroProducaoApi>> {
        const params = new HttpParams()
            .set('page', page)
            .set('size', size);

        return this.http.get<PaginaApi<ParametroProducaoApi>>(
            this.apiUrl,
            { params }
        );
    }

    criar(parametro: ParametroProducaoRequest): Observable<ParametroProducaoApi> {
        return this.http.post<ParametroProducaoApi>(this.apiUrl, parametro);
    }

    excluir(id: number): Observable<void> {
        return this.http.delete<void>(`${this.apiUrl}/${id}`);
    }
}