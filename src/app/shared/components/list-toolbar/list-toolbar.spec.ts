import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ListToolbarComponent } from './list-toolbar';

describe('ListToolbarComponent', () => {
  let fixture: ComponentFixture<ListToolbarComponent>;
  let component: ListToolbarComponent;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [ListToolbarComponent] }).compileComponents();
    fixture = TestBed.createComponent(ListToolbarComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should render search input with placeholder', () => {
    component.placeholder = 'Buscar usuários...';
    fixture.detectChanges();
    const input = (fixture.nativeElement as HTMLElement).querySelector('input[type="search"]');
    expect(input).toBeTruthy();
    expect(input?.getAttribute('placeholder')).toBe('Buscar usuários...');
  });

  it('should not render status select when there are no options', () => {
    component.statusOptions = [];
    fixture.detectChanges();
    expect((fixture.nativeElement as HTMLElement).querySelector('p-select')).toBeNull();
  });

  it('should render status select when options are provided', () => {
    component.statusOptions = [
      { label: 'Ativo', value: 'ativo' },
      { label: 'Inativo', value: 'inativo' },
    ];
    fixture.detectChanges();
    expect((fixture.nativeElement as HTMLElement).querySelector('p-select')).toBeTruthy();
  });

  it('should hide clear control when search and status are empty', async () => {
    component.search = '';
    component.status = null;
    await fixture.whenStable();
    fixture.detectChanges();
    expect((fixture.nativeElement as HTMLElement).textContent).not.toContain('Limpar');
  });

  it('should emit clear when clear control is clicked', async () => {
    const fresh = TestBed.createComponent(ListToolbarComponent);
    const cmp = fresh.componentInstance;
    cmp.search = 'abc';
    fresh.detectChanges();
    await fresh.whenStable();
    fresh.detectChanges();

    const host = fresh.nativeElement as HTMLElement;
    expect(host.textContent).toContain('Limpar');

    let cleared = false;
    cmp.clear.subscribe(() => {
      cleared = true;
    });

    const clearBtn = host.querySelector('.p-button-label');
    (clearBtn?.closest('button') as HTMLButtonElement).click();
    expect(cleared).toBe(true);
  });
});
