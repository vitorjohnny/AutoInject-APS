import { Component } from '@angular/core';
import {
  LucideCircleAlert,
  LucideCirclePause,
  LucideClipboardCheck,
  LucideCog,
  LucideDynamicIcon,
  LucideIcon,
  LucideTriangleAlert,
} from '@lucide/angular';
import { BarChartModule } from '@swimlane/ngx-charts';

interface Indicador {
  valor: string;
  titulo: string;
  descricao: string;
  icone: LucideIcon;
}

interface StatusMaquina {
  chave: 'EM_PRODUCAO' | 'LIBERADO' | 'PLANEJADO';
  label: string;
}

interface Maquina {
  codigo: string;
  descricao: string;
  status: StatusMaquina;
  progresso: number;
}

interface Alerta {
  icone: LucideIcon;
  titulo: string;
  descricao: string;
}

@Component({
  selector: 'app-dashboard',
  imports: [LucideDynamicIcon, BarChartModule],
  styleUrl: './dashboard.css',
  templateUrl: './dashboard.html',
})
export class Dashboard {
  indicadores: Indicador[] = [
    {
      valor: '18 de 32',
      titulo: 'Máquinas em produção',
      descricao: 'status operacional',
      icone: LucideCog,
    },
    {
      valor: '4',
      titulo: 'Ordens em risco',
      descricao: 'requerem análise',
      icone: LucideTriangleAlert,
    },
    {
      valor: '78%',
      titulo: 'Planejado x produzido',
      descricao: 'período atual',
      icone: LucideClipboardCheck,
    },
    {
      valor: '6 hoje',
      titulo: 'Paradas registradas',
      descricao: '35 min acumulados',
      icone: LucideCirclePause,
    },
  ];

  maquinas: Maquina[] = [
    {
      codigo: 'INJ-01',
      descricao: 'Suporte de painel',
      status: { chave: 'EM_PRODUCAO', label: 'EM_PRODUCAO' },
      progresso: 82,
    },
    {
      codigo: 'INJ-02',
      descricao: 'Calha lateral',
      status: { chave: 'LIBERADO', label: 'LIBERADO' },
      progresso: 68,
    },
    {
      codigo: 'INJ-03',
      descricao: 'Conector frontal',
      status: { chave: 'PLANEJADO', label: 'PLANEJADO' },
      progresso: 51,
    },
  ];

  alertas: Alerta[] = [
    {
      icone: LucideCircleAlert,
      titulo: 'OP-1044 com risco de atraso',
      descricao: 'Fim previsto próximo do prazo de entrega.',
    },
    {
      icone: LucideCirclePause,
      titulo: 'Parada na INJ-01',
      descricao: 'Aguardando observação no apontamento.',
    },
  ];

  readonly producaoMensal = [
    { name: 'Jan', value: 4180 },
    { name: 'Fev', value: 3960 },
    { name: 'Mar', value: 4520 },
    { name: 'Abr', value: 4310 },
    { name: 'Mai', value: 4760 },
    { name: 'Jun', value: 4440 },
    { name: 'Jul', value: 4980 },
    { name: 'Ago', value: 4670 },
    { name: 'Set', value: 5240 },
    { name: 'Out', value: 4890 },
    { name: 'Nov', value: 5120 },
    { name: 'Dez', value: 5380 },
  ];

  selecionarMes(mes: { name: string; value: number }): void {
    // preparar drill-down de produção por mês
  }

  consultarOrdens(): void {
    // integrar com service de ordens
  }

  registrarApontamento(): void {
    // integrar com service de apontamentos
  }

  verFila(): void {
    // navegar/abrir fila completa
  }
}
