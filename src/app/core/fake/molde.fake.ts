import { Injectable } from '@angular/core';
import { Molde } from '../models';
import { FakeCrudService } from './fake-crud.service';

@Injectable({ providedIn: 'root' })
export class MoldeFakeService extends FakeCrudService<Molde> {
  constructor() {
    super();
    this.seed([
      { id: 1, codigo: 'MLD-001', cavidades: 8, tempoCicloPadrao: 22, maquinasCompativeis: [1, 3], status: 'disponivel' },
      { id: 2, codigo: 'MLD-002', cavidades: 4, tempoCicloPadrao: 35, maquinasCompativeis: [2], status: 'manutencao' },
    ]);
  }
}
