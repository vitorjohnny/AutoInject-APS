import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ButtonModule } from 'primeng/button';

export interface BreadcrumbItem {
  label: string;
  routerLink?: string;
}

@Component({
  selector: 'app-page-header',
  imports: [ButtonModule, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <header class="page-header">
      <div class="page-header__text">
        <div class="page-header__eyebrow" aria-hidden="true"></div>
        <div>
          @if (breadcrumbs?.length) {
            <nav class="page-header__crumbs" aria-label="Breadcrumb">
              @for (crumb of breadcrumbs!; track crumb.label; let last = $last) {
                @if (!last && crumb.routerLink) {
                  <a class="page-header__crumb-link" [routerLink]="crumb.routerLink">{{ crumb.label }}</a>
                  <span class="page-header__crumb-sep" aria-hidden="true">/</span>
                } @else {
                  <span class="page-header__crumb-current" [attr.aria-current]="last ? 'page' : null">{{ crumb.label }}</span>
                  @if (!last) {
                    <span class="page-header__crumb-sep" aria-hidden="true">/</span>
                  }
                }
              }
            </nav>
          }
          <h1 class="page-header__title">{{ title }}</h1>
          @if (subtitle) {
            <p class="page-header__subtitle">{{ subtitle }}</p>
          }
        </div>
      </div>
      @if (actionLabel) {
        <p-button
          class="page-header__action"
          [label]="actionLabel"
          icon="pi pi-plus"
          (onClick)="action.emit()"
        />
      }
    </header>
  `,
  styles: `
    .page-header {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 12px 16px;
      margin-bottom: 20px;
    }

    .page-header__crumbs {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 6px;
      margin-bottom: 6px;
      font-size: 12px;
      color: var(--makko-text-muted);
    }

    .page-header__crumb-link {
      color: var(--makko-text-muted);
      text-decoration: none;
      transition: color var(--makko-transition);
    }

    .page-header__crumb-link:hover {
      color: var(--makko-accent);
    }

    .page-header__crumb-sep {
      color: var(--makko-text-subtle);
    }

    .page-header__crumb-current {
      color: var(--makko-text-secondary);
      font-weight: 600;
    }

    .page-header__text {
      display: flex;
      align-items: stretch;
      gap: 14px;
      min-width: 0;
    }

    .page-header__eyebrow {
      width: 4px;
      border-radius: 4px;
      background: linear-gradient(
        180deg,
        var(--makko-accent) 0%,
        rgba(0, 212, 255, 0.35) 60%,
        transparent 100%
      );
      box-shadow: 0 0 12px var(--makko-accent-glow);
      flex-shrink: 0;
    }

    .page-header__title {
      margin: 0;
      font-size: 22px;
      font-weight: 700;
      letter-spacing: -0.01em;
      color: var(--makko-text-primary);
    }

    .page-header__subtitle {
      margin: 4px 0 0;
      font-size: 13px;
      color: var(--makko-text-muted);
    }

    .page-header__action ::ng-deep .p-button {
      box-shadow: var(--makko-shadow-sm), 0 0 0 1px rgba(0, 212, 255, 0.25);
    }

    @media (max-width: 640px) {
      .page-header {
        align-items: flex-start;
      }

      .page-header__title {
        font-size: 19px;
      }
    }
  `,
})
export class PageHeader {
  @Input({ required: true }) title!: string;
  @Input() subtitle?: string;
  @Input() actionLabel?: string;
  @Input() breadcrumbs?: BreadcrumbItem[];
  @Output() readonly action = new EventEmitter<void>();
}
