import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface ProdutoApi {
    id: number;
    codigo: string;
    descricao: string;
    unidadeMedida: string | null;
    montado: boolean;
    ativo: boolean;
    clienteId: number | null;
}

export interface PaginaApi<T> {
    content: T[];
    totalElements: number;
    totalPages: number;
    number: number;
    size: number;
}

export interface ProdutoRequest {
    codigo: string;
    descricao: string;
    unidadeMedida?: string | null;
    montado: boolean;
    ativo: boolean;
    clienteId: number;
}

@Injectable({
    providedIn: 'root'
})
export class ProdutoService {
    private readonly http = inject(HttpClient);
    private readonly apiUrl = 'http://localhost:8080/api/produtos';

    listar(page: number, size: number): Observable<PaginaApi<ProdutoApi>> {
        const params = new HttpParams()
            .set('page', page)
            .set('size', size);

        return this.http.get<PaginaApi<ProdutoApi>>(
            this.apiUrl,
            { params }
        );
    }

    criar(produto: ProdutoRequest): Observable<ProdutoApi> {
        return this.http.post<ProdutoApi>(this.apiUrl, produto);
    }

    excluir(id: number): Observable<void> {
        return this.http.delete<void>(`${this.apiUrl}/${id}`);
    }
}