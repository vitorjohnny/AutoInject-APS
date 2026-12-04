import { Injectable } from '@angular/core';
import { Planejamento } from '../models';
import { FakeCrudService } from './fake-crud.service';

@Injectable({ providedIn: 'root' })
export class PlanejamentoFakeService extends FakeCrudService<Planejamento> {
  constructor() {
    super();
    this.seed([
      {
        id: 1, maquinaId: 1, ordemId: 1, status: 'aguardando',
        inicio: new Date('2026-09-23T08:00:00'), fim: new Date('2026-09-23T16:00:00'),
      },
      {
        id: 2, maquinaId: 1, ordemId: 2, status: 'em_producao',
        inicio: new Date('2026-09-23T16:00:00'), fim: new Date('2026-09-24T00:00:00'),
      },
      {
        id: 3, maquinaId: 2, ordemId: 3, status: 'concluido',
        inicio: new Date('2026-09-22T08:00:00'), fim: new Date('2026-09-22T14:00:00'),
      },
      {
        id: 4, maquinaId: 3, ordemId: 2, status: 'atrasado',
        inicio: new Date('2026-09-21T08:00:00'), fim: new Date('2026-09-21T18:00:00'),
      },
    ]);
  }
}
