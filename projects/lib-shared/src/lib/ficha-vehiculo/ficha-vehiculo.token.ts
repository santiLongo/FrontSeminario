import { InjectionToken } from '@angular/core';
import { Observable } from 'rxjs';

export interface ViajeFichaVehiculo {
  idViaje: number;
  nroViaje?: string;
  fechaPartida: string;
  fechaDescarga?: string;
  origen?: string;
  destino?: string;
  chofer?: string;
  cliente?: string;
  kilometros?: number;
  montoTotal: number;
  idEstado?: number;
  estado?: string;
  comoSemirremolque: boolean;
}

export interface FichaVehiculo {
  idCamion: number;
  patente: string;
  marca?: string;
  modelo?: string;
  tipoCamion?: string;
  nroChasis?: string;
  nroMotor?: string;
  fechaAlta?: string;
  fechaBaja?: string;
  dadoDeBaja: boolean;
  enViaje: boolean;
  cantidadViajes: number;
  kmRecorridos: number;
  montoViajes: number;
  ultimoViaje?: string;
  viajes: ViajeFichaVehiculo[];
}

export interface IFichaVehiculoService {
  getFicha(idVehiculo: number): Observable<FichaVehiculo>;
}

export const FICHA_VEHICULO = new InjectionToken<IFichaVehiculoService>('FICHA_VEHICULO');

export type PestaniaFichaVehiculo = 'general' | 'mantenimientos' | 'viajes';

