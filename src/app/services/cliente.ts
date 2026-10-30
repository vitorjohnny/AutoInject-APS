
import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface ClienteApi {
    id: number;
    codigo: string;
    razaoSocial: string;
    nomeFantasia: string | null;
    cnpj: string | null;
    cidade: string | null;
    estado: string | null;
    ativo: boolean;
}

export interface PaginaApi<T> {
    content: T[];
    totalElements: number;
    totalPages: number;
    number: number;
    size: number;
}

export interface ClienteRequest {
    codigo: string;
    razaoSocial: string;
    nomeFantasia?: string | null;
    cnpj?: string | null;
    cidade?: string | null;
    estado?: string | null;
    ativo: boolean;
}

@Injectable({
    providedIn: 'root'
})
export class ClienteService {
    private readonly http = inject(HttpClient);
    private readonly apiUrl = 'http://localhost:8080/api/clientes';

    listar(page: number, size: number): Observable<PaginaApi<ClienteApi>> {
        const params = new HttpParams()
            .set('page', page)
            .set('size', size);

        return this.http.get<PaginaApi<ClienteApi>>(
            this.apiUrl,
            { params }
        );
    }

    criar(cliente: ClienteRequest): Observable<ClienteApi> {
        return this.http.post<ClienteApi>(this.apiUrl, cliente);
    }

    excluir(id: number): Observable<void> {
        return this.http.delete<void>(`${this.apiUrl}/${id}`);
    }
}