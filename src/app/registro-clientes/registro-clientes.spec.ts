import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RegistroClientes } from './registro-clientes';

describe('RegistroClientes', () => {
  let fixture: ComponentFixture<RegistroClientes>;
  let component: RegistroClientes;
  let host: HTMLElement;

  const validValue = {
    "codigo": "Teste",
    "razaoSocial": "Teste",
    "nomeFantasia": "Teste",
    "cnpj": "12345678000190",
    "cidade": "Teste",
    "estado": "AC"
  };

  const submit = () => {
    host.querySelector('form')!.dispatchEvent(new Event('submit'));
    fixture.detectChanges();
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [RegistroClientes] }).compileComponents();
    fixture = TestBed.createComponent(RegistroClientes);
    component = fixture.componentInstance;
    host = fixture.nativeElement as HTMLElement;
    fixture.detectChanges();
  });

  it('deve criar o componente', () => {
    expect(component).toBeTruthy();
  });

  it('deve exibir o banner de protótipo sem persistência', () => {
    expect(host.querySelector('.notice')?.textContent).toContain('Protótipo sem persistência');
  });

  it('deve iniciar inválido por causa dos campos obrigatórios', () => {
    expect(component.form.invalid).toBe(true);
  });

  it('deve exibir 6 erro(s) e não confirmar ao enviar vazio', () => {
    submit();
    expect(host.querySelectorAll('.error').length).toBe(6);
    expect(host.querySelector('.success')).toBeNull();
  });

  it('deve confirmar a inclusão com o formulário válido', () => {
    component.form.patchValue(validValue);
    submit();
    expect(component.form.valid).toBe(true);
    expect(host.querySelector('.success')).not.toBeNull();
  });

  it('deve restaurar o formulário ao cancelar', () => {
    component.form.patchValue(validValue);
    host.querySelector<HTMLButtonElement>('button[type="button"]')!.click();
    fixture.detectChanges();
    expect(component.form.invalid).toBe(true);
    expect(component.submitted()).toBe(false);
  });
});