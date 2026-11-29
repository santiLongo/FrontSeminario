import { Component } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import {
  ButtonComponent,
  CoreViewComponent,
  ComboComponent,
  DateFormFieldComponent,
  FormFieldComponent,
  OverlaySpinnerComponent,
  TextareaFormFieldComponent,
} from 'lib-components';
import { TipoGasto, UpsertGastoModel } from '../models/gasto-model';
import { GastoDetalleComponent } from '../dialogs/detalle/gasto-detalle';
import { FormularioGastoBase } from './formulario-gasto-base';

@Component({
  selector: 'app-formulario-otro-gasto',
  templateUrl: './formulario-otro-gasto.html',
  imports: [
    CoreViewComponent,
    ReactiveFormsModule,
    ButtonComponent,
    ComboComponent,
    DateFormFieldComponent,
    FormFieldComponent,
    OverlaySpinnerComponent,
    TextareaFormFieldComponent,
    GastoDetalleComponent,
  ],
})
export class FormularioOtroGastoComponent extends FormularioGastoBase {
  protected readonly tipo = TipoGasto.Otros;
  readonly tituloAlta = 'Nuevo gasto';

  protected crearControlesPropios(): Record<string, unknown> {
    return {};
  }

  protected armarDatosPropios(): Partial<UpsertGastoModel> {
    return {};
  }
}
