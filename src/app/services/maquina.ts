import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface MaquinaApi {
    id: number;
    codigo: string;
    nome: string;
    setor: string;
    tonelagem: number;
    capacidade: number;
    situacao: string;
    maquinaFixa: boolean;
    ativo: boolean;
}

export interface PaginaApi<T> {
    content: T[];
    totalElements: number;
    totalPages: number;
    number: number;
    size: number;
}

export interface MaquinaRequest {
    codigo: string;
    nome: string;
    setor: string;
    tonelagem: number;
    capacidade: number;
    situacao: string;
    maquinaFixa: boolean;
    ativo: boolean;
}

@Injectable({
    providedIn: 'root'
})
export class MaquinaService {
    private readonly http = inject(HttpClient);
    private readonly apiUrl = 'http://localhost:8080/api/maquinas';

    listar(page: number, size: number): Observable<PaginaApi<MaquinaApi>> {
        const params = new HttpParams()
            .set('page', page)
            .set('size', size);

        return this.http.get<PaginaApi<MaquinaApi>>(
            this.apiUrl,
            { params }
        );
    }

    criar(maquina: MaquinaRequest): Observable<MaquinaApi> {
        return this.http.post<MaquinaApi>(this.apiUrl, maquina);
    }

    excluir(id: number): Observable<void> {
        return this.http.delete<void>(`${this.apiUrl}/${id}`);
    }
}