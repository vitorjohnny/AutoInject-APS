import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { ConfirmationService, MessageService } from 'primeng/api';
import { MaquinasListPage } from './maquinas-list.page';

async function settle(fixture: ComponentFixture<unknown>, ms = 400): Promise<void> {
  fixture.detectChanges();
  await fixture.whenStable();
  await new Promise<void>((resolve) => setTimeout(resolve, ms));
  await fixture.whenStable();
  fixture.detectChanges();
}

describe('MaquinasListPage', () => {
  let fixture: ComponentFixture<MaquinasListPage>;
  let component: MaquinasListPage;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MaquinasListPage],
      providers: [provideRouter([]), MessageService, ConfirmationService],
    }).compileComponents();

    fixture = TestBed.createComponent(MaquinasListPage);
    component = fixture.componentInstance;
    await settle(fixture);
  });

  it('should create and load machines', () => {
    expect(component).toBeTruthy();
    expect(component.state()).toBe('ready');
    expect(component.maquinas().length).toBeGreaterThan(0);
  });

  it('should filter by identificacao', () => {
    component.search.set('inj');
    expect(component.filtered().length).toBeGreaterThan(0);
    expect(
      component.filtered().every((m) =>
        [m.identificacao, m.fabricante, m.modelo].some((f) => f.toLowerCase().includes('inj')),
      ),
    ).toBe(true);
  });

  it('should filter by status disponivel', () => {
    component.statusFilter.set('disponivel');
    expect(component.filtered().length).toBeGreaterThan(0);
    expect(component.filtered().every((m) => m.status === 'disponivel')).toBe(true);
  });

  it('should clear filters', () => {
    component.search.set('x');
    component.statusFilter.set('parada');
    component.clearFilters();
    expect(component.search()).toBe('');
    expect(component.statusFilter()).toBeNull();
    expect(component.filtered().length).toBe(component.maquinas().length);
  });
});
