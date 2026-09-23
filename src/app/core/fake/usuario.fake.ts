import { Injectable } from '@angular/core';
import { Usuario } from '../models';
import { FakeCrudService } from './fake-crud.service';

@Injectable({ providedIn: 'root' })
export class UsuarioFakeService extends FakeCrudService<Usuario> {
  constructor() {
    super();
    this.seed([
      { id: 1, nome: 'Ana Souza', email: 'ana@makko.com', perfil: 'Admin', status: 'ativo' },
      { id: 2, nome: 'Bruno Lima', email: 'bruno@makko.com', perfil: 'Integrante', status: 'ativo' },
      { id: 3, nome: 'Carla Dias', email: 'carla@makko.com', perfil: 'Integrante', status: 'inativo' },
    ]);
  }
}
