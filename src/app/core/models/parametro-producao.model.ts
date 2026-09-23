export interface ParametroProducao {
  id: number;
  produtoId: number;
  moldeId: number;
  maquinaId: number;
  tempoCiclo: number; // seg
  temperatura: number; // °C
  pressao: number; // bar
  velocidadeInjecao: number;
  atualizadoEm: Date;
}
