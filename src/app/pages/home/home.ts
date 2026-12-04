import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, OnInit, inject, signal  } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { SkeletonModule } from 'primeng/skeleton';
import { Maquina, StatusMaquina } from '../../core/models';
import { OrdemProducaoFakeService } from '../../core/fake/ordem-producao.fake';
import { MaquinaFakeService } from '../../core/fake/maquina.fake';
import { PlanejamentoFakeService } from '../../core/fake/planejamento.fake';
import { ApontamentoFakeService } from '../../core/fake/apontamento.fake';
import { ClienteFakeService } from '../../core/fake/cliente.fake';
import { ProdutoFakeService } from '../../core/fake/produto.fake';

interface Kpi {
  label: string;
  value: number;
  icon: string;
  routerLink: string;
  tone: 'default' | 'info' | 'warn' | 'danger' | 'success';
}

interface Shortcut {
  label: string;
  icon: string;
  routerLink: string;
}

interface MachineLight {
  id: number;
  identificacao: string;
  modelo: string;
  status: StatusMaquina;
  statusLabel: string;
}

@Component({
  selector: 'app-home',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule, RouterLink, ButtonModule, SkeletonModule],
  template: `
    <div class="bento bento--home">
      <div class="hero bento__header">
        <div class="hero__badge">MAKKO · APS</div>
        <h1>AutoInject <span class="hero__accent">APS</span></h1>
        <p>Bem-vindo ao painel de gestão de produção da MAKKO — ordens, planejamento e apontamentos.</p>
        <div class="hero__actions">
          <p-button label="Planejamentos" icon="pi pi-calendar" routerLink="/planejamentos" />
          <p-button label="Gantt" icon="pi pi-chart-bar" severity="secondary" routerLink="/planejamentos/gantt" />
          <p-button label="Ordens de produção" icon="pi pi-list" severity="secondary" routerLink="/ordens" />
        </div>
        <div class="hero__glow" aria-hidden="true"></div>
      </div>

      @if (loading()) {
        <section class="kpis bento__main bento__main--full" aria-label="Indicadores" aria-busy="true">
          <span class="sr-only">Carregando indicadores…</span>
          @for (s of [1, 2, 3, 4, 5, 6, 7]; track s) {
            <div class="kpi kpi--skeleton">
              <p-skeleton width="52px" height="52px" styleClass="kpi-skel-icon" />
              <div class="kpi__body">
                <p-skeleton width="48px" height="28px" styleClass="mb-1" />
                <p-skeleton width="120px" height="14px" />
              </div>
            </div>
          }
        </section>
      } @else if (error()) {
        <section class="kpis bento__main bento__main--full" aria-label="Indicadores">
          <div class="home-error" role="alert">
            <i class="pi pi-exclamation-circle" aria-hidden="true"></i>
            <p>Não foi possível carregar os indicadores.</p>
            <p-button label="Tentar novamente" icon="pi pi-refresh" severity="secondary" (onClick)="loadData()" />
          </div>
        </section>
      } @else {
        <section class="kpis bento__main bento__main--full" aria-label="Indicadores">
          @for (kpi of kpis(); track kpi.label) {
            <a class="kpi" [routerLink]="kpi.routerLink" [attr.data-tone]="kpi.tone">
              <span class="kpi__icon-wrap">
                <i class="pi kpi__icon" [ngClass]="kpi.icon" aria-hidden="true"></i>
              </span>
              <div class="kpi__body">
                <span class="kpi__value">{{ kpi.value }}</span>
                <span class="kpi__label">{{ kpi.label }}</span>
              </div>
              <i class="pi pi-angle-right kpi__chevron" aria-hidden="true"></i>
            </a>
          }
        </section>
      }

      <div class="home-grid bento__bottom">
        <section class="shortcuts" aria-label="Atalhos">
          <div class="shortcuts__head">
            <h2>Atalhos</h2>
            <span class="shortcuts__rule" aria-hidden="true"></span>
          </div>
          <div class="shortcuts__grid">
            @for (item of shortcuts; track item.routerLink) {
              <a class="shortcut" [routerLink]="item.routerLink">
                <span class="shortcut__icon-wrap">
                  <i class="pi" [ngClass]="item.icon" aria-hidden="true"></i>
                </span>
                <span>{{ item.label }}</span>
                <i class="pi pi-angle-right shortcut__chevron" aria-hidden="true"></i>
              </a>
            }
          </div>
        </section>

        <div class="home-stack">
          <section class="machines" aria-label="Status das máquinas">
            <div class="machines__head">
              <h2>Chão de fábrica</h2>
              <span class="machines__rule" aria-hidden="true"></span>
              <a class="machines__link" routerLink="/maquinas">Ver todas</a>
            </div>
            @if (loading()) {
              <div class="machines__grid" aria-busy="true">
                @for (s of [1, 2, 3]; track s) {
                  <div class="machine-card machine-card--skel">
                    <p-skeleton width="12px" height="12px" />
                    <p-skeleton width="70px" height="14px" />
                    <p-skeleton width="100%" height="10px" />
                  </div>
                }
              </div>
            } @else {
              <div class="machines__grid">
                @for (m of machines(); track m.id) {
                  <a class="machine-card" [routerLink]="['/maquinas', m.id]" [attr.data-status]="m.status">
                    <span class="machine-card__led" aria-hidden="true"></span>
                    <span class="machine-card__id">{{ m.identificacao }}</span>
                    <span class="machine-card__model">{{ m.modelo }}</span>
                    <span class="machine-card__status">{{ m.statusLabel }}</span>
                  </a>
                }
              </div>
            }
          </section>

          <section class="summary" aria-label="Resumo operacional">
            <div class="summary__head">
              <h2>Resumo operacional</h2>
              <span class="summary__rule" aria-hidden="true"></span>
            </div>
            @if (loading()) {
              <div class="summary__grid" aria-busy="true">
                @for (s of [1, 2, 3, 4]; track s) {
                  <article class="summary__card">
                    <p-skeleton width="44px" height="44px" />
                    <div style="flex: 1">
                      <p-skeleton width="40px" height="22px" styleClass="mb-1" />
                      <p-skeleton width="100%" height="12px" />
                    </div>
                  </article>
                }
              </div>
            } @else {
            <div class="summary__grid">
              <article class="summary__card">
                <div class="summary__icon-wrap" data-tone="info">
                  <i class="pi pi-sitemap" aria-hidden="true"></i>
                </div>
                <div>
                  <span class="summary__value">{{ summary().planejamentos }}</span>
                  <span class="summary__label">Planejamentos no total</span>
                </div>
              </article>
              <article class="summary__card">
                <div class="summary__icon-wrap" data-tone="warn">
                  <i class="pi pi-hourglass" aria-hidden="true"></i>
                </div>
                <div>
                  <span class="summary__value">{{ summary().aguardando }}</span>
                  <span class="summary__label">Aguardando início</span>
                </div>
              </article>
              <article class="summary__card">
                <div class="summary__icon-wrap" data-tone="success">
                  <i class="pi pi-check-circle" aria-hidden="true"></i>
                </div>
                <div>
                  <span class="summary__value">{{ summary().concluidas }}</span>
                  <span class="summary__label">OPs concluídas</span>
                </div>
              </article>
              <article class="summary__card">
                <div class="summary__icon-wrap" data-tone="default">
                  <i class="pi pi-inbox" aria-hidden="true"></i>
                </div>
                <div>
                  <span class="summary__value">{{ summary().totalOrdens }}</span>
                  <span class="summary__label">OPs cadastradas</span>
                </div>
              </article>
            </div>
            }
          </section>
        </div>
      </div>
    </div>
  `,
  styles: `
    .bento--home .hero {
      margin-bottom: 0;
    }

    .bento--home .kpis {
      margin-bottom: 0;
    }

    .hero {
      position: relative;
      overflow: hidden;
      background: var(--makko-surface-gradient);
      border: 1px solid var(--makko-border);
      border-radius: var(--makko-radius-lg);
      padding: 30px 32px;
      margin-bottom: 20px;
      box-shadow: var(--makko-shadow), var(--makko-inset-highlight);
    }

    .hero::before {
      content: '';
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      height: 3px;
      background: linear-gradient(
        90deg,
        var(--makko-accent) 0%,
        rgba(0, 212, 255, 0.4) 45%,
        transparent 100%
      );
      pointer-events: none;
    }

    .hero__glow {
      position: absolute;
      top: -80px;
      right: -60px;
      width: 280px;
      height: 280px;
      border-radius: 50%;
      background: radial-gradient(circle, rgba(0, 212, 255, 0.16), transparent 65%);
      pointer-events: none;
    }

    .hero__badge {
      display: inline-block;
      font-size: 10.5px;
      font-weight: 700;
      letter-spacing: 0.14em;
      text-transform: uppercase;
      color: var(--makko-accent);
      background: var(--makko-accent-dim);
      border: 1px solid rgba(0, 212, 255, 0.3);
      border-radius: 999px;
      padding: 4px 10px;
      margin-bottom: 14px;
    }

    h1 {
      position: relative;
      margin: 0 0 8px;
      font-size: 26px;
      font-weight: 800;
      letter-spacing: -0.02em;
      color: var(--makko-text-primary);
    }

    .hero__accent {
      color: var(--makko-accent);
      text-shadow: 0 0 24px var(--makko-accent-glow);
    }

    p {
      position: relative;
      margin: 0;
      color: var(--makko-text-secondary);
      max-width: 56ch;
    }

    .hero__actions {
      position: relative;
      display: flex;
      gap: 10px;
      margin-top: 20px;
      flex-wrap: wrap;
    }

    .kpis {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
      gap: 14px;
      margin-bottom: 22px;
    }

    .kpi {
      position: relative;
      display: flex;
      align-items: center;
      gap: 16px;
      background: var(--makko-surface-gradient);
      border: 1px solid var(--makko-border);
      border-radius: var(--makko-radius-lg);
      padding: 22px 20px;
      min-height: 110px;
      text-decoration: none;
      color: inherit;
      box-shadow: var(--makko-shadow-sm), var(--makko-inset-highlight);
      transition:
        border-color var(--makko-transition),
        transform var(--makko-transition),
        box-shadow var(--makko-transition);
    }

    .kpi::after {
      content: '';
      position: absolute;
      left: 0;
      top: 14px;
      bottom: 14px;
      width: 3px;
      border-radius: 0 3px 3px 0;
      background: var(--makko-border-strong);
      transition: background var(--makko-transition), box-shadow var(--makko-transition);
    }

    .kpi:hover,
    .kpi:focus-visible {
      border-color: var(--makko-border-accent);
      transform: translateY(-2px);
      box-shadow: var(--makko-glow-accent);
    }

    .kpi[data-tone='info']::after { background: var(--makko-info); box-shadow: 0 0 8px var(--makko-info); }
    .kpi[data-tone='success']::after { background: var(--makko-success); box-shadow: 0 0 8px var(--makko-success); }
    .kpi[data-tone='warn']::after { background: var(--makko-warn); box-shadow: 0 0 8px var(--makko-warn); }
    .kpi[data-tone='danger']::after { background: var(--makko-danger); box-shadow: 0 0 8px var(--makko-danger); }

    .kpi__icon-wrap {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 52px;
      height: 52px;
      border-radius: 14px;
      background: rgba(0, 0, 0, 0.3);
      border: 1px solid var(--makko-border);
      flex-shrink: 0;
    }

    .kpi__icon {
      font-size: 22px;
      color: var(--makko-text-muted);
    }

    .kpi[data-tone='info'] .kpi__icon { color: var(--makko-info); }
    .kpi[data-tone='success'] .kpi__icon { color: var(--makko-success); }
    .kpi[data-tone='warn'] .kpi__icon { color: var(--makko-warn); }
    .kpi[data-tone='danger'] .kpi__icon { color: var(--makko-danger); }

    .kpi[data-tone='info'] .kpi__icon-wrap { background: var(--makko-info-dim); border-color: rgba(96, 165, 250, 0.3); }
    .kpi[data-tone='success'] .kpi__icon-wrap { background: var(--makko-success-dim); border-color: rgba(74, 222, 128, 0.3); }
    .kpi[data-tone='warn'] .kpi__icon-wrap { background: var(--makko-warn-dim); border-color: rgba(251, 191, 36, 0.3); }
    .kpi[data-tone='danger'] .kpi__icon-wrap { background: var(--makko-danger-dim); border-color: rgba(248, 113, 113, 0.3); }

    .kpi__body {
      display: flex;
      flex-direction: column;
      min-width: 0;
      flex: 1;
    }

    .kpi__value {
      font-size: 32px;
      font-weight: 800;
      color: var(--makko-text-primary);
      line-height: 1.1;
      letter-spacing: -0.02em;
      font-variant-numeric: tabular-nums;
    }

    .kpi__label {
      font-size: 13px;
      color: var(--makko-text-muted);
      line-height: 1.3;
    }

    .kpi--skeleton {
      cursor: default;
      pointer-events: none;
    }

    .home-error {
      grid-column: 1 / -1;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 12px;
      padding: 32px 16px;
      text-align: center;
      background: var(--makko-surface-gradient);
      border: 1px solid var(--makko-border);
      border-radius: var(--makko-radius-card);
      color: var(--makko-text-secondary);
    }

    .home-error i {
      font-size: 28px;
      color: var(--makko-danger);
    }

    .home-error p {
      margin: 0;
    }

    .kpi__chevron {
      color: var(--makko-text-subtle);
      font-size: 14px;
      transition: transform var(--makko-transition), color var(--makko-transition);
    }

    .kpi:hover .kpi__chevron {
      color: var(--makko-accent);
      transform: translateX(3px);
    }

    .shortcuts__head,
    .summary__head {
      display: flex;
      align-items: center;
      gap: 14px;
      margin-bottom: 14px;
    }

    .shortcuts h2,
    .summary h2 {
      margin: 0;
      font-size: 15px;
      font-weight: 700;
      letter-spacing: 0.04em;
      text-transform: uppercase;
      color: var(--makko-text-secondary);
      white-space: nowrap;
    }

    .shortcuts__rule,
    .summary__rule {
      flex: 1;
      height: 1px;
      background: linear-gradient(90deg, var(--makko-border-strong), transparent);
    }

    .home-grid {
      display: grid;
      grid-template-columns: minmax(0, 1.4fr) minmax(0, 1fr);
      gap: 20px;
      align-items: start;
    }

    @media (max-width: 960px) {
      .home-grid {
        grid-template-columns: 1fr;
      }
    }

    .shortcuts__grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
      gap: 12px;
    }

    .shortcut {
      display: flex;
      align-items: center;
      gap: 12px;
      background: var(--makko-surface-gradient);
      border: 1px solid var(--makko-border);
      border-radius: var(--makko-radius);
      padding: 18px 16px;
      min-height: 72px;
      text-decoration: none;
      color: var(--makko-text-secondary);
      font-weight: 500;
      box-shadow: var(--makko-shadow-sm), var(--makko-inset-highlight);
      transition:
        border-color var(--makko-transition),
        color var(--makko-transition),
        transform var(--makko-transition),
        box-shadow var(--makko-transition);
    }

    .shortcut:hover,
    .shortcut:focus-visible {
      border-color: var(--makko-border-accent);
      color: var(--makko-text-primary);
      transform: translateY(-2px);
      box-shadow: var(--makko-glow-accent);
    }

    .shortcut__icon-wrap {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 36px;
      height: 36px;
      border-radius: 10px;
      background: rgba(0, 0, 0, 0.28);
      border: 1px solid var(--makko-border);
      color: var(--makko-accent);
      flex-shrink: 0;
      transition: border-color var(--makko-transition), background var(--makko-transition);
    }

    .shortcut:hover .shortcut__icon-wrap {
      background: var(--makko-accent-dim);
      border-color: rgba(0, 212, 255, 0.35);
    }

    .shortcut__icon-wrap i {
      color: inherit;
      font-size: 15px;
    }

    .shortcut > span:not(.shortcut__icon-wrap) {
      flex: 1;
      min-width: 0;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .shortcut__chevron {
      color: var(--makko-text-subtle);
      font-size: 12px;
      opacity: 0;
      transform: translateX(-4px);
      transition: opacity var(--makko-transition), transform var(--makko-transition);
    }

    .shortcut:hover .shortcut__chevron {
      opacity: 1;
      transform: translateX(0);
      color: var(--makko-accent);
    }

    .summary__grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 12px;
    }

    .summary__card {
      display: flex;
      align-items: center;
      gap: 14px;
      background: var(--makko-surface-gradient);
      border: 1px solid var(--makko-border);
      border-radius: var(--makko-radius-lg);
      padding: 18px 16px;
      min-height: 96px;
      box-shadow: var(--makko-shadow-sm), var(--makko-inset-highlight);
      transition:
        border-color var(--makko-transition),
        transform var(--makko-transition),
        box-shadow var(--makko-transition);
    }

    .summary__card:hover {
      border-color: var(--makko-border-accent);
      transform: translateY(-2px);
      box-shadow: var(--makko-glow-accent);
    }

    .summary__icon-wrap {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 44px;
      height: 44px;
      border-radius: 12px;
      background: rgba(0, 0, 0, 0.3);
      border: 1px solid var(--makko-border);
      color: var(--makko-text-muted);
      flex-shrink: 0;
    }

    .summary__icon-wrap[data-tone='info'] {
      background: var(--makko-info-dim);
      border-color: rgba(96, 165, 250, 0.3);
      color: var(--makko-info);
    }

    .summary__icon-wrap[data-tone='warn'] {
      background: var(--makko-warn-dim);
      border-color: rgba(251, 191, 36, 0.3);
      color: var(--makko-warn);
    }

    .summary__icon-wrap[data-tone='success'] {
      background: var(--makko-success-dim);
      border-color: rgba(74, 222, 128, 0.3);
      color: var(--makko-success);
    }

    .summary__value {
      display: block;
      font-size: 24px;
      font-weight: 800;
      line-height: 1.15;
      letter-spacing: -0.02em;
      color: var(--makko-text-primary);
      font-variant-numeric: tabular-nums;
    }

    .summary__label {
      display: block;
      font-size: 12.5px;
      color: var(--makko-text-muted);
      line-height: 1.3;
      margin-top: 2px;
    }

    .home-stack {
      display: flex;
      flex-direction: column;
      gap: 20px;
      min-width: 0;
    }

    .machines__head {
      display: flex;
      align-items: center;
      gap: 14px;
      margin-bottom: 14px;
    }

    .machines h2 {
      margin: 0;
      font-size: 15px;
      font-weight: 700;
      letter-spacing: 0.04em;
      text-transform: uppercase;
      color: var(--makko-text-secondary);
      white-space: nowrap;
    }

    .machines__rule {
      flex: 1;
      height: 1px;
      background: linear-gradient(90deg, var(--makko-border-strong), transparent);
    }

    .machines__link {
      font-size: 12px;
      font-weight: 600;
      color: var(--makko-accent);
      text-decoration: none;
      white-space: nowrap;
      transition: color var(--makko-transition);
    }

    .machines__link:hover {
      color: var(--makko-accent-strong);
    }

    .machines__grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(140px, 1fr));
      gap: 10px;
    }

    .machine-card {
      position: relative;
      display: flex;
      flex-direction: column;
      gap: 4px;
      padding: 14px 14px 14px 18px;
      background: var(--makko-surface-gradient);
      border: 1px solid var(--makko-border);
      border-radius: var(--makko-radius-lg);
      text-decoration: none;
      color: inherit;
      box-shadow: var(--makko-shadow-sm), var(--makko-inset-highlight);
      transition:
        border-color var(--makko-transition),
        transform var(--makko-transition),
        box-shadow var(--makko-transition);
    }

    .machine-card:hover,
    .machine-card:focus-visible {
      border-color: var(--makko-border-accent);
      transform: translateY(-2px);
      box-shadow: var(--makko-glow-accent);
    }

    .machine-card--skel {
      pointer-events: none;
      min-height: 88px;
      gap: 8px;
    }

    .machine-card__led {
      position: absolute;
      left: 8px;
      top: 50%;
      transform: translateY(-50%);
      width: 8px;
      height: 8px;
      border-radius: 50%;
      background: var(--makko-border-strong);
    }

    .machine-card[data-status='disponivel'] {
      border-color: rgba(74, 222, 128, 0.35);
    }

    .machine-card[data-status='disponivel'] .machine-card__led {
      background: var(--makko-success);
      box-shadow: 0 0 10px var(--makko-success);
    }

    .machine-card[data-status='manutencao'] {
      border-color: rgba(251, 191, 36, 0.35);
    }

    .machine-card[data-status='manutencao'] .machine-card__led {
      background: var(--makko-warn);
      box-shadow: 0 0 10px var(--makko-warn);
    }

    .machine-card[data-status='parada'] {
      border-color: rgba(248, 113, 113, 0.35);
    }

    .machine-card[data-status='parada'] .machine-card__led {
      background: var(--makko-danger);
      box-shadow: 0 0 10px var(--makko-danger);
    }

    .machine-card__id {
      font-size: 14px;
      font-weight: 700;
      color: var(--makko-text-primary);
      font-variant-numeric: tabular-nums;
    }

    .machine-card__model {
      font-size: 11.5px;
      color: var(--makko-text-muted);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .machine-card__status {
      margin-top: 4px;
      font-size: 10.5px;
      font-weight: 700;
      letter-spacing: 0.06em;
      text-transform: uppercase;
      color: var(--makko-text-subtle);
    }

    .machine-card[data-status='disponivel'] .machine-card__status { color: var(--makko-success); }
    .machine-card[data-status='manutencao'] .machine-card__status { color: var(--makko-warn); }
    .machine-card[data-status='parada'] .machine-card__status { color: var(--makko-danger); }
  `,
})
export class Home implements OnInit {
  private readonly ordemService = inject(OrdemProducaoFakeService);
  private readonly maquinaService = inject(MaquinaFakeService);
  private readonly planejamentoService = inject(PlanejamentoFakeService);
  private readonly apontamentoService = inject(ApontamentoFakeService);
  private readonly clienteService = inject(ClienteFakeService);
  private readonly produtoService = inject(ProdutoFakeService);

  readonly kpis = signal<Kpi[]>([]);
  readonly loading = signal(true);
  readonly error = signal(false);
  readonly machines = signal<MachineLight[]>([]);
  readonly summary = signal({
    planejamentos: 0,
    aguardando: 0,
    concluidas: 0,
    totalOrdens: 0,
  });

  readonly shortcuts: Shortcut[] = [
    { label: 'Clientes', icon: 'pi pi-users', routerLink: '/clientes' },
    { label: 'Produtos', icon: 'pi pi-box', routerLink: '/produtos' },
    { label: 'Máquinas', icon: 'pi pi-cog', routerLink: '/maquinas' },
    { label: 'Moldes', icon: 'pi pi-objects-column', routerLink: '/moldes' },
    { label: 'Parâmetros', icon: 'pi pi-sliders-h', routerLink: '/parametros' },
    { label: 'Itens de planejamento', icon: 'pi pi-list', routerLink: '/itens-planejamento' },
    { label: 'Apontamentos', icon: 'pi pi-stopwatch', routerLink: '/apontamentos' },
    { label: 'Usuários', icon: 'pi pi-user', routerLink: '/usuarios' },
  ];

  async ngOnInit(): Promise<void> {
    await this.loadData();
  }

  async loadData(): Promise<void> {
    this.loading.set(true);
    this.error.set(false);
    try {
      const [ordens, maquinas, planejamentos, apontamentos, clientes, produtos] = await Promise.all([
        this.ordemService.getAll(),
        this.maquinaService.getAll(),
        this.planejamentoService.getAll(),
        this.apontamentoService.getAll(),
        this.clienteService.getAll(),
        this.produtoService.getAll(),
      ]);

      const hoje = new Date();
      hoje.setHours(0, 0, 0, 0);

      const kpis: Kpi[] = [
        {
          label: 'OPs pendentes',
          value: ordens.filter((o) => o.status === 'pendente').length,
          icon: 'pi pi-hourglass',
          routerLink: '/ordens',
          tone: 'warn',
        },
        {
          label: 'OPs em produção',
          value: ordens.filter((o) => o.status === 'em_producao').length,
          icon: 'pi pi-play-circle',
          routerLink: '/ordens',
          tone: 'info',
        },
        {
          label: 'Planejamentos atrasados',
          value: planejamentos.filter((p) => p.status === 'atrasado').length,
          icon: 'pi pi-exclamation-triangle',
          routerLink: '/planejamentos',
          tone: 'danger',
        },
        {
          label: 'Máquinas em manutenção/parada',
          value: maquinas.filter((m) => m.status !== 'disponivel').length,
          icon: 'pi pi-wrench',
          routerLink: '/maquinas',
          tone: 'warn',
        },
        {
          label: 'Apontamentos de hoje',
          value: apontamentos.filter((a) => new Date(a.dataHora) >= hoje).length,
          icon: 'pi pi-stopwatch',
          routerLink: '/apontamentos',
          tone: 'success',
        },
        {
          label: 'Clientes ativos',
          value: clientes.filter((c) => c.status === 'ativo').length,
          icon: 'pi pi-users',
          routerLink: '/clientes',
          tone: 'default',
        },
        {
          label: 'Produtos ativos',
          value: produtos.filter((p) => p.status === 'ativo').length,
          icon: 'pi pi-box',
          routerLink: '/produtos',
          tone: 'default',
        },
      ];

      this.kpis.set(kpis);
      this.machines.set(maquinas.map((m: Maquina) => this.toMachineLight(m)));
      this.summary.set({
        planejamentos: planejamentos.length,
        aguardando: planejamentos.filter((p) => p.status === 'aguardando').length,
        concluidas: ordens.filter((o) => o.status === 'concluida').length,
        totalOrdens: ordens.length,
      });
    } catch {
      this.error.set(true);
    } finally {
      this.loading.set(false);
    }
  }

  private toMachineLight(m: Maquina): MachineLight {
    const labels: Record<StatusMaquina, string> = {
      disponivel: 'Disponível',
      manutencao: 'Manutenção',
      parada: 'Parada',
    };
    return {
      id: m.id,
      identificacao: m.identificacao,
      modelo: m.modelo,
      status: m.status,
      statusLabel: labels[m.status] ?? m.status,
    };
  }
}
