import { Injectable } from '@angular/core';
import { Cliente } from '../models';
import { FakeCrudService } from './fake-crud.service';

@Injectable({ providedIn: 'root' })
export class ClienteFakeService extends FakeCrudService<Cliente> {
  constructor() {
    super();
    this.seed([
      {
        id: 1, nome: 'Indústria Alfa Ltda', documento: '12.345.678/0001-90', email: 'contato@alfa.com',
        telefone: '(11) 99999-0001', cep: '01001-000', logradouro: 'Praça da Sé', numero: '100',
        complemento: '', bairro: 'Sé', cidade: 'São Paulo', uf: 'SP', status: 'ativo',
      },
      {
        id: 2, nome: 'Beta Comércio ME', documento: '987.654.321-00', email: 'beta@beta.com',
        telefone: '(21) 98888-0002', cep: '20040-020', logradouro: 'Av. Rio Branco', numero: '200',
        complemento: 'Sala 5', bairro: 'Centro', cidade: 'Rio de Janeiro', uf: 'RJ', status: 'ativo',
      },
    ]);
  }
}
