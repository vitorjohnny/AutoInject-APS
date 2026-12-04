import { Injectable } from '@angular/core';
import { Maquina } from '../models';
import { FakeCrudService } from './fake-crud.service';

@Injectable({ providedIn: 'root' })
export class MaquinaFakeService extends FakeCrudService<Maquina> {
  constructor() {
    super();
    this.seed([
      { id: 1, identificacao: 'INJ-01', capacidade: 120, fabricante: 'Engel', modelo: 'Victory 120', status: 'disponivel' },
      { id: 2, identificacao: 'INJ-02', capacidade: 180, fabricante: 'KraussMaffei', modelo: 'GX 180', status: 'manutencao' },
      { id: 3, identificacao: 'INJ-03', capacidade: 90, fabricante: 'Husky', modelo: 'Hylectric 90', status: 'parada' },
    ]);
  }
}
