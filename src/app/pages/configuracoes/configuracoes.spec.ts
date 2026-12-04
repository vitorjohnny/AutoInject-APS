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
    expect(el.querySelectorAll('.configuracoes__card').length).toBe(3);
    expect(el.querySelectorAll('.configuracoes__input').length).toBe(3);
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

  it('should render the import files section', () => {
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('.configuracoes__card--importacao')).toBeTruthy();
    expect(el.textContent).toContain('Importação de arquivos');
    expect(el.textContent).toContain('Importe documentos e planilhas');
  });

  it('should render the drop zone and hidden file input', () => {
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('.importacao__drop-zone')).toBeTruthy();
    const input = el.querySelector('input[type="file"]') as HTMLInputElement;
    expect(input).toBeTruthy();
    expect(input.multiple).toBe(true);
    expect(input.accept).toContain('.xlsx');
    expect(input.accept).toContain('.csv');
  });

  it('should render the database cleanup section', () => {
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('.configuracoes__card--limpeza')).toBeTruthy();
    expect(el.textContent).toContain('Limpeza do banco de dados');
    expect(el.textContent).toContain('Exclua todas as informações');
  });

  it('should disable the clear button until DELETE is typed', () => {
    const el = fixture.nativeElement as HTMLElement;
    const btn = el.querySelector('.configuracoes__botao-limpar-tudo') as HTMLButtonElement;
    expect(btn.disabled).toBe(true);

    const input = el.querySelector('.configuracoes__campo input') as HTMLInputElement;
    input.value = 'DELETE';
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    expect(btn.disabled).toBe(false);
  });
});
