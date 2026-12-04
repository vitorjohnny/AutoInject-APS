import { Injectable } from '@angular/core';
import { ParametroProducao } from '../models';
import { FakeCrudService } from './fake-crud.service';

@Injectable({ providedIn: 'root' })
export class ParametroProducaoFakeService extends FakeCrudService<ParametroProducao> {
  constructor() {
    super();
    this.seed([
      {
        id: 1, produtoId: 1, moldeId: 1, maquinaId: 1, tempoCiclo: 22,
        temperatura: 230, pressao: 85, velocidadeInjecao: 12, atualizadoEm: new Date('2026-09-01'),
      },
      {
        id: 2, produtoId: 2, moldeId: 2, maquinaId: 2, tempoCiclo: 35,
        temperatura: 250, pressao: 110, velocidadeInjecao: 9, atualizadoEm: new Date('2026-09-10'),
      },
    ]);
  }
}
