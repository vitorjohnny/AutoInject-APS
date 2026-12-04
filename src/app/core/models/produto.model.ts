import { StatusCadastro } from './cliente.model';

export interface Produto {
  id: number;
  codigo: string;
  descricao: string;
  moldeId: number;
  unidade: string;
  peso?: number;
  dimensoes?: string;
  status: StatusCadastro;
}
