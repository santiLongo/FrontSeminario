import { InjectionToken } from '@angular/core';
import { Observable } from 'rxjs';

export interface HistorialMantenimiento {
  idGasto: number;
  fecha: string;
  idCategoriaGasto: number;
  categoria: string;
  titulo: string;
  proveedor?: string;
  kilometros?: number;
  importe: number;
}

export interface HistorialVehiculo {
  idVehiculo: number;
  patente: string;
  descripcion: string;
  ultimoKm?: number;
  ultimoMantenimiento?: HistorialMantenimiento;
  anioCosto: number;
  costoAnioTotal: number;
  costoAnioMantenimiento: number;
  costoAnioOtros: number;
  lineaDeTiempo: HistorialMantenimiento[];
}

export interface HistorialVehiculoFiltro {
  idVehiculo: number;
  idCategoriaGasto?: number | null;
  anio?: number | null;
}

export interface IHistorialVehiculoService {
  getHistorial(filtro: HistorialVehiculoFiltro): Observable<HistorialVehiculo>;
}

export const HISTORIAL_VEHICULO = new InjectionToken<IHistorialVehiculoService>('HISTORIAL_VEHICULO');
