import { Component, Inject, OnInit } from '@angular/core';
import { DatePipe, DecimalPipe } from '@angular/common';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { GastoModel, TipoGasto, descripcionTipoRenglon } from '../../models/gasto-model';
import { GastosHttpService } from '../../services/http.service';

export interface FichaGastoDialogData {
  idGasto: number;
}

export type FichaGastoResultado = 'editar' | 'eliminar' | undefined;

@Component({
  selector: 'app-ficha-gasto-dialog',
  templateUrl: './ficha-gasto-dialog.html',
  styleUrl: './ficha-gasto-dialog.css',
  imports: [MatDialogModule, MatIconModule, DatePipe, DecimalPipe],
})
export class FichaGastoDialogComponent implements OnInit {
  gasto?: GastoModel;

  constructor(
    private dialogRef: MatDialogRef<FichaGastoDialogComponent, FichaGastoResultado>,
    @Inject(MAT_DIALOG_DATA) public data: FichaGastoDialogData,
    private httpService: GastosHttpService,
  ) {}

  ngOnInit(): void {
    this.httpService.get(this.data.idGasto).subscribe((gasto) => (this.gasto = gasto));
  }

  get esMantenimiento(): boolean {
    return this.gasto?.idTipoGasto === TipoGasto.Mantenimiento;
  }

  get puedeEliminar(): boolean {
    return !!this.gasto && !this.gasto.motivoNoEliminable;
  }

  descripcionTipo(tipo: number): string {
    return descripcionTipoRenglon(tipo);
  }

  editar() {
    this.dialogRef.close('editar');
  }

  eliminar() {
    this.dialogRef.close('eliminar');
  }

  cerrar() {
    this.dialogRef.close();
  }
}
