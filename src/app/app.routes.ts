import { Routes } from '@angular/router';
import { Clientes } from './pages/clientes/clientes';
import { Dashboard } from './pages/dashboard/dashboard';
import { Maquinas } from './pages/maquinas/maquinas';
import { Moldes } from './pages/moldes/moldes';
import { Ordens } from './pages/ordens/ordens';
import { Parametros } from './pages/parametros/parametros';
import { Produtos } from './pages/produtos/produtos';
import { Usuarios } from './pages/usuarios/usuarios';

export const routes: Routes = [
  { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
  { path: 'dashboard', component: Dashboard },
  { path: 'clientes', component: Clientes },
  { path: 'maquinas', component: Maquinas },
  { path: 'moldes', component: Moldes },
  { path: 'ordens', component: Ordens },
  { path: 'parametros', component: Parametros },
  { path: 'produtos', component: Produtos },
  { path: 'usuarios', component: Usuarios },
  { path: '**', redirectTo: 'dashboard' },
];
