import { Injectable } from '@angular/core';
import { ApiHttpService, GridState, HttpRef, PagedResult } from 'lib-servicios';
import { Observable } from 'rxjs';
import { MantenimientoLibService } from '../../config/mantenimiento.service';
import {
  CategoriaGastoFilterModel,
  CategoriaGastoGridModel,
  DeleteCategoriaGastoResponse,
  UpsertCategoriaGastoModel,
} from '../models/categoria-gasto-model';

@Injectable({
  providedIn: 'root',
})
export class CategoriasGastoHttpService {
  private url = '';

  constructor(
    config: MantenimientoLibService,
    private http: ApiHttpService,
  ) {
    this.url = config.apiUrl + 'v1/categoria-gasto/';
  }

  getAll(command: CategoriaGastoFilterModel, state: GridState, ref: HttpRef): Observable<PagedResult<CategoriaGastoGridModel>> {
    const fullUrl = this.url + 'getAll';
    return this.http.getState(fullUrl, command, state, ref);
  }

  upsert(command: UpsertCategoriaGastoModel): Observable<void> {
    const fullUrl = this.url + 'upsert';
    return this.http.postWithBlock(fullUrl, command);
  }

  delete(idCategoriaGasto: number): Observable<DeleteCategoriaGastoResponse> {
    const fullUrl = this.url + 'delete';
    return this.http.postWithBlock(fullUrl, { idCategoriaGasto });
  }
}
