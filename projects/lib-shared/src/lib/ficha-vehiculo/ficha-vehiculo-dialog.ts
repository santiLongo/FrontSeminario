import { Component, Inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialog, MatDialogConfig, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { FichaVehiculoComponent } from './ficha-vehiculo';
import { PestaniaFichaVehiculo } from './ficha-vehiculo.token';

export interface FichaVehiculoDialogData {
  idVehiculo: number;
  pestania?: PestaniaFichaVehiculo;
}

/** Config para abrir la ficha como panel lateral a la derecha */
export const FICHA_VEHICULO_PANEL: MatDialogConfig = {
  width: '900px',
  maxWidth: '100vw',
  height: '100vh',
  maxHeight: '100vh',
  position: { top: '0', right: '0' },
  panelClass: 'panel-lateral',
  autoFocus: false,
  restoreFocus: false,
};

@Component({
  selector: 'app-ficha-vehiculo-dialog',
  template: `
    <div class="panel">
      <div class="panel-barra">
        <span class="panel-titulo">Ficha del vehículo</span>
        <button type="button" class="btn-cerrar" title="Cerrar" (click)="cerrar()">
          <mat-icon>close</mat-icon>
        </button>
      </div>
      <app-ficha-vehiculo [idVehiculo]="data.idVehiculo" [pestania]="data.pestania ?? 'general'" />
    </div>
  `,
  styles: `
    .panel {
      padding: 20px 32px 32px;
      height: 100%;
      overflow-y: auto;
    }
    .panel-barra {
      display: flex;
      align-items: center;
      margin-bottom: 16px;
    }
    .panel-titulo {
      font-size: 0.85rem;
      color: #6b7280;
    }
    .btn-cerrar {
      margin-left: auto;
      border: none;
      background: transparent;
      color: #4b5563;
      display: flex;
      padding: 4px;
      border-radius: 6px;
      cursor: pointer;
    }
    .btn-cerrar:hover {
      background: #f3f4f6;
    }
  `,
  imports: [MatDialogModule, MatIconModule, FichaVehiculoComponent],
})
export class FichaVehiculoDialogComponent {
  constructor(
    private dialogRef: MatDialogRef<FichaVehiculoDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: FichaVehiculoDialogData,
  ) {}

  /** Abre la ficha como panel lateral. Usar desde cualquier pantalla del sistema. */
  static abrir(dialog: MatDialog, idVehiculo: number, pestania: PestaniaFichaVehiculo = 'general') {
    const data: FichaVehiculoDialogData = { idVehiculo, pestania };
    return dialog.open(FichaVehiculoDialogComponent, { ...FICHA_VEHICULO_PANEL, data });
  }

  cerrar() {
    this.dialogRef.close();
  }
}
