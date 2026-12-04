export type StatusOrdem = 'pendente' | 'em_producao' | 'concluida' | 'cancelada';
export type PrioridadeOrdem = 'baixa' | 'media' | 'alta';

export interface OrdemProducao {
  id: number;
  numero: string;
  produtoId: number;
  clienteId?: number;
  quantidade: number;
  prazo: Date;
  prioridade: PrioridadeOrdem;
  status: StatusOrdem;
  observacoes?: string;
}
