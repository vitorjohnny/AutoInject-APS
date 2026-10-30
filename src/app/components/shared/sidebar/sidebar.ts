import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import {
  LucideBox,
  LucideBoxes,
  LucideCalendarDays,
  LucideChevronDown,
  LucideClipboardCheck,
  LucideClipboardList,
  LucideCog,
  LucideContact,
  LucideDynamicIcon,
  LucideFactory,
  LucideIconInput,
  LucideLayoutDashboard,
  LucideListTodo,
  LucidePackage,
  LucideSettings,
  LucideUsers,
} from '@lucide/angular';

interface ItemMenu {
  label: string;
  icon: LucideIconInput;
  route: string;
}

interface SecaoMenu {
  tipo: 'secao';
  label: string;
}

interface ItemSimplesMenu {
  tipo: 'item';
  label: string;
  icon: LucideIconInput;
  route: string;
}

interface GrupoMenu {
  tipo: 'grupo';
  chave: string;
  label: string;
  icon: LucideIconInput;
  children: ItemMenu[];
}

type EntradaMenu = SecaoMenu | ItemSimplesMenu | GrupoMenu;

@Component({
  selector: 'app-sidebar',
  imports: [RouterLink, RouterLinkActive, LucideDynamicIcon, LucideChevronDown],
  templateUrl: './sidebar.html',
})
export class SidebarComponent {
  readonly entradas: EntradaMenu[] = [
    { tipo: 'item', label: 'Dashboard', icon: LucideLayoutDashboard, route: '/dashboard' },

    { tipo: 'secao', label: 'Administração' },
    { tipo: 'item', label: 'Usuários', icon: LucideUsers, route: '/usuarios' },

    { tipo: 'secao', label: 'Cadastros' },
    { tipo: 'item', label: 'Clientes', icon: LucideContact, route: '/clientes' },
    { tipo: 'item', label: 'Produtos', icon: LucidePackage, route: '/produtos' },

    { tipo: 'secao', label: 'Produção' },
    { tipo: 'item', label: 'Máquinas', icon: LucideFactory, route: '/maquinas' },
    { tipo: 'item', label: 'Moldes', icon: LucideBox, route: '/moldes' },
    {
      tipo: 'grupo',
      chave: 'producao',
      label: 'Produção',
      icon: LucideBoxes,
      children: [
        {
          label: 'Parâmetros de produção',
          icon: LucideSettings,
          route: '/parametros-producao',
        },
        { label: 'Ordens de produção', icon: LucideClipboardList, route: '/ordens' },
        {
          label: 'Apontamento de produção',
          icon: LucideClipboardCheck,
          route: '/apontamento-producao',
        },
      ],
    },

    { tipo: 'secao', label: 'Planejamento' },
    {
      tipo: 'grupo',
      chave: 'planejamentos',
      label: 'Planejamentos',
      icon: LucideCalendarDays,
      children: [{ label: 'Itens de planejamento', icon: LucideListTodo, route: '/planejamento' }],
    },

    { tipo: 'secao', label: 'Sistema' },
    { tipo: 'item', label: 'Configurações', icon: LucideCog, route: '/configuracoes' },
  ];

  readonly gruposAbertos: Record<string, boolean> = {
    producao: true,
    planejamentos: true,
  };

  alternarGrupo(chave: string): void {
    this.gruposAbertos[chave] = !this.gruposAbertos[chave];
  }
}
