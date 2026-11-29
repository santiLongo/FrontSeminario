import { Injectable } from '@angular/core';
import { ApiHttpService, GridState, HttpRef, PagedResult } from 'lib-servicios';
import { Observable } from 'rxjs';
import { MantenimientoLibService } from '../../config/mantenimiento.service';
import { GastosFilterModel } from '../models/gastos-filter-model';
import { GastosGridModel } from '../models/gastos-grid-model';
import {
  CategoriaGastoItem,
  GastoModel,
  TotalGastosModel,
  UltimoKmModel,
  UpsertGastoModel,
  UpsertGastoResponse,
} from '../models/gasto-model';

@Injectable({
  providedIn: 'root',
})
export class GastosHttpService {
  private url = '';
  private urlCategorias = '';

  constructor(
    config: MantenimientoLibService,
    private http: ApiHttpService,
  ) {
    this.url = config.apiUrl + 'v1/gasto/';
    this.urlCategorias = config.apiUrl + 'v1/categoria-gasto/';
  }

  getAll(command: GastosFilterModel, state: GridState, ref: HttpRef): Observable<PagedResult<GastosGridModel>> {
    const fullUrl = this.url + 'getAll';
    return this.http.getState(fullUrl, command, state, ref);
  }

  total(command: GastosFilterModel): Observable<TotalGastosModel> {
    const fullUrl = this.url + 'total';
    return this.http.get(fullUrl, command);
  }

  get(idGasto: number, ref?: HttpRef): Observable<GastoModel> {
    const fullUrl = this.url + 'get';
    return this.http.get(fullUrl, { idGasto }, ref);
  }

  upsert(command: UpsertGastoModel, ref?: HttpRef): Observable<UpsertGastoResponse> {
    const fullUrl = this.url + 'upsert';
    return this.http.post(fullUrl, command, ref);
  }

  delete(idGasto: number): Observable<void> {
    const fullUrl = this.url + 'delete';
    return this.http.postWithBlock(fullUrl, { idGasto });
  }

  ultimoKm(idVehiculo: number, idGasto?: number): Observable<UltimoKmModel> {
    const fullUrl = this.url + 'ultimo-km';
    return this.http.get(fullUrl, { idVehiculo, idGasto });
  }

  categorias(): Observable<CategoriaGastoItem[]> {
    const fullUrl = this.urlCategorias + 'list';
    return this.http.get(fullUrl, {});
  }
}
