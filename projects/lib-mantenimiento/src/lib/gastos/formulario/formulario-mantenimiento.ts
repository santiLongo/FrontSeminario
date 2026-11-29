import { Component } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import {
  ButtonComponent,
  CoreViewComponent,
  ComboComponent,
  DateFormFieldComponent,
  FormFieldComponent,
  NumberFormFieldComponent,
  OverlaySpinnerComponent,
  TextareaFormFieldComponent,
} from 'lib-components';
import { filter, takeUntil } from 'rxjs';
import { GastoModel, TipoGasto, UpsertGastoModel } from '../models/gasto-model';
import { GastoDetalleComponent } from '../dialogs/detalle/gasto-detalle';
import { FormularioGastoBase } from './formulario-gasto-base';

@Component({
  selector: 'app-formulario-mantenimiento',
  templateUrl: './formulario-mantenimiento.html',
  imports: [
    CoreViewComponent,
    ReactiveFormsModule,
    DecimalPipe,
    ButtonComponent,
    ComboComponent,
    DateFormFieldComponent,
    FormFieldComponent,
    NumberFormFieldComponent,
    OverlaySpinnerComponent,
    TextareaFormFieldComponent,
    GastoDetalleComponent,
  ],
})
export class FormularioMantenimientoComponent extends FormularioGastoBase {
  protected readonly tipo = TipoGasto.Mantenimiento;
  readonly tituloAlta = 'Nuevo mantenimiento';

  ultimoKm?: number;
  kmObligatorio = false;

  get kilometros() {
    return this.formulario.get('kilometros') as FormControl;
  }

  protected crearControlesPropios(): Record<string, unknown> {
    return {
      kilometros: [null, Validators.min(0)],
    };
  }

  protected override alIniciar(): void {
    this.idVehiculo.setValidators(Validators.required);
    this.idVehiculo.valueChanges.pipe(takeUntil(this.destroy$)).subscribe(() => this.buscarUltimoKm());
  }

  protected armarDatosPropios(valores: any): Partial<UpsertGastoModel> {
    return { kilometros: valores.kilometros };
  }

  protected override alCargarGasto(gasto: GastoModel): void {
    this.kilometros.setValue(gasto.kilometros ?? null);
    this.buscarUltimoKm();
  }

  protected override alPrepararOtro(): void {
    this.ultimoKm = undefined;
    this.kmObligatorio = false;
    this.aplicarReglasDelKm();
  }

  // En camiones con motor el km es obligatorio; en acoplados es opcional (lo decide el back).
  private buscarUltimoKm() {
    const idVehiculo = this.idVehiculo.value;
    if (!idVehiculo) {
      this.alPrepararOtro();
      return;
    }

    this.httpService
      .ultimoKm(idVehiculo, this.idGasto)
      .pipe(filter(() => this.idVehiculo.value === idVehiculo))
      .subscribe((res) => {
        this.ultimoKm = res.kilometros ?? undefined;
        this.kmObligatorio = res.kmObligatorio;
        this.aplicarReglasDelKm();
      });
  }

  private aplicarReglasDelKm() {
    const validadores = this.kmObligatorio ? [Validators.required, Validators.min(0)] : [Validators.min(0)];
    this.kilometros.setValidators(validadores);
    this.kilometros.updateValueAndValidity({ emitEvent: false });
  }
}
