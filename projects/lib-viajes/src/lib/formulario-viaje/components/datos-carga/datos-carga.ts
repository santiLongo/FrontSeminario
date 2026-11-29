import { Component, Input } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';
import { ComboType } from 'lib-components';
import { OpcionComisionChofer } from '../../models/formulario-data';
import { calcularComisionEstimada, SIN_COMISION } from '../../helpers/comision-chofer';

@Component({
  standalone: false,
  selector: 'app-datos-transporte',
  templateUrl: './datos-carga.html',
})
export class DatosTransporteComponent {
  @Input()
  formulario: FormGroup;

  @Input()
  readonly = false;

  @Input()
  idViaje?: number;

  readonly opcionesTipoComision: ComboType[] = [
    { numero: 'PORCENTAJE', descripcion: 'Porcentaje' },
    { numero: 'FIJO', descripcion: 'Monto fijo' },
    { numero: SIN_COMISION, descripcion: 'Sin comision' },
  ];

  get datosCamion() {
    return this.formulario.get('datosCamion') as FormGroup;
  }

  get datosChofer() {
    return this.formulario.get('datosChofer') as FormGroup;
  }

  get tipoComision() {
    return this.datosChofer.get('tipoComision') as FormControl<OpcionComisionChofer | null>;
  }

  get valorComision() {
    return this.datosChofer.get('valorComision') as FormControl<number | null>;
  }

  get sinComision(): boolean {
    return this.tipoComision.value === SIN_COMISION;
  }

  get labelValorComision(): string {
    const esFijo = this.tipoComision.value === 'FIJO';
    if (esFijo) {
      return 'Monto fijo ($)';
    }
    return 'Porcentaje (%)';
  }

  get comisionEstimada(): number | null {
    const montoViaje = this.formulario.get('datosPrincipales.montoTotal')?.value as number | null;
    const comision = calcularComisionEstimada(this.tipoComision.value, this.valorComision.value, montoViaje);
    return comision;
  }
}
