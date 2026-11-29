import { Routes } from '@angular/router';
import { ProveedoresComponent } from '../../proveedores/view/proveedores';

const formularioMantenimiento = () =>
  import('../formulario/formulario-mantenimiento').then((m) => m.FormularioMantenimientoComponent);
const formularioOtroGasto = () =>
  import('../formulario/formulario-otro-gasto').then((m) => m.FormularioOtroGastoComponent);
const proveedores = () => import('../../proveedores/view/proveedores').then((m) => m.ProveedoresComponent);
const categorias = () => import('../../categorias-gasto/view/categorias-gasto').then((m) => m.CategoriasGastoComponent);

export const GastosRoutes: Routes = [
  {
    path: '',
    loadComponent: () => import('./router').then((m) => m.GastosRouterComponent),
    data: { title: 'Gestión de Gastos' },
    children: [
      {
        path: '',
        loadComponent: () => import('../view/gastos').then((m) => m.GastosComponent),
        data: { title: '' },
      },
      { path: 'mantenimiento', loadComponent: formularioMantenimiento, data: { title: 'Nuevo mantenimiento' } },
      { path: 'mantenimiento/:idGasto', loadComponent: formularioMantenimiento, data: { title: 'Modificar mantenimiento' } },
      { path: 'otro', loadComponent: formularioOtroGasto, data: { title: 'Nuevo gasto' } },
      { path: 'otro/:idGasto', loadComponent: formularioOtroGasto, data: { title: 'Modificar gasto' } },
      { path: 'proveedores', loadComponent: proveedores, data: { title: 'Proveedores' } },
      { path: 'categorias', loadComponent: categorias, data: { title: 'Categorías de Gasto' } },
    ],
  },
];
