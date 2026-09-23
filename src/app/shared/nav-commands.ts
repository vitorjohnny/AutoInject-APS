export interface NavCommand {
  label: string;
  icon: string;
  route: string;
  keywords?: string;
}

export const NAV_COMMANDS: NavCommand[] = [
  { label: 'Início', icon: 'pi pi-home', route: '/', keywords: 'dashboard home' },
  { label: 'Usuários', icon: 'pi pi-users', route: '/usuarios', keywords: 'cadastro acesso' },
  { label: 'Novo usuário', icon: 'pi pi-user-plus', route: '/usuarios/novo', keywords: 'criar cadastrar' },
  { label: 'Clientes', icon: 'pi pi-building', route: '/clientes', keywords: 'cadastro' },
  { label: 'Novo cliente', icon: 'pi pi-plus', route: '/clientes/novo', keywords: 'criar cadastrar' },
  { label: 'Produtos', icon: 'pi pi-box', route: '/produtos', keywords: 'cadastro' },
  { label: 'Novo produto', icon: 'pi pi-plus', route: '/produtos/novo', keywords: 'criar cadastrar' },
  { label: 'Máquinas', icon: 'pi pi-cog', route: '/maquinas', keywords: 'injetora chão de fábrica' },
  { label: 'Nova máquina', icon: 'pi pi-plus', route: '/maquinas/novo', keywords: 'criar cadastrar' },
  { label: 'Moldes', icon: 'pi pi-clone', route: '/moldes', keywords: 'cadastro' },
  { label: 'Novo molde', icon: 'pi pi-plus', route: '/moldes/novo', keywords: 'criar cadastrar' },
  { label: 'Parâmetros de produção', icon: 'pi pi-sliders-h', route: '/parametros', keywords: 'processo temperatura pressão' },
  { label: 'Novo parâmetro', icon: 'pi pi-plus', route: '/parametros/novo', keywords: 'criar cadastrar' },
  { label: 'Ordens de produção', icon: 'pi pi-list', route: '/ordens', keywords: 'op ordem' },
  { label: 'Nova ordem', icon: 'pi pi-plus', route: '/ordens/novo', keywords: 'criar op cadastrar' },
  { label: 'Planejamentos', icon: 'pi pi-calendar', route: '/planejamentos', keywords: 'agenda sequenciamento' },
  { label: 'Novo planejamento', icon: 'pi pi-plus', route: '/planejamentos/novo', keywords: 'criar cadastrar' },
  { label: 'Gantt de planejamento', icon: 'pi pi-chart-bar', route: '/planejamentos/gantt', keywords: 'timeline visual' },
  { label: 'Itens de planejamento', icon: 'pi pi-bars', route: '/itens-planejamento', keywords: 'lotes etapas' },
  { label: 'Novo item de planejamento', icon: 'pi pi-plus', route: '/itens-planejamento/novo', keywords: 'criar cadastrar' },
  { label: 'Apontamentos', icon: 'pi pi-clock', route: '/apontamentos', keywords: 'produção refugo parada' },
  { label: 'Novo apontamento', icon: 'pi pi-plus', route: '/apontamentos/novo', keywords: 'criar cadastrar' },
];

export interface HotkeyMap {
  sequence: string[];
  route: string;
}

export const NAV_HOTKEYS: HotkeyMap[] = [
  { sequence: ['g', 'h'], route: '/' },
  { sequence: ['g', 'u'], route: '/usuarios' },
  { sequence: ['g', 'c'], route: '/clientes' },
  { sequence: ['g', 'p'], route: '/produtos' },
  { sequence: ['g', 'm'], route: '/maquinas' },
  { sequence: ['g', 'o'], route: '/ordens' },
  { sequence: ['g', 'j'], route: '/planejamentos' },
  { sequence: ['g', 'a'], route: '/apontamentos' },
];
