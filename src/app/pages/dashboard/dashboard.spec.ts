import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { Dashboard } from './dashboard';

describe('Dashboard', () => {
  let component: Dashboard;
  let fixture: ComponentFixture<Dashboard>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Dashboard],
      providers: [provideNoopAnimations()],
    }).compileComponents();

    fixture = TestBed.createComponent(Dashboard);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should render indicators, machines and alerts', () => {
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelectorAll('.summary-card').length).toBe(4);
    expect(el.querySelectorAll('.maquina').length).toBe(3);
    expect(el.querySelectorAll('.alerta').length).toBe(2);
    expect(el.querySelectorAll('.summary-card svg').length).toBe(4);
    expect(el.querySelectorAll('.maquina .progresso__barra').length).toBe(3);
  });

  it('should render the monthly production bar chart', () => {
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('.grafico--producao ngx-charts-bar-vertical')).toBeTruthy();
    expect(el.querySelectorAll('.grafico--producao path.bar').length).toBe(12);
  });
});
