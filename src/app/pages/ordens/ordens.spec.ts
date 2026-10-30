import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Ordens } from './ordens';

describe('Ordens', () => {
  let component: Ordens;
  let fixture: ComponentFixture<Ordens>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Ordens],
    }).compileComponents();

    fixture = TestBed.createComponent(Ordens);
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
      '.ordens__busca-input',
    );
    input!.value = 'conector';
    input!.dispatchEvent(new Event('input'));
    await fixture.whenStable();

    const rows = (fixture.nativeElement as HTMLElement).querySelectorAll('tbody tr');
    expect(component.totalRegistros).toBe(1);
    expect(rows.length).toBe(1);
  });

  it('should sort records when a column is selected', () => {
    component.ordenarPor('id');
    expect(component.direcao).toBe('asc');
    component.ordenarPor('id');
    expect(component.direcao).toBe('desc');
  });
});
