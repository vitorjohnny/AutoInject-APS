import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { provideHttpClient } from '@angular/common/http';
import { of } from 'rxjs';
import { Dashboard } from './dashboard';
import { OrdemProducaoApi, OrdemProducaoService } from '../../services/ordem-producao';
import { MaquinaApi, MaquinaService } from '../../services/maquina';
import { PlanejamentoApi, PlanejamentoService } from '../../services/planejamento';

const ordensMock: OrdemProducaoApi[] = [
  { id: 1, numero: 'ORD-001', clienteId: 1, clienteRazaoSocial: 'Cliente A', clienteCodigo: 'A', produtoId: 1, produtoCodigo: 'P1', produtoDescricao: 'Produto 1', quantidadePlanejada: 100, quantidadeProduzida: 50, dataEntrega: '2026-01-15', prioridade: 1, status: 'PLANEJADA', maquina: 'M1', ativo: true },
  { id: 2, numero: 'ORD-002', clienteId: 2, clienteRazaoSocial: 'Cliente B', clienteCodigo: 'B', produtoId: 2, produtoCodigo: 'P2', produtoDescricao: 'Produto 2', quantidadePlanejada: 200, quantidadeProduzida: 200, dataEntrega: '2026-02-20', prioridade: 2, status: 'CONCLUÍDA', maquina: 'M2', ativo: true },
  { id: 3, numero: 'ORD-003', clienteId: 3, clienteRazaoSocial: 'Cliente C', clienteCodigo: 'C', produtoId: 3, produtoCodigo: 'P3', produtoDescricao: 'Produto 3', quantidadePlanejada: 150, quantidadeProduzida: 0, dataEntrega: '2020-01-01', prioridade: 3, status: 'PLANEJADA', maquina: null, ativo: true },
];

const maquinasMock: MaquinaApi[] = [
  { id: 1, codigo: 'M1', nome: 'Injetora 1', setor: 'Injeção', tonelagem: 100, capacidade: 50, situacao: 'LIBERADO', maquinaFixa: true, ativo: true },
  { id: 2, codigo: 'M2', nome: 'Injetora 2', setor: 'Injeção', tonelagem: 200, capacidade: 80, situacao: 'LIBERADO', maquinaFixa: false, ativo: true },
];

const planejamentosMock: PlanejamentoApi[] = [
  { id: 1, codigo: 'PLAN-2026-01', descricao: 'Planejamento Janeiro', dataInicio: '2026-01-01', dataFim: '2026-01-31', ativo: true },
];

describe('Dashboard', () => {
  let component: Dashboard;
  let fixture: ComponentFixture<Dashboard>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Dashboard],
      providers: [
        provideNoopAnimations(),
        provideHttpClient(),
        {
          provide: OrdemProducaoService,
          useValue: {
            listar: () => of({ content: ordensMock, totalElements: 3, totalPages: 1, number: 0, size: 500 }),
          },
        },
        {
          provide: MaquinaService,
          useValue: {
            listar: () => of({ content: maquinasMock, totalElements: 2, totalPages: 1, number: 0, size: 500 }),
          },
        },
        {
          provide: PlanejamentoService,
          useValue: {
            listar: () => of({ content: planejamentosMock, totalElements: 1, totalPages: 1, number: 0, size: 500 }),
          },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(Dashboard);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should render metrics cards', () => {
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelectorAll('.metric-card').length).toBe(4);
  });

  it('should render orders table rows', () => {
    const el = fixture.nativeElement as HTMLElement;
    const rows = el.querySelectorAll('.dashboard__table tbody tr');
    expect(rows.length).toBe(3);
  });

  it('should render machine cards', () => {
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelectorAll('.machine-card').length).toBeGreaterThan(0);
  });

  it('should render alerts section', () => {
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('.alerts-list')).toBeTruthy();
  });

  it('should render chart container', () => {
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('.chart-container')).toBeTruthy();
  });

  it('should compute total planejado', () => {
    expect(component.totalPlanejado).toBe(450);
  });

  it('should compute total produzido', () => {
    expect(component.totalProduzido).toBe(250);
  });

  it('should compute progresso correctly', () => {
    const o0 = ordensMock[0];
    const o1 = ordensMock[1];
    const o2 = ordensMock[2];
    expect(component.progresso(o0)).toBe(50);
    expect(component.progresso(o1)).toBe(100);
    expect(component.progresso(o2)).toBe(0);
  });
});
