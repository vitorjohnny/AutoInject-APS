import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, provideRouter, Router } from '@angular/router';
import { ConfirmationService, MessageService } from 'primeng/api';
import { UsuariosFormPage } from './usuarios-form.page';
import { UsuarioFakeService } from '../../core/fake/usuario.fake';

function ActivatedRouteStub(id: string | null) {
  return {
    snapshot: {
      paramMap: convertToParamMap(id ? { id } : {}),
    },
  };
}

async function settle(fixture: ComponentFixture<unknown>, ms = 400): Promise<void> {
  fixture.detectChanges();
  await fixture.whenStable();
  await new Promise<void>((resolve) => setTimeout(resolve, ms));
  await fixture.whenStable();
  fixture.detectChanges();
}

describe('UsuariosFormPage', () => {
  let fixture: ComponentFixture<UsuariosFormPage>;
  let component: UsuariosFormPage;

  async function setup(id: string | null = null): Promise<void> {
    TestBed.resetTestingModule();
    await TestBed.configureTestingModule({
      imports: [UsuariosFormPage],
      providers: [
        provideRouter([
          { path: 'usuarios', component: UsuariosFormPage },
          { path: 'usuarios/:id', component: UsuariosFormPage },
        ]),
        { provide: ActivatedRoute, useValue: ActivatedRouteStub(id) },
        MessageService,
        ConfirmationService,
      ],
    }).compileComponents();

    const router = TestBed.inject(Router);
    vi.spyOn(router, 'navigate').mockResolvedValue(true);

    fixture = TestBed.createComponent(UsuariosFormPage);
    component = fixture.componentInstance;
    await settle(fixture, 250);
  }

  it('should create in create mode without id', async () => {
    await setup(null);
    expect(component).toBeTruthy();
    expect(component.isEdit()).toBe(false);
    expect(component.form.controls.nome.value).toBe('');
  });

  it('should require nome and email', async () => {
    await setup(null);
    component.form.patchValue({ nome: '', email: 'invalido' });
    expect(component.form.controls.nome.invalid).toBe(true);
    expect(component.form.controls.email.invalid).toBe(true);
  });

  it('should accept valid values', async () => {
    await setup(null);
    component.form.patchValue({
      nome: 'Novo Usuário',
      email: 'novo@makko.com',
      perfil: 'Admin',
      status: 'ativo',
    });
    expect(component.form.valid).toBe(true);
  });

  it('should not save when form is invalid', async () => {
    await setup(null);
    component.form.patchValue({ nome: '', email: '' });
    const service = TestBed.inject(UsuarioFakeService);
    const before = (await service.getAll()).length;
    await component.save();
    const after = await service.getAll();
    expect(after.length).toBe(before);
  });

  it('should save new user when form is valid', async () => {
    await setup(null);
    component.form.patchValue({
      nome: 'Usuário Novo',
      email: 'novo@makko.com',
      perfil: 'Integrante',
      status: 'ativo',
    });
    const service = TestBed.inject(UsuarioFakeService);
    const before = (await service.getAll()).length;
    await component.save();
    const after = await service.getAll();
    expect(after.length).toBe(before + 1);
    await service.remove(after[after.length - 1].id);
  });

  it('should load existing user in edit mode', async () => {
    await setup('1');
    expect(component.isEdit()).toBe(true);
    expect(component.form.controls.nome.value).toBe('Ana Souza');
    expect(component.form.controls.email.value).toBe('ana@makko.com');
  });

  it('should update existing user', async () => {
    await setup('2');
    component.form.patchValue({ nome: 'Bruno Atualizado' });
    await component.save();
    const service = TestBed.inject(UsuarioFakeService);
    const user = await service.getById(2);
    expect(user?.nome).toBe('Bruno Atualizado');
    component.form.patchValue({ nome: 'Bruno Lima' });
    await component.save();
  });
});
