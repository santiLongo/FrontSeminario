import { Routes } from '@angular/router';

export const CategoriasGastoRoutes: Routes = [
  {
    path: '',
    loadComponent: () => import('./router').then((m) => m.CategoriasGastoRouterComponent),
    data: { title: 'Categorías de gasto' },
    children: [
      {
        path: '',
        loadComponent: () => import('../view/categorias-gasto').then((m) => m.CategoriasGastoComponent),
        data: { title: '' },
      },
    ],
  },
];
