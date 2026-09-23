import { Injectable } from '@angular/core';
import { OrdemProducao } from '../models';
import { FakeCrudService } from './fake-crud.service';

@Injectable({ providedIn: 'root' })
export class OrdemProducaoFakeService extends FakeCrudService<OrdemProducao> {
  constructor() {
    super();
    this.seed([
      {
        id: 1, numero: 'OP-0001', produtoId: 1, clienteId: 1, quantidade: 5000,
        prazo: new Date('2026-10-05'), prioridade: 'alta', status: 'pendente',
      },
      {
        id: 2, numero: 'OP-0002', produtoId: 2, quantidade: 1200,
        prazo: new Date('2026-09-30'), prioridade: 'media', status: 'em_producao',
        observacoes: 'Priorizar lote para cliente Beta',
      },
      {
        id: 3, numero: 'OP-0003', produtoId: 3, clienteId: 2, quantidade: 800,
        prazo: new Date('2026-09-15'), prioridade: 'baixa', status: 'concluida',
      },
    ]);
  }
}
