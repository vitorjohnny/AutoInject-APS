import { Injectable } from '@angular/core';
import { Produto } from '../models';
import { FakeCrudService } from './fake-crud.service';

@Injectable({ providedIn: 'root' })
export class ProdutoFakeService extends FakeCrudService<Produto> {
  constructor() {
    super();
    this.seed([
      { id: 1, codigo: 'PRT-001', descricao: 'Tampa redonda 50mm', moldeId: 1, unidade: 'un', peso: 12.5, status: 'ativo' },
      { id: 2, codigo: 'PRT-002', descricao: 'Corpo cilíndrico 100mm', moldeId: 2, unidade: 'un', peso: 45, status: 'ativo' },
      { id: 3, codigo: 'PRT-003', descricao: 'Adapter macho', moldeId: 1, unidade: 'un', status: 'inativo' },
    ]);
  }
}
