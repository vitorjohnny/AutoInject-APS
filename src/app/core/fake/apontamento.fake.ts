import { Injectable } from '@angular/core';
import { Apontamento } from '../models';
import { FakeCrudService } from './fake-crud.service';

@Injectable({ providedIn: 'root' })
export class ApontamentoFakeService extends FakeCrudService<Apontamento> {
  constructor() {
    super();
    this.seed([
      {
        id: 1, ordemId: 2, maquinaId: 1, operador: 'João Pereira',
        quantidadeProduzida: 600, quantidadeRefugo: 15, dataHora: new Date('2026-09-23T10:30:00'),
        motivoParada: 'Troca de molde',
      },
      {
        id: 2, ordemId: 2, maquinaId: 1, operador: 'João Pereira',
        quantidadeProduzida: 580, quantidadeRefugo: 20, dataHora: new Date('2026-09-23T14:00:00'),
        observacoes: 'Refugo por sobreposição de peças',
      },
    ]);
  }
}
