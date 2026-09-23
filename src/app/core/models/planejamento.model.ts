export type StatusPlanejamento = 'aguardando' | 'em_producao' | 'concluido' | 'atrasado';

export interface Planejamento {
  id: number;
  maquinaId: number;
  ordemId: number;
  inicio: Date;
  fim: Date;
  status: StatusPlanejamento;
}
