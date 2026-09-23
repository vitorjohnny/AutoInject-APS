import { ChangeDetectionStrategy, Component, Input } from '@angular/core';

@Component({
  selector: 'app-form-aside',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <aside class="form-aside">
      <div class="form-aside__head">
        <span class="form-aside__icon-wrap">
          <i [class]="icon" aria-hidden="true"></i>
        </span>
        <h3 class="form-aside__title">{{ title }}</h3>
      </div>
      <ul class="form-aside__list">
        @for (tip of tips; track $index) {
          <li class="form-aside__tip">{{ tip }}</li>
        }
      </ul>
    </aside>
  `,
  styles: `
    :host {
      display: block;
    }

    @media (min-width: 961px) {
      :host {
        position: sticky;
        top: 24px;
      }
    }

    .form-aside {
      position: relative;
      overflow: hidden;
      padding: 18px;
      background: rgba(0, 0, 0, 0.28);
      border: 1px solid var(--makko-border);
      border-radius: var(--makko-radius-lg);
      box-shadow: var(--makko-shadow-sm), var(--makko-inset-highlight);
    }

    .form-aside::before {
      content: '';
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      height: 2px;
      background: linear-gradient(
        90deg,
        transparent 0%,
        var(--makko-accent) 18%,
        rgba(0, 212, 255, 0.35) 55%,
        transparent 100%
      );
      opacity: 0.75;
      pointer-events: none;
    }

    .form-aside__head {
      display: flex;
      align-items: center;
      gap: 10px;
      margin-bottom: 14px;
    }

    .form-aside__icon-wrap {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 30px;
      height: 30px;
      border-radius: 8px;
      background: var(--makko-accent-dim);
      border: 1px solid rgba(0, 212, 255, 0.3);
      color: var(--makko-accent);
      font-size: 14px;
      flex-shrink: 0;
    }

    .form-aside__title {
      margin: 0;
      font-size: 13px;
      font-weight: 700;
      letter-spacing: 0.06em;
      text-transform: uppercase;
      color: var(--makko-text-secondary);
    }

    .form-aside__list {
      list-style: none;
      margin: 0;
      padding: 0;
      display: flex;
      flex-direction: column;
      gap: 10px;
    }

    .form-aside__tip {
      position: relative;
      padding-left: 16px;
      font-size: 13px;
      line-height: 1.5;
      color: var(--makko-text-muted);
    }

    .form-aside__tip::before {
      content: '';
      position: absolute;
      left: 0;
      top: 0.55em;
      width: 6px;
      height: 6px;
      border-radius: 50%;
      background: var(--makko-accent);
      box-shadow: 0 0 6px var(--makko-accent-glow);
    }
  `,
})
export class FormAsideComponent {
  @Input() title = 'Orientações';
  @Input() tips: string[] = [];
  @Input() icon = 'pi pi-info-circle';
}
