import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface UsuarioApi {
    id: number;
    nome: string;
    email: string;
    perfil: string;
    ativo: boolean;
}

export interface PaginaApi<T> {
    content: T[];
    totalElements: number;
    totalPages: number;
    number: number;
    size: number;
}

export interface UsuarioRequest {
    nome: string;
    email: string;
    senha: string;
    perfil: string;
    ativo: boolean;
}

@Injectable({
    providedIn: 'root'
})
export class UsuarioService {
    private readonly http = inject(HttpClient);
    private readonly apiUrl = 'http://localhost:8080/api/usuarios';

    listar(page: number, size: number): Observable<PaginaApi<UsuarioApi>> {
        const params = new HttpParams()
            .set('page', page)
            .set('size', size);

        return this.http.get<PaginaApi<UsuarioApi>>(
            this.apiUrl,
            { params }
        );
    }

    criar(usuario: UsuarioRequest): Observable<UsuarioApi> {
        return this.http.post<UsuarioApi>(this.apiUrl, usuario);
    }

    excluir(id: number): Observable<void> {
        return this.http.delete<void>(`${this.apiUrl}/${id}`);
    }
}