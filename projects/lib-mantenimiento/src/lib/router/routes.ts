import { Routes } from '@angular/router';
import { MantenimientoDashboardComponent } from '../dashboard/dashboard';

export const MantenimientoRoutes: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./router').then((m) => m.MantenimientoRouterComponent),
    data: {
      title: 'Gastos',
    },
    children: [
      {
        path: '',
        component: MantenimientoDashboardComponent,
        data: { title: '' },
      },
      {
        path: 'gestion-gastos',
        loadChildren: () =>
          import('../gastos/router/routes').then((m) => m.GastosRoutes),
      },
      {
        path: 'categorias-gasto',
        loadChildren: () =>
          import('../categorias-gasto/router/routes').then(
            (m) => m.CategoriasGastoRoutes,
          ),
      },
      {
        path: 'proveedores',
        loadChildren: () =>
          import('../proveedores/router/routes').then(
            (m) => m.ProveedoresRoutes,
          ),
      },
    ],
  },
];
