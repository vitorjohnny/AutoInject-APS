import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { ConfirmationService, MessageService } from 'primeng/api';
import { OrdensListPage } from './ordens-list.page';

async function settle(fixture: ComponentFixture<unknown>, ms = 700): Promise<void> {
  fixture.detectChanges();
  await fixture.whenStable();
  await new Promise<void>((resolve) => setTimeout(resolve, ms));
  await fixture.whenStable();
  fixture.detectChanges();
}

describe('OrdensListPage', () => {
  let fixture: ComponentFixture<OrdensListPage>;
  let component: OrdensListPage;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [OrdensListPage],
      providers: [provideRouter([]), MessageService, ConfirmationService],
    }).compileComponents();

    fixture = TestBed.createComponent(OrdensListPage);
    component = fixture.componentInstance;
    await settle(fixture);
  });

  it('should create and load ordens', () => {
    expect(component).toBeTruthy();
    expect(component.state()).toBe('ready');
    expect(component.ordens().length).toBeGreaterThan(0);
  });

  it('should filter by status pendente', () => {
    component.statusFilter.set('pendente');
    expect(component.filtered().length).toBeGreaterThan(0);
    expect(component.filtered().every((o) => o.status === 'pendente')).toBe(true);
  });

  it('should filter by numero search', () => {
    const first = component.ordens()[0];
    const term = first.numero.toLowerCase();
    component.search.set(term);
    expect(component.filtered().length).toBeGreaterThan(0);
    expect(component.filtered().every((o) => o.numero.toLowerCase().includes(term))).toBe(true);
  });

  it('should clear filters', () => {
    component.search.set('x');
    component.statusFilter.set('cancelada');
    component.clearFilters();
    expect(component.filtered().length).toBe(component.ordens().length);
  });
});
