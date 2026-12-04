export interface Apontamento {
  id: number;
  ordemId: number;
  maquinaId: number;
  operador: string;
  quantidadeProduzida: number;
  quantidadeRefugo: number;
  motivoParada?: string;
  observacoes?: string;
  dataHora: Date;
}
