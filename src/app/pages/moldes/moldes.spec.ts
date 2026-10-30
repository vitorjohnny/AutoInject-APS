import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Moldes } from './moldes';

describe('Moldes', () => {
  let component: Moldes;
  let fixture: ComponentFixture<Moldes>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Moldes],
    }).compileComponents();

    fixture = TestBed.createComponent(Moldes);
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
      '.moldes__busca-input',
    );
    input!.value = 'conector';
    input!.dispatchEvent(new Event('input'));
    await fixture.whenStable();

    const rows = (fixture.nativeElement as HTMLElement).querySelectorAll('tbody tr');
    expect(component.totalRegistros).toBe(1);
    expect(rows.length).toBe(1);
  });

  it('should sort records when a column is selected', () => {
    component.ordenarPor('descricao');
    expect(component.direcao).toBe('asc');
    component.ordenarPor('descricao');
    expect(component.direcao).toBe('desc');
  });
});
