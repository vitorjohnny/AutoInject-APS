import { Injectable } from '@angular/core';
import { ItemPlanejamento } from '../models';
import { FakeCrudService } from './fake-crud.service';

@Injectable({ providedIn: 'root' })
export class ItemPlanejamentoFakeService extends FakeCrudService<ItemPlanejamento> {
  constructor() {
    super();
    this.seed([
      {
        id: 1, planejamentoId: 1, ordemId: 1, maquinaId: 1, quantidadePlanejada: 2500,
        status: 'pendente', inicio: new Date('2026-09-23T08:00:00'), fim: new Date('2026-09-23T12:00:00'),
      },
      {
        id: 2, planejamentoId: 1, ordemId: 1, maquinaId: 1, quantidadePlanejada: 2500,
        status: 'pendente', inicio: new Date('2026-09-23T12:00:00'), fim: new Date('2026-09-23T16:00:00'),
      },
      {
        id: 3, planejamentoId: 2, ordemId: 2, maquinaId: 1, quantidadePlanejada: 1200,
        status: 'em_andamento', inicio: new Date('2026-09-23T16:00:00'), fim: new Date('2026-09-24T00:00:00'),
      },
    ]);
  }
}
