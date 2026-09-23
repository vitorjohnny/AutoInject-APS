import { ChangeDetectionStrategy, Component, ElementRef, HostListener, OnDestroy, ViewChild, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { NAV_COMMANDS, NAV_HOTKEYS, NavCommand } from '../../nav-commands';

@Component({
  selector: 'app-command-palette',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (open()) {
      <div class="palette-backdrop" (click)="close()" aria-hidden="true"></div>
      <div
        class="palette"
        role="dialog"
        aria-modal="true"
        aria-label="Paleta de comandos"
        (keydown.escape)="close()"
        (keydown.arrowdown)="move(1)"
        (keydown.arrowup)="move(-1)"
        (keydown.enter)="runActive()"
      >
        <div class="palette__search">
          <i class="pi pi-search" aria-hidden="true"></i>
          <input
            #input
            type="text"
            class="palette__input"
            placeholder="Buscar páginas e ações… (Esc para fechar)"
            [attr.aria-label]="'Buscar comandos'"
            [value]="query()"
            (input)="onInput($event)"
            autocomplete="off"
            spellcheck="false"
          />
          <kbd class="palette__kbd">Ctrl K</kbd>
        </div>
        <ul class="palette__list" role="listbox" aria-label="Resultados">
          @for (cmd of results(); track cmd.route; let i = $index) {
            <li
              class="palette__item"
              role="option"
              [class.palette__item--active]="i === activeIndex()"
              [attr.aria-selected]="i === activeIndex()"
              (click)="run(cmd)"
              (mouseenter)="activeIndex.set(i)"
            >
              <i class="pi {{ cmd.icon }}" aria-hidden="true"></i>
              <span class="palette__label">{{ cmd.label }}</span>
              <span class="palette__route">{{ cmd.route }}</span>
            </li>
          } @empty {
            <li class="palette__empty" role="presentation">Nenhum comando encontrado</li>
          }
        </ul>
      </div>
    }
  `,
  styles: `
    :host {
      display: contents;
    }

    .palette-backdrop {
      position: fixed;
      inset: 0;
      z-index: 2000;
      background: rgba(0, 0, 0, 0.55);
      backdrop-filter: blur(2px);
    }

    .palette {
      position: fixed;
      top: 12vh;
      left: 50%;
      transform: translateX(-50%);
      z-index: 2001;
      width: min(560px, calc(100vw - 32px));
      background: var(--makko-surface-raised);
      border: 1px solid var(--makko-border-strong);
      border-radius: var(--makko-radius-card);
      box-shadow: var(--makko-shadow-lg), 0 0 0 1px rgba(0, 212, 255, 0.12);
      overflow: hidden;
    }

    .palette__search {
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 14px 16px;
      border-bottom: 1px solid var(--makko-border);
      color: var(--makko-accent);
    }

    .palette__input {
      flex: 1;
      min-width: 0;
      border: none;
      outline: none;
      background: transparent;
      color: var(--makko-text-primary);
      font-size: 15px;
      font-family: inherit;
    }

    .palette__input::placeholder {
      color: var(--makko-text-muted);
    }

    .palette__kbd {
      font-size: 10px;
      font-weight: 700;
      letter-spacing: 0.06em;
      color: var(--makko-text-muted);
      background: rgba(0, 0, 0, 0.3);
      border: 1px solid var(--makko-border);
      border-radius: 6px;
      padding: 3px 7px;
    }

    .palette__list {
      list-style: none;
      margin: 0;
      padding: 8px;
      max-height: 320px;
      overflow-y: auto;
    }

    .palette__item {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 10px 12px;
      border-radius: var(--makko-radius-sm);
      cursor: pointer;
      color: var(--makko-text-secondary);
      transition: background var(--makko-transition), color var(--makko-transition);
    }

    .palette__item i {
      color: var(--makko-accent);
      width: 16px;
      text-align: center;
    }

    .palette__item--active,
    .palette__item:hover {
      background: var(--makko-accent-dim);
      color: var(--makko-text-primary);
    }

    .palette__label {
      flex: 1;
      min-width: 0;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      font-size: 14px;
      font-weight: 500;
    }

    .palette__route {
      font-size: 11px;
      color: var(--makko-text-subtle);
      font-family: ui-monospace, monospace;
    }

    .palette__empty {
      padding: 20px;
      text-align: center;
      color: var(--makko-text-muted);
      font-size: 13px;
    }
  `,
})
export class CommandPalette implements OnDestroy {
  private readonly router = inject(Router);

  readonly open = signal(false);
  readonly query = signal('');
  readonly activeIndex = signal(0);

  readonly results = computed<NavCommand[]>(() => {
    const q = this.query().trim().toLowerCase();
    if (!q) return NAV_COMMANDS;
    return NAV_COMMANDS.filter(
      (c) =>
        c.label.toLowerCase().includes(q) ||
        c.route.toLowerCase().includes(q) ||
        (c.keywords ?? '').toLowerCase().includes(q),
    );
  });

  @ViewChild('input') private input?: ElementRef<HTMLInputElement>;

  private buffer = '';
  private bufferTimer: ReturnType<typeof setTimeout> | null = null;

  ngOnDestroy(): void {
    if (this.bufferTimer) clearTimeout(this.bufferTimer);
  }

  @HostListener('window:keydown', ['$event'])
  onKeydown(event: KeyboardEvent): void {
    const target = event.target as HTMLElement | null;
    const typing =
      !!target &&
      (target.tagName === 'INPUT' ||
        target.tagName === 'TEXTAREA' ||
        target.tagName === 'SELECT' ||
        target.isContentEditable);

    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
      event.preventDefault();
      this.toggle();
      return;
    }

    if (this.open()) return;
    if (typing || event.ctrlKey || event.metaKey || event.altKey) return;

    const key = event.key.toLowerCase();
    if (!/^[a-z]$/.test(key)) return;

    this.buffer += key;
    if (this.bufferTimer) clearTimeout(this.bufferTimer);
    this.bufferTimer = setTimeout(() => {
      this.buffer = '';
    }, 800);

    for (const hot of NAV_HOTKEYS) {
      const seq = hot.sequence.join('');
      if (this.buffer === seq) {
        event.preventDefault();
        this.buffer = '';
        void this.router.navigate([hot.route]);
        return;
      }
      if (seq.startsWith(this.buffer)) return;
    }
    this.buffer = '';
  }

  toggle(): void {
    if (this.open()) {
      this.close();
      return;
    }
    this.query.set('');
    this.activeIndex.set(0);
    this.open.set(true);
    setTimeout(() => this.input?.nativeElement.focus(), 0);
  }

  close(): void {
    this.open.set(false);
  }

  onInput(event: Event): void {
    const value = (event.target as HTMLInputElement).value;
    this.query.set(value);
    this.activeIndex.set(0);
  }

  move(delta: number): void {
    const list = this.results();
    if (!list.length) return;
    const next = (this.activeIndex() + delta + list.length) % list.length;
    this.activeIndex.set(next);
  }

  runActive(): void {
    const cmd = this.results()[this.activeIndex()];
    if (cmd) this.run(cmd);
  }

  run(cmd: NavCommand): void {
    this.close();
    void this.router.navigate([cmd.route]);
  }
}
