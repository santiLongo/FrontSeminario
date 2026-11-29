import { Injectable } from '@angular/core';
import { BaseGridService } from 'lib-components';
import { GridState, HttpRef, PagedResult } from 'lib-servicios';
import { BehaviorSubject, Observable } from 'rxjs';
import { GastosFilterModel } from '../models/gastos-filter-model';
import { GastosGridModel } from '../models/gastos-grid-model';
import { GastosHttpService } from './http.service';

@Injectable()
export class GastosDataService extends BaseGridService<GastosGridModel> {
  override state: GridState = {
    sort: {
      field: 'fecha',
      direction: 'desc',
    },
    page: 1,
    pageSize: 10,
  };

  public filterSub$ = new BehaviorSubject<GastosFilterModel>({});

  constructor(private httpService: GastosHttpService) {
    super();
  }

  getData(state: GridState, ref: HttpRef): Observable<PagedResult<GastosGridModel>> {
    const command = this.filterSub$.value;
    return this.httpService.getAll(command, state, ref);
  }
}
