import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ApontamentoProducao } from './apontamento-producao';

describe('ApontamentoProducao', () => {
  let component: ApontamentoProducao;
  let fixture: ComponentFixture<ApontamentoProducao>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ApontamentoProducao],
    }).compileComponents();

    fixture = TestBed.createComponent(ApontamentoProducao);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should render the mock records', () => {
    const rows = (fixture.nativeElement as HTMLElement).querySelectorAll('tbody tr');
    expect(rows.length).toBe(3);
  });

  it('should filter records when typing in the search field', async () => {
    const input = (fixture.nativeElement as HTMLElement).querySelector<HTMLInputElement>(
      '.apontamento__busca-input',
    );
    input!.value = 'beatriz';
    input!.dispatchEvent(new Event('input'));
    await fixture.whenStable();

    const rows = (fixture.nativeElement as HTMLElement).querySelectorAll('tbody tr');
    expect(component.totalRegistros).toBe(1);
    expect(rows.length).toBe(1);
  });

  it('should sort records when a column is selected', () => {
    component.ordenarPor('operador');
    expect(component.direcao).toBe('asc');
    component.ordenarPor('operador');
    expect(component.direcao).toBe('desc');
  });
});
