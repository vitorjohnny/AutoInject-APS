import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Clientes } from './clientes';

describe('Clientes', () => {
  let component: Clientes;
  let fixture: ComponentFixture<Clientes>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Clientes],
    }).compileComponents();

    fixture = TestBed.createComponent(Clientes);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should render the mock records', () => {
    const rows = (fixture.nativeElement as HTMLElement).querySelectorAll('tbody tr');
    expect(rows.length).toBe(4);
  });

  it('should filter records when typing in the search field', async () => {
    const input = (fixture.nativeElement as HTMLElement).querySelector<HTMLInputElement>(
      '.clientes__busca-input',
    );
    input!.value = 'valeo';
    input!.dispatchEvent(new Event('input'));
    await fixture.whenStable();

    const rows = (fixture.nativeElement as HTMLElement).querySelectorAll('tbody tr');
    expect(component.totalRegistros).toBe(1);
    expect(rows.length).toBe(1);
  });

  it('should sort records when a column is selected', () => {
    component.ordenarPor('nome');
    expect(component.direcao).toBe('asc');
    component.ordenarPor('nome');
    expect(component.direcao).toBe('desc');
  });
});
