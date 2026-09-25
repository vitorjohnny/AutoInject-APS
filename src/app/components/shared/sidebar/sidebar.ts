import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import {
  LucideBox,
  LucideContact,
  LucideDynamicIcon,
  LucideFactory,
  LucideIconInput,
  LucideLayoutDashboard,
  LucidePackage,
  LucideSettings,
  LucideUsers,
} from '@lucide/angular';

interface NavItem {
  label: string;
  icon: LucideIconInput;
  route: string;
}

@Component({
  selector: 'app-sidebar',
  imports: [RouterLink, RouterLinkActive, LucideDynamicIcon, LucideSettings],
  templateUrl: './sidebar.html',
})
export class SidebarComponent {
  readonly items: NavItem[] = [
    { label: 'Dashboard', icon: LucideLayoutDashboard, route: '/dashboard' },
    { label: 'Clientes', icon: LucideContact, route: '/clientes' },
    { label: 'Máquinas', icon: LucideFactory, route: '/maquinas' },
    { label: 'Moldes', icon: LucideBox, route: '/moldes' },
    { label: 'Parâmetros de Produção', icon: LucideSettings, route: '/parametros' },
    { label: 'Produção', icon: LucidePackage, route: '/ordens' },
    { label: 'Planejamento', icon: LucideLayoutDashboard, route: '/planejamento' },
    { label: 'Produtos', icon: LucidePackage, route: '/produtos' },
    { label: 'Usuários', icon: LucideUsers, route: '/usuarios' },
  ];
}
