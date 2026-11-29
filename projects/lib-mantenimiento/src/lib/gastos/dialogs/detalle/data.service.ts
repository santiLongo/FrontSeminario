import { Injectable } from '@angular/core';
import { AlertService, EditableGridService } from 'lib-components';
import { GastoDetalleModel } from '../../models/gasto-model';

@Injectable()
export class UpsertGastoDetalleDataService extends EditableGridService<GastoDetalleModel> {
  constructor(alertService: AlertService) {
    super(alertService);
  }

  get data(): GastoDetalleModel[] {
    return this.unwrap(this.items);
  }
}
