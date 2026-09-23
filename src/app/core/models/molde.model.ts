export type StatusMolde = 'disponivel' | 'manutencao';

export interface Molde {
  id: number;
  codigo: string;
  cavidades: number;
  tempoCicloPadrao: number; // segundos
  maquinasCompativeis: number[]; // ids de máquinas
  status: StatusMolde;
}
