export type PerfilUsuario = 'Admin' | 'Integrante';
export type StatusUsuario = 'ativo' | 'inativo';

export interface Usuario {
  id: number;
  nome: string;
  email: string;
  perfil: PerfilUsuario;
  status: StatusUsuario;
}
