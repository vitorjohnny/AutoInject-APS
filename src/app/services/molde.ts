import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface MoldeApi {
    id: number;
    codigo: string;
    descricao: string;
    cavidadesPadrao: number;
    situacao: string;
    ativo: boolean;
}

export interface PaginaApi<T> {
    content: T[];
    totalElements: number;
    totalPages: number;
    number: number;
    size: number;
}

export interface MoldeRequest {
    codigo: string;
    descricao: string;
    cavidadesPadrao: number;
    situacao: string;
    ativo: boolean;
}

@Injectable({
    providedIn: 'root'
})
export class MoldeService {
    private readonly http = inject(HttpClient);
    private readonly apiUrl = 'http://localhost:8080/api/moldes';

    listar(page: number, size: number): Observable<PaginaApi<MoldeApi>> {
        const params = new HttpParams()
            .set('page', page)
            .set('size', size);

        return this.http.get<PaginaApi<MoldeApi>>(
            this.apiUrl,
            { params }
        );
    }

    criar(molde: MoldeRequest): Observable<MoldeApi> {
        return this.http.post<MoldeApi>(this.apiUrl, molde);
    }

    excluir(id: number): Observable<void> {
        return this.http.delete<void>(`${this.apiUrl}/${id}`);
    }
}