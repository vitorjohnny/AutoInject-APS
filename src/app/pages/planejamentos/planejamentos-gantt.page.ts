import { ChangeDetectionStrategy, Component, OnInit, computed, inject, signal  } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { Planejamento, StatusPlanejamento } from '../../core/models';
import { PlanejamentoFakeService } from '../../core/fake/planejamento.fake';
import { MaquinaFakeService } from '../../core/fake/maquina.fake';
import { OrdemProducaoFakeService } from '../../core/fake/ordem-producao.fake';
import { PageHeader } from '../../shared/components/page-header/page-header';
import { TableStateComponent, TableState } from '../../shared/components/table-state/table-state';
import { StatStripComponent } from '../../shared/components/stat-strip/stat-strip';

const HOUR_MS = 60 * 60 * 1000;
const DAY_MS = 24 * HOUR_MS;

interface GanttBar {
  planejamento: Planejamento;
  leftPct: number;
  widthPct: number;
}

interface GanttRow {
  maquinaId: number;
  maquinaLabel: string;
  bars: GanttBar[];
}

@Component({
  selector: 'app-planejamentos-gantt',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [PageHeader, TableStateComponent, ButtonModule, RouterLink, StatStripComponent],
  template: `
    <div class="bento">
    <app-page-header class="bento__header" title="Gantt de planejamento" subtitle="Visão simplificada por máquina" />

    <div class="panel bento__main bento__main--full">
      <app-stat-strip [items]="dayStats()" label="Resumo do dia" />

      <div class="toolbar">
        <div class="nav">
          <p-button
            icon="pi pi-chevron-left"
            ariaLabel="Dia anterior"
            [text]="true"
            severity="secondary"
            (onClick)="prevDay()"
          />
          <span class="range" aria-live="polite">{{ rangeLabel() }}</span>
          <p-button
            icon="pi pi-chevron-right"
            ariaLabel="Próximo dia"
            [text]="true"
            severity="secondary"
            (onClick)="nextDay()"
          />
          <p-button label="Hoje" icon="pi pi-calendar" severity="secondary" [text]="true" (onClick)="goToday()" />
        </div>
        <p-button label="Lista de planejamentos" icon="pi pi-list" severity="secondary" [text]="true" routerLink="/planejamentos" />
      </div>

      <app-table-state
        [state]="displayState()"
        emptyMessage="Nenhum planejamento no período"
        emptyActionLabel="Novo planejamento"
        (emptyAction)="goToNew()"
        (retry)="load()"
      />

      @if (state() === 'ready' || state() === 'empty') {
        <div class="gantt">
          <div class="gantt__header">
            <div class="gantt__label-col">Máquina</div>
            <div class="gantt__track">
              @for (tick of ticks(); track tick.ts) {
                <div class="gantt__tick" [style.left.%]="tick.leftPct">
                  <span class="gantt__tick-label">{{ tick.label }}</span>
                </div>
              }
            </div>
          </div>

          @for (row of rows(); track row.maquinaId) {
            <div class="gantt__row">
              <div class="gantt__label-col">{{ row.maquinaLabel }}</div>
              <div class="gantt__track">
                @for (bar of row.bars; track bar.planejamento.id) {
                  <div
                    class="gantt__bar"
                    role="button"
                    tabindex="0"
                    [style.left.%]="bar.leftPct"
                    [style.width.%]="bar.widthPct"
                    [class.gantt__bar--aguardando]="bar.planejamento.status === 'aguardando'"
                    [class.gantt__bar--em_producao]="bar.planejamento.status === 'em_producao'"
                    [class.gantt__bar--concluido]="bar.planejamento.status === 'concluido'"
                    [class.gantt__bar--atrasado]="bar.planejamento.status === 'atrasado'"
                    [title]="barTitle(bar.planejamento)"
                    [attr.aria-label]="barTitle(bar.planejamento)"
                    (click)="edit(bar.planejamento)"
                    (keydown.enter)="edit(bar.planejamento)"
                    (keydown.space)="edit(bar.planejamento); $event.preventDefault()"
                  >
                    <span class="gantt__bar-text">{{ ordemLabel(bar.planejamento.ordemId) }}</span>
                  </div>
                }
              </div>
            </div>
          }

          <div class="legend" aria-hidden="true">
            <span class="legend__item"><i class="dot dot--aguardando"></i> Aguardando</span>
            <span class="legend__item"><i class="dot dot--em_producao"></i> Em produção</span>
            <span class="legend__item"><i class="dot dot--concluido"></i> Concluído</span>
            <span class="legend__item"><i class="dot dot--atrasado"></i> Atrasado</span>
          </div>
        </div>
      }
    </div>
    </div>
`,
  styles: `
    .panel {
      padding: 16px;
      overflow-x: auto;
    }

    .toolbar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      margin-bottom: 16px;
      flex-wrap: wrap;
    }

    .nav {
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .range {
      font-size: 14px;
      font-weight: 700;
      letter-spacing: 0.02em;
      color: var(--makko-accent);
      min-width: 180px;
      text-align: center;
      background: var(--makko-accent-dim);
      border: 1px solid rgba(0, 212, 255, 0.28);
      border-radius: 999px;
      padding: 6px 14px;
      font-variant-numeric: tabular-nums;
    }

    .gantt {
      min-width: 720px;
    }

    .gantt__header,
    .gantt__row {
      display: grid;
      grid-template-columns: 120px 1fr;
      gap: 8px;
      align-items: stretch;
    }

    .gantt__header {
      margin-bottom: 6px;
    }

    .gantt__label-col {
      font-size: 12px;
      color: var(--makko-text-muted);
      display: flex;
      align-items: center;
    }

    .gantt__header .gantt__label-col {
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.04em;
      font-size: 11px;
    }

    .gantt__track {
      position: relative;
      height: 42px;
      background:
        linear-gradient(180deg, rgba(0, 0, 0, 0.35), rgba(0, 0, 0, 0.18));
      border: 1px solid var(--makko-border);
      border-radius: 8px;
      overflow: hidden;
      box-shadow: inset 0 1px 3px rgba(0, 0, 0, 0.35);
    }

    .gantt__header .gantt__track {
      height: 28px;
      background: transparent;
      border-color: transparent;
    }

    .gantt__row {
      margin-bottom: 6px;
    }

    .gantt__tick {
      position: absolute;
      top: 0;
      bottom: 0;
      border-left: 1px dashed var(--makko-border);
      padding-left: 4px;
      display: flex;
      align-items: center;
    }

    .gantt__tick-label {
      font-size: 10px;
      color: var(--makko-text-subtle);
      white-space: nowrap;
    }

    .gantt__bar {
      position: absolute;
      top: 6px;
      height: 30px;
      border-radius: 7px;
      display: flex;
      align-items: center;
      padding: 0 10px;
      overflow: hidden;
      cursor: pointer;
      font-size: 11px;
      font-weight: 700;
      letter-spacing: 0.02em;
      color: var(--makko-accent-contrast);
      min-width: 4px;
      box-sizing: border-box;
      border: 1px solid rgba(255, 255, 255, 0.12);
      box-shadow: var(--makko-shadow-sm), inset 0 1px 0 rgba(255, 255, 255, 0.18);
      transition: filter var(--makko-transition), transform var(--makko-transition), box-shadow var(--makko-transition);
      text-align: left;
    }

    .gantt__bar:hover {
      filter: brightness(1.12);
      transform: translateY(-1px);
      z-index: 2;
    }

    .gantt__bar:focus-visible {
      outline: 2px solid var(--makko-accent);
      outline-offset: 2px;
      filter: brightness(1.12);
      z-index: 2;
    }

    .gantt__bar-text {
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .gantt__bar--aguardando {
      background: linear-gradient(180deg, var(--makko-text-muted), var(--makko-text-subtle));
      color: var(--makko-accent-contrast);
    }

    .gantt__bar--em_producao {
      background: linear-gradient(180deg, var(--makko-accent-strong), var(--makko-accent));
      color: var(--makko-accent-contrast);
      box-shadow: var(--makko-shadow-sm), 0 0 12px var(--makko-accent-glow);
    }

    .gantt__bar--concluido {
      background: linear-gradient(180deg, var(--makko-success), var(--makko-success));
      color: var(--makko-success-contrast);
    }

    .gantt__bar--atrasado {
      background: linear-gradient(180deg, var(--makko-danger), var(--makko-danger));
      color: var(--makko-danger-contrast);
      box-shadow: var(--makko-shadow-sm), 0 0 12px rgba(248, 113, 113, 0.3);
    }

    .legend {
      display: flex;
      flex-wrap: wrap;
      gap: 12px;
      margin-top: 14px;
      font-size: 12px;
      color: var(--makko-text-secondary);
    }

    .legend__item {
      display: inline-flex;
      align-items: center;
      gap: 6px;
    }

    .dot {
      width: 10px;
      height: 10px;
      border-radius: 3px;
      display: inline-block;
    }

    .dot--aguardando {
      background: var(--makko-text-muted);
    }

    .dot--em_producao {
      background: var(--makko-accent);
    }

    .dot--concluido {
      background: var(--makko-success);
    }

    .dot--atrasado {
      background: var(--makko-danger);
    }
  `,
})
export class PlanejamentosGanttPage implements OnInit {
  private readonly service = inject(PlanejamentoFakeService);
  private readonly maquinaService = inject(MaquinaFakeService);
  private readonly ordemService = inject(OrdemProducaoFakeService);
  private readonly router = inject(Router);

  readonly state = signal<TableState>('loading');
  readonly planejamentos = signal<Planejamento[]>([]);

  readonly dayStart = signal<Date>(startOfDay(new Date()));

  readonly windowStart = computed(() => this.dayStart().getTime());
  readonly windowEnd = computed(() => this.windowStart() + DAY_MS);

  readonly hasBarsForDay = computed(() => this.rows().some((r) => r.bars.length > 0));

  readonly displayState = computed<TableState>(() => {
    const s = this.state();
    if (s !== 'ready') return s;
    return this.hasBarsForDay() ? 'ready' : 'empty';
  });

  readonly rangeLabel = computed(() => {
    const start = new Date(this.windowStart());
    const end = new Date(this.windowEnd() - 1);
    const opts: Intl.DateTimeFormatOptions = { day: '2-digit', month: 'short', year: 'numeric' };
    return `${start.toLocaleDateString('pt-BR', opts)} — ${end.toLocaleDateString('pt-BR', opts)}`;
  });

  readonly ticks = computed(() => {
    const start = this.windowStart();
    const list: { ts: number; leftPct: number; label: string }[] = [];
    for (let h = 0; h < 24; h += 3) {
      const ts = start + h * HOUR_MS;
      list.push({
        ts,
        leftPct: (h / 24) * 100,
        label: `${String(h).padStart(2, '0')}:00`,
      });
    }
    return list;
  });

  readonly rows = computed<GanttRow[]>(() => {
    const start = this.windowStart();
    const end = this.windowEnd();
    const maquinas = this.maquinaService.list();
    const all = this.planejamentos();

    return maquinas.map((m) => {
      const bars = all
        .filter((p) => p.maquinaId === m.id)
        .map((p) => {
          const inicio = toDate(p.inicio).getTime();
          const fim = toDate(p.fim).getTime();
          const clippedStart = Math.max(inicio, start);
          const clippedEnd = Math.min(fim, end);
          const visible = clippedEnd > clippedStart;
          return {
            planejamento: p,
            leftPct: visible ? ((clippedStart - start) / DAY_MS) * 100 : 0,
            widthPct: visible ? ((clippedEnd - clippedStart) / DAY_MS) * 100 : 0,
            visible,
          };
        })
        .filter((b) => b.visible && b.widthPct > 0);

      return { maquinaId: m.id, maquinaLabel: m.identificacao, bars };
    });
  });

  readonly dayStats = computed(() => {
    const rows = this.rows();
    const bars = rows.flatMap((r) => r.bars);
    const byStatus = new Map<string, number>();
    for (const b of bars) {
      const s = b.planejamento.status;
      byStatus.set(s, (byStatus.get(s) ?? 0) + 1);
    }
    return [
      { label: 'Máquinas', value: rows.length, icon: 'pi pi-cog' },
      { label: 'Agendamentos', value: bars.length, icon: 'pi pi-calendar' },
      { label: 'Em produção', value: byStatus.get('em_producao') ?? 0, tone: 'info' as const, icon: 'pi pi-play-circle' },
      { label: 'Atrasados', value: byStatus.get('atrasado') ?? 0, tone: 'danger' as const, icon: 'pi pi-exclamation-triangle' },
      { label: 'Concluídos', value: byStatus.get('concluido') ?? 0, tone: 'success' as const, icon: 'pi pi-check-circle' },
    ];
  });

  async ngOnInit(): Promise<void> {
    await Promise.all([this.maquinaService.getAll(), this.ordemService.getAll()]);
    await this.load();
  }

  async load(): Promise<void> {
    this.state.set('loading');
    try {
      const data = await this.service.getAll();
      this.planejamentos.set(data);
      this.state.set(data.length ? 'ready' : 'empty');
    } catch {
      this.state.set('error');
    }
  }

  prevDay(): void {
    const d = new Date(this.dayStart());
    d.setDate(d.getDate() - 1);
    this.dayStart.set(d);
  }

  nextDay(): void {
    const d = new Date(this.dayStart());
    d.setDate(d.getDate() + 1);
    this.dayStart.set(d);
  }

  goToday(): void {
    this.dayStart.set(startOfDay(new Date()));
  }

  ordemLabel(id: number): string {
    const o = this.ordemService.list().find((x) => x.id === id);
    return o ? o.numero : `#${id}`;
  }

  barTitle(p: Planejamento): string {
    const status = STATUS_LABEL[p.status] ?? p.status;
    return `${this.ordemLabel(p.ordemId)} · ${status}`;
  }

  edit(p: Planejamento): void {
    void this.router.navigate(['/planejamentos', p.id]);
  }

  goToNew(): void {
    void this.router.navigate(['/planejamentos/novo']);
  }
}

const STATUS_LABEL: Record<StatusPlanejamento, string> = {
  aguardando: 'Aguardando',
  em_producao: 'Em produção',
  concluido: 'Concluído',
  atrasado: 'Atrasado',
};

function startOfDay(d: Date): Date {
  const copy = new Date(d);
  copy.setHours(0, 0, 0, 0);
  return copy;
}

function toDate(value: Date | string): Date {
  return value instanceof Date ? value : new Date(value);
}
