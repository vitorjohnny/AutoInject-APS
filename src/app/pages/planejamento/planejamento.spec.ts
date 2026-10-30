import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Planejamento } from './planejamento';

describe('Planejamento', () => {
  let component: Planejamento;
  let fixture: ComponentFixture<Planejamento>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Planejamento],
    }).compileComponents();

    fixture = TestBed.createComponent(Planejamento);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should render one row per machine', () => {
    const linhas = (fixture.nativeElement as HTMLElement).querySelectorAll('.quadro__maquina');
    expect(linhas.length).toBe(4);
  });

  it('should render every planned order on the board', () => {
    const tarefas = (fixture.nativeElement as HTMLElement).querySelectorAll('.tarefa');
    expect(tarefas.length).toBe(10);
    expect(component.totalTarefas).toBe(10);
  });

  it('should filter the board when a status is selected', async () => {
    const select = (fixture.nativeElement as HTMLElement).querySelector<HTMLSelectElement>(
      '.planejamento__select',
    );
    select!.value = 'concluido';
    select!.dispatchEvent(new Event('change'));
    await fixture.whenStable();

    const tarefas = (fixture.nativeElement as HTMLElement).querySelectorAll('.tarefa');
    expect(tarefas.length).toBe(2);
  });
});
