export type StatusMaquina = 'disponivel' | 'manutencao' | 'parada';

export interface Maquina {
  id: number;
  identificacao: string;
  capacidade: number; // toneladas
  fabricante: string;
  modelo: string;
  status: StatusMaquina;
}
