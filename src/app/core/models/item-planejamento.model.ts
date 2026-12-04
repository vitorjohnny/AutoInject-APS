export type StatusItemPlanejamento = 'pendente' | 'em_andamento' | 'concluido';

export interface ItemPlanejamento {
  id: number;
  planejamentoId: number;
  ordemId: number;
  maquinaId: number;
  inicio: Date;
  fim: Date;
  quantidadePlanejada: number;
  status: StatusItemPlanejamento;
}
