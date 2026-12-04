import { ChangeDetectionStrategy, Component, Input, OnInit, ViewChild, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NavigationEnd, Router, RouterLink, RouterLinkActive } from '@angular/router';
import { filter } from 'rxjs';
import { NavbarSection } from './navbar.model';
import { PlanejamentoFakeService } from '../../../core/fake/planejamento.fake';
import { OrdemProducaoFakeService } from '../../../core/fake/ordem-producao.fake';

export interface Notice {
  id: string;
  label: string;
  route: string;
  tone: 'danger' | 'warn';
}

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive],
  templateUrl: './navbar.html',
  styleUrls: ['./navbar.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Navbar implements OnInit {
  private readonly planejamentoService = inject(PlanejamentoFakeService);
  private readonly ordemService = inject(OrdemProducaoFakeService);

  @Input() brandTitle = 'AutoInject APS';
  @Input() brandSubtitle = 'MAKKO';

  @Input() mainItems: NavbarSection['items'] = [
    { label: 'Dashboard', icon: 'pi pi-home', route: '/' },
    { label: 'Usuários', icon: 'pi pi-users', route: '/usuarios' },
    { label: 'Clientes', icon: 'pi pi-building', route: '/clientes' },
    { label: 'Produtos', icon: 'pi pi-box', route: '/produtos' },
    { label: 'Máquinas', icon: 'pi pi-cog', route: '/maquinas' },
    { label: 'Moldes', icon: 'pi pi-clone', route: '/moldes' },
    { label: 'Parâmetros de produção', icon: 'pi pi-sliders-h', route: '/parametros' },
    { label: 'Ordens de produção', icon: 'pi pi-list', route: '/ordens' },
    { label: 'Planejamentos', icon: 'pi pi-calendar', route: '/planejamentos' },
    { label: 'Itens de planejamento', icon: 'pi pi-bars', route: '/itens-planejamento' },
    { label: 'Apontamentos de produção', icon: 'pi pi-clock', route: '/apontamentos' },
  ];

  @Input() sections: NavbarSection[] = [];

  readonly open = signal(false);
  readonly expanded = signal(false);
  readonly noticesOpen = signal(false);
  readonly notices = signal<Notice[]>([]);

  constructor(private readonly router: Router) {
    router.events
      .pipe(filter((e): e is NavigationEnd => e instanceof NavigationEnd))
      .subscribe(() => {
        this.open.set(false);
        this.noticesOpen.set(false);
      });
  }

  async ngOnInit(): Promise<void> {
    try {
      const [planejamentos, ordens] = await Promise.all([
        this.planejamentoService.getAll(),
        this.ordemService.getAll(),
      ]);
      const notices: Notice[] = [
        ...planejamentos
          .filter((p) => p.status === 'atrasado')
          .map((p) => ({
            id: `p-${p.id}`,
            label: `Planejamento #${p.id} atrasado`,
            route: '/planejamentos',
            tone: 'danger' as const,
          })),
        ...ordens
          .filter((o) => o.status === 'em_producao' && o.prioridade === 'alta')
          .map((o) => ({
            id: `o-${o.id}`,
            label: `${o.numero} em produção (alta)`,
            route: '/ordens',
            tone: 'warn' as const,
          })),
      ];
      this.notices.set(notices.slice(0, 6));
    } catch {
      this.notices.set([]);
    }
  }

  toggle(): void {
    this.open.update((v) => !v);
  }

  toggleExpand(): void {
    this.expanded.update((v) => !v);
  }

  close(): void {
    this.open.set(false);
  }

  toggleNotices(): void {
    this.noticesOpen.update((v) => !v);
  }
}
