import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Configuracoes } from './configuracoes';

describe('Configuracoes', () => {
  let component: Configuracoes;
  let fixture: ComponentFixture<Configuracoes>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Configuracoes],
    }).compileComponents();

    fixture = TestBed.createComponent(Configuracoes);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should render the settings cards and switches', () => {
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelectorAll('.configuracoes__card').length).toBe(2);
    expect(el.querySelectorAll('.configuracoes__input').length).toBe(2);
    expect(el.querySelectorAll('[role="switch"]').length).toBe(3);
  });

  it('should bind the company fields', () => {
    const inputs = (fixture.nativeElement as HTMLElement).querySelectorAll<HTMLInputElement>(
      '.configuracoes__input',
    );
    expect(inputs[0].value).toBe('Minha Operação Ltda.');
    expect(inputs[1].value).toBe('00.000.000/0001-00');
  });

  it('should toggle a notification switch', async () => {
    const el = fixture.nativeElement as HTMLElement;
    const toggle = el.querySelector<HTMLButtonElement>('[role="switch"]');
    expect(toggle?.getAttribute('aria-checked')).toBe('true');

    toggle!.click();
    await fixture.whenStable();

    expect(component.notificacoes().email).toBe(false);
    expect(el.querySelector('[role="switch"]')?.getAttribute('aria-checked')).toBe('false');
  });
});
