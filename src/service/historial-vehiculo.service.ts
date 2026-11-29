import { Injectable } from '@angular/core';
import { ApiHttpService } from 'lib-servicios';
import {
  FichaVehiculo,
  HistorialVehiculo,
  HistorialVehiculoFiltro,
  IFichaVehiculoService,
  IHistorialVehiculoService,
} from 'lib-shared';
import { Observable } from 'rxjs';
import { AppConfigService } from './config.service';

@Injectable()
export class HistorialVehiculoService implements IHistorialVehiculoService, IFichaVehiculoService {
  private url = '';
  private urlCamion = '';

  constructor(config: AppConfigService, private http: ApiHttpService) {
    this.url = config.url + 'v1/gasto/';
    this.urlCamion = config.url + 'v1/camion/';
  }

  getHistorial(filtro: HistorialVehiculoFiltro): Observable<HistorialVehiculo> {
    const fullUrl = this.url + 'historial-vehiculo';
    return this.http.get(fullUrl, filtro);
  }

  getFicha(idVehiculo: number): Observable<FichaVehiculo> {
    const fullUrl = this.urlCamion + 'ficha';
    return this.http.get(fullUrl, { idCamion: idVehiculo });
  }
}
