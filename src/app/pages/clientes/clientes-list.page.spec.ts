import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { ConfirmationService, MessageService } from 'primeng/api';
import { ClientesListPage } from './clientes-list.page';

async function settle(fixture: ComponentFixture<unknown>, ms = 400): Promise<void> {
  fixture.detectChanges();
  await fixture.whenStable();
  await new Promise<void>((resolve) => setTimeout(resolve, ms));
  await fixture.whenStable();
  fixture.detectChanges();
}

describe('ClientesListPage', () => {
  let fixture: ComponentFixture<ClientesListPage>;
  let component: ClientesListPage;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ClientesListPage],
      providers: [provideRouter([]), MessageService, ConfirmationService],
    }).compileComponents();

    fixture = TestBed.createComponent(ClientesListPage);
    component = fixture.componentInstance;
    await settle(fixture);
  });

  it('should create and load clients', () => {
    expect(component).toBeTruthy();
    expect(component.state()).toBe('ready');
    expect(component.clientes().length).toBeGreaterThan(0);
  });

  it('should filter by nome', () => {
    const term = component.clientes()[0].nome.split(' ')[0].toLowerCase();
    component.search.set(term);
    expect(component.filtered().length).toBeGreaterThan(0);
  });

  it('should filter by status', () => {
    component.statusFilter.set('inativo');
    expect(component.filtered().every((c) => c.status === 'inativo')).toBe(true);
  });

  it('should clear filters', () => {
    component.search.set('x');
    component.statusFilter.set('inativo');
    component.clearFilters();
    expect(component.filtered().length).toBe(component.clientes().length);
  });
});
