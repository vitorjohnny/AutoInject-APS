import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    title: 'Início',
    loadComponent: () => import('./pages/home/home').then((m) => m.Home),
  },
  {
    path: 'usuarios',
    title: 'Usuários',
    loadComponent: () =>
      import('./pages/usuarios/usuarios-list.page').then((m) => m.UsuariosListPage),
  },
  {
    path: 'usuarios/novo',
    title: 'Novo usuário',
    loadComponent: () =>
      import('./pages/usuarios/usuarios-form.page').then((m) => m.UsuariosFormPage),
  },
  {
    path: 'usuarios/:id',
    title: 'Editar usuário',
    loadComponent: () =>
      import('./pages/usuarios/usuarios-form.page').then((m) => m.UsuariosFormPage),
  },
  {
    path: 'clientes',
    title: 'Clientes',
    loadComponent: () =>
      import('./pages/clientes/clientes-list.page').then((m) => m.ClientesListPage),
  },
  {
    path: 'clientes/novo',
    title: 'Novo cliente',
    loadComponent: () =>
      import('./pages/clientes/clientes-form.page').then((m) => m.ClientesFormPage),
  },
  {
    path: 'clientes/:id',
    title: 'Editar cliente',
    loadComponent: () =>
      import('./pages/clientes/clientes-form.page').then((m) => m.ClientesFormPage),
  },
  {
    path: 'produtos',
    title: 'Produtos',
    loadComponent: () =>
      import('./pages/produtos/produtos-list.page').then((m) => m.ProdutosListPage),
  },
  {
    path: 'produtos/novo',
    title: 'Novo produto',
    loadComponent: () =>
      import('./pages/produtos/produtos-form.page').then((m) => m.ProdutosFormPage),
  },
  {
    path: 'produtos/:id',
    title: 'Editar produto',
    loadComponent: () =>
      import('./pages/produtos/produtos-form.page').then((m) => m.ProdutosFormPage),
  },
  {
    path: 'maquinas',
    title: 'Máquinas',
    loadComponent: () =>
      import('./pages/maquinas/maquinas-list.page').then((m) => m.MaquinasListPage),
  },
  {
    path: 'maquinas/novo',
    title: 'Nova máquina',
    loadComponent: () =>
      import('./pages/maquinas/maquinas-form.page').then((m) => m.MaquinasFormPage),
  },
  {
    path: 'maquinas/:id',
    title: 'Editar máquina',
    loadComponent: () =>
      import('./pages/maquinas/maquinas-form.page').then((m) => m.MaquinasFormPage),
  },
  {
    path: 'moldes',
    title: 'Moldes',
    loadComponent: () =>
      import('./pages/moldes/moldes-list.page').then((m) => m.MoldesListPage),
  },
  {
    path: 'moldes/novo',
    title: 'Novo molde',
    loadComponent: () =>
      import('./pages/moldes/moldes-form.page').then((m) => m.MoldesFormPage),
  },
  {
    path: 'moldes/:id',
    title: 'Editar molde',
    loadComponent: () =>
      import('./pages/moldes/moldes-form.page').then((m) => m.MoldesFormPage),
  },
  {
    path: 'parametros',
    title: 'Parâmetros de produção',
    loadComponent: () =>
      import('./pages/parametros/parametros-list.page').then((m) => m.ParametrosListPage),
  },
  {
    path: 'parametros/novo',
    title: 'Novo parâmetro',
    loadComponent: () =>
      import('./pages/parametros/parametros-form.page').then((m) => m.ParametrosFormPage),
  },
  {
    path: 'parametros/:id',
    title: 'Editar parâmetro',
    loadComponent: () =>
      import('./pages/parametros/parametros-form.page').then((m) => m.ParametrosFormPage),
  },
  {
    path: 'ordens',
    title: 'Ordens de produção',
    loadComponent: () =>
      import('./pages/ordens/ordens-list.page').then((m) => m.OrdensListPage),
  },
  {
    path: 'ordens/novo',
    title: 'Nova ordem',
    loadComponent: () =>
      import('./pages/ordens/ordens-form.page').then((m) => m.OrdensFormPage),
  },
  {
    path: 'ordens/:id',
    title: 'Editar ordem',
    loadComponent: () =>
      import('./pages/ordens/ordens-form.page').then((m) => m.OrdensFormPage),
  },
  {
    path: 'planejamentos',
    title: 'Planejamentos',
    loadComponent: () =>
      import('./pages/planejamentos/planejamentos-list.page').then((m) => m.PlanejamentosListPage),
  },
  {
    path: 'planejamentos/novo',
    title: 'Novo planejamento',
    loadComponent: () =>
      import('./pages/planejamentos/planejamentos-form.page').then((m) => m.PlanejamentosFormPage),
  },
  {
    path: 'planejamentos/gantt',
    title: 'Gantt de planejamento',
    loadComponent: () =>
      import('./pages/planejamentos/planejamentos-gantt.page').then((m) => m.PlanejamentosGanttPage),
  },
  {
    path: 'planejamentos/:id',
    title: 'Editar planejamento',
    loadComponent: () =>
      import('./pages/planejamentos/planejamentos-form.page').then((m) => m.PlanejamentosFormPage),
  },
  {
    path: 'itens-planejamento',
    title: 'Itens de planejamento',
    loadComponent: () =>
      import('./pages/itens-planejamento/itens-planejamento-list.page').then(
        (m) => m.ItensPlanejamentoListPage,
      ),
  },
  {
    path: 'itens-planejamento/novo',
    title: 'Novo item de planejamento',
    loadComponent: () =>
      import('./pages/itens-planejamento/itens-planejamento-form.page').then(
        (m) => m.ItensPlanejamentoFormPage,
      ),
  },
  {
    path: 'itens-planejamento/:id',
    title: 'Editar item de planejamento',
    loadComponent: () =>
      import('./pages/itens-planejamento/itens-planejamento-form.page').then(
        (m) => m.ItensPlanejamentoFormPage,
      ),
  },
  {
    path: 'apontamentos',
    title: 'Apontamentos',
    loadComponent: () =>
      import('./pages/apontamentos/apontamentos-list.page').then((m) => m.ApontamentosListPage),
  },
  {
    path: 'apontamentos/novo',
    title: 'Novo apontamento',
    loadComponent: () =>
      import('./pages/apontamentos/apontamentos-form.page').then((m) => m.ApontamentosFormPage),
  },
  {
    path: 'apontamentos/:id',
    title: 'Editar apontamento',
    loadComponent: () =>
      import('./pages/apontamentos/apontamentos-form.page').then((m) => m.ApontamentosFormPage),
  },
  { path: '**', redirectTo: '' },
];
