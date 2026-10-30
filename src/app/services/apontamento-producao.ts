import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface ApontamentoProducaoApi {
    id: number;
    ordem: string;
    operador: string;
    maquina: string;
    quantidade: number;
    turno: string;
    dataHora: string;
    ativo: boolean;
}

export interface PaginaApi<T> {
    content: T[];
    totalElements: number;
    totalPages: number;
    number: number;
    size: number;
}

export interface ApontamentoProducaoRequest {
    ordem: string;
    operador: string;
    maquina: string;
    quantidade: number;
    turno: string;
    dataHora: string;
    ativo: boolean;
}

@Injectable({
    providedIn: 'root'
})
export class ApontamentoProducaoService {
    private readonly http = inject(HttpClient);
    private readonly apiUrl = 'http://localhost:8080/api/apontamentos-producao';

    listar(page: number, size: number): Observable<PaginaApi<ApontamentoProducaoApi>> {
        const params = new HttpParams()
            .set('page', page)
            .set('size', size);

        return this.http.get<PaginaApi<ApontamentoProducaoApi>>(
            this.apiUrl,
            { params }
        );
    }

    criar(apontamento: ApontamentoProducaoRequest): Observable<ApontamentoProducaoApi> {
        return this.http.post<ApontamentoProducaoApi>(this.apiUrl, apontamento);
    }

    excluir(id: number): Observable<void> {
        return this.http.delete<void>(`${this.apiUrl}/${id}`);
    }
}