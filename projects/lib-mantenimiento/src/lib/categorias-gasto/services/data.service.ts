import { Injectable } from '@angular/core';
import { BaseGridService } from 'lib-components';
import { GridState, HttpRef, PagedResult } from 'lib-servicios';
import { BehaviorSubject, Observable } from 'rxjs';
import { CategoriaGastoFilterModel, CategoriaGastoGridModel } from '../models/categoria-gasto-model';
import { CategoriasGastoHttpService } from './http.service';

@Injectable()
export class CategoriasGastoDataService extends BaseGridService<CategoriaGastoGridModel> {
  override state: GridState = {
    page: 1,
    pageSize: 20,
  };

  public filterSub$ = new BehaviorSubject<CategoriaGastoFilterModel>({});

  constructor(private httpService: CategoriasGastoHttpService) {
    super();
  }

  getData(state: GridState, ref: HttpRef): Observable<PagedResult<CategoriaGastoGridModel>> {
    const command = this.filterSub$.value;
    return this.httpService.getAll(command, state, ref);
  }
}
