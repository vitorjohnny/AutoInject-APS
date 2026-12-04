import { ChangeDetectionStrategy, Component, Input } from '@angular/core';

export type StatTone = 'default' | 'info' | 'warn' | 'danger' | 'success';

@Component({
  selector: 'app-stat-strip',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (items.length) {
      <section class="stat-strip" role="list" [attr.aria-label]="label">
        @for (item of items; track item.label) {
          <div class="stat-strip__card" role="listitem" [attr.data-tone]="item.tone ?? 'default'">
            <span class="stat-strip__value">{{ item.value }}</span>
            <span class="stat-strip__label">{{ item.label }}</span>
            @if (item.icon) {
              <i [class]="'stat-strip__icon pi ' + item.icon" aria-hidden="true"></i>
            }
          </div>
        }
      </section>
    }
  `,
  styles: `
    :host {
      display: block;
      margin-bottom: 16px;
    }

    .stat-strip {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
      gap: 12px;
    }

    .stat-strip__card {
      position: relative;
      overflow: hidden;
      display: flex;
      flex-direction: column;
      gap: 4px;
      min-height: 92px;
      padding: 16px 18px;
      background: var(--makko-surface-gradient);
      border: 1px solid var(--makko-border);
      border-radius: var(--makko-radius-lg);
      box-shadow: var(--makko-shadow-sm), var(--makko-inset-highlight);
    }

    .stat-strip__card::before {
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

    .stat-strip__card[data-tone='info']::before {
      background: var(--makko-info);
      box-shadow: 0 0 8px var(--makko-info);
    }

    .stat-strip__card[data-tone='warn']::before {
      background: var(--makko-warn);
      box-shadow: 0 0 8px var(--makko-warn);
    }

    .stat-strip__card[data-tone='danger']::before {
      background: var(--makko-danger);
      box-shadow: 0 0 8px var(--makko-danger);
    }

    .stat-strip__card[data-tone='success']::before {
      background: var(--makko-success);
      box-shadow: 0 0 8px var(--makko-success);
    }

    .stat-strip__value {
      font-size: 24px;
      font-weight: 800;
      line-height: 1.15;
      letter-spacing: -0.02em;
      color: var(--makko-text-primary);
      font-variant-numeric: tabular-nums;
    }

    .stat-strip__label {
      font-size: 12.5px;
      line-height: 1.35;
      color: var(--makko-text-muted);
    }

    .stat-strip__icon {
      position: absolute;
      top: 16px;
      right: 16px;
      font-size: 15px;
      color: var(--makko-text-subtle);
      opacity: 0.85;
      transition: color var(--makko-transition);
    }

    .stat-strip__card[data-tone='info'] .stat-strip__icon {
      color: var(--makko-info);
    }

    .stat-strip__card[data-tone='warn'] .stat-strip__icon {
      color: var(--makko-warn);
    }

    .stat-strip__card[data-tone='danger'] .stat-strip__icon {
      color: var(--makko-danger);
    }

    .stat-strip__card[data-tone='success'] .stat-strip__icon {
      color: var(--makko-success);
    }
  `,
})
export class StatStripComponent {
  @Input() label = 'Resumo';
  @Input() items: {
    label: string;
    value: string | number;
    tone?: StatTone;
    icon?: string;
  }[] = [];
}
