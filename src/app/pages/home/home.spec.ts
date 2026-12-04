import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Home } from './home';

async function settle(fixture: ComponentFixture<unknown>, ms = 400): Promise<void> {
  fixture.detectChanges();
  await fixture.whenStable();
  await new Promise<void>((resolve) => setTimeout(resolve, ms));
  await fixture.whenStable();
  fixture.detectChanges();
}

describe('Home', () => {
  let fixture: ComponentFixture<Home>;
  let component: Home;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Home],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(Home);
    component = fixture.componentInstance;
    await settle(fixture);
  });

  it('should create and load KPIs', () => {
    expect(component).toBeTruthy();
    expect(component.kpis().length).toBe(7);
  });

  it('should have expected KPI labels', () => {
    const labels = component.kpis().map((k) => k.label);
    expect(labels).toContain('OPs pendentes');
    expect(labels).toContain('OPs em produção');
    expect(labels).toContain('Planejamentos atrasados');
    expect(labels).toContain('Máquinas em manutenção/parada');
    expect(labels).toContain('Apontamentos de hoje');
    expect(labels).toContain('Clientes ativos');
    expect(labels).toContain('Produtos ativos');
  });

  it('should render KPI cards and shortcuts in the DOM', () => {
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelectorAll('.kpi').length).toBe(7);
    expect(el.querySelectorAll('.shortcut').length).toBe(8);
    expect(el.textContent).toContain('OPs pendentes');
  });

  it('should expose shortcuts to main modules', () => {
    const routes = component.shortcuts.map((s) => s.routerLink);
    expect(routes).toContain('/clientes');
    expect(routes).toContain('/maquinas');
    expect(routes).toContain('/apontamentos');
  });
});
