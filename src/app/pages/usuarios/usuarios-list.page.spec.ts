import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { ConfirmationService, MessageService } from 'primeng/api';
import { UsuariosListPage } from './usuarios-list.page';
import { UsuarioFakeService } from '../../core/fake/usuario.fake';

async function settle(fixture: ComponentFixture<unknown>, ms = 400): Promise<void> {
  fixture.detectChanges();
  await fixture.whenStable();
  await new Promise<void>((resolve) => setTimeout(resolve, ms));
  await fixture.whenStable();
  fixture.detectChanges();
}

describe('UsuariosListPage', () => {
  let fixture: ComponentFixture<UsuariosListPage>;
  let component: UsuariosListPage;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [UsuariosListPage],
      providers: [provideRouter([]), MessageService, ConfirmationService],
    }).compileComponents();

    fixture = TestBed.createComponent(UsuariosListPage);
    component = fixture.componentInstance;
    await settle(fixture);
  });

  it('should create and load users', () => {
    expect(component).toBeTruthy();
    expect(component.state()).toBe('ready');
    expect(component.usuarios().length).toBeGreaterThan(0);
  });

  it('should filter by search term', () => {
    component.search.set('ana');
    expect(component.filtered().length).toBe(1);
    expect(component.filtered()[0].nome).toContain('Ana');
  });

  it('should filter by status', () => {
    component.statusFilter.set('inativo');
    expect(component.filtered().length).toBeGreaterThan(0);
    expect(component.filtered().every((u) => u.status === 'inativo')).toBe(true);
  });

  it('should combine search and status filters', () => {
    component.search.set('bruno');
    component.statusFilter.set('inativo');
    expect(component.filtered().length).toBe(0);
  });

  it('should clear filters', () => {
    component.search.set('ana');
    component.statusFilter.set('inativo');
    component.clearFilters();
    expect(component.search()).toBe('');
    expect(component.statusFilter()).toBeNull();
    expect(component.filtered().length).toBe(component.usuarios().length);
  });

  it('should show distinct empty label when filters active', () => {
    expect(component.emptyLabel()).toBe('Nenhum registro cadastrado');
    component.search.set('zzz');
    expect(component.emptyLabel()).toBe('Nenhum resultado para os filtros');
  });

  it('should create a new user via service', async () => {
    const service = TestBed.inject(UsuarioFakeService);
    const before = (await service.getAll()).length;
    await service.create({ nome: 'Teste', email: 'teste@makko.com', perfil: 'Integrante', status: 'ativo' });
    const after = await service.getAll();
    expect(after.length).toBe(before + 1);
    await service.remove(after[after.length - 1].id);
  });
});
