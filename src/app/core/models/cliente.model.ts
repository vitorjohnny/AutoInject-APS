export type StatusCadastro = 'ativo' | 'inativo';

export interface Cliente {
  id: number;
  nome: string;
  documento: string; // CPF ou CNPJ
  email: string;
  telefone: string;
  cep: string;
  logradouro: string;
  numero: string;
  complemento: string;
  bairro: string;
  cidade: string;
  uf: string;
  status: StatusCadastro;
}
