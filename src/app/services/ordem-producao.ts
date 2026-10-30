import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface OrdemProducaoApi {
    id: number;
    numero: string;
    clienteId: number;
    clienteCodigo: string | null;
    clienteRazaoSocial: string | null;
    produtoId: number;
    produtoCodigo: string | null;
    produtoDescricao: string | null;
    quantidadePlanejada: number;
    quantidadeProduzida: number;
    dataEntrega: string;
    prioridade: number;
    status: string;
    maquina: string | null;
    ativo: boolean;
}

export interface PaginaApi<T> {
    content: T[];
    totalElements: number;
    totalPages: number;
    number: number;
    size: number;
}

export interface OrdemProducaoRequest {
    numero: string;
    clienteId: number;
    produtoId: number;
    quantidadePlanejada: number;
    quantidadeProduzida: number;
    dataEntrega: string;
    prioridade: number;
    status: string;
    ativo: boolean;
}

@Injectable({
    providedIn: 'root'
})
export class OrdemProducaoService {
    private readonly http = inject(HttpClient);
    private readonly apiUrl = 'http://localhost:8080/api/ordens-producao';

    listar(page: number, size: number): Observable<PaginaApi<OrdemProducaoApi>> {
        const params = new HttpParams()
            .set('page', page)
            .set('size', size);

        return this.http.get<PaginaApi<OrdemProducaoApi>>(
            this.apiUrl,
            { params }
        );
    }

    criar(ordem: OrdemProducaoRequest): Observable<OrdemProducaoApi> {
        return this.http.post<OrdemProducaoApi>(this.apiUrl, ordem);
    }

    excluir(id: number): Observable<void> {
        return this.http.delete<void>(`${this.apiUrl}/${id}`);
    }
}