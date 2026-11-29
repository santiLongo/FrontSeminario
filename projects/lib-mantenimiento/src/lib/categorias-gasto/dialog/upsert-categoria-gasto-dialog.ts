import { Component, Inject, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { AlertService, ButtonComponent, ComboComponent, FormFieldComponent } from 'lib-components';
import { switchMap } from 'rxjs';
import { CategoriaGastoGridModel, UpsertCategoriaGastoModel } from '../models/categoria-gasto-model';
import { CategoriasGastoHttpService } from '../services/http.service';

export interface UpsertCategoriaGastoDialogData {
  categoria?: CategoriaGastoGridModel;
}

@Component({
  selector: 'app-upsert-categoria-gasto-dialog',
  templateUrl: './upsert-categoria-gasto-dialog.html',
  imports: [MatDialogModule, MatCheckboxModule, ReactiveFormsModule, ButtonComponent, ComboComponent, FormFieldComponent],
})
export class UpsertCategoriaGastoDialogComponent implements OnInit {
  formulario: FormGroup;
  categoria?: CategoriaGastoGridModel;

  constructor(
    private dialogRef: MatDialogRef<UpsertCategoriaGastoDialogComponent>,
    @Inject(MAT_DIALOG_DATA) data: UpsertCategoriaGastoDialogData,
    private fb: FormBuilder,
    private alertService: AlertService,
    private httpService: CategoriasGastoHttpService,
  ) {
    this.categoria = data?.categoria;
  }

  ngOnInit(): void {
    this.formulario = this.fb.group({
      idTipoGasto: [this.categoria?.idTipoGasto ?? null, Validators.required],
      descripcion: [this.categoria?.descripcion ?? null, Validators.compose([Validators.required, Validators.maxLength(50)])],
      activa: [this.categoria?.activa ?? true],
    });
  }

  // Con gastos cargados el tipo no se puede cambiar: cambiaria el tipo de todos esos gastos.
  get tipoBloqueado(): boolean {
    return (this.categoria?.gastos ?? 0) > 0;
  }

  salir() {
    this.dialogRef.close(false);
  }

  guardar() {
    this.formulario.markAllAsTouched();

    if (this.formulario.invalid) {
      this.alertService.error$('Algunos campos contienen errores').subscribe();
      return;
    }

    const valores = this.formulario.getRawValue();
    const command: UpsertCategoriaGastoModel = {
      idCategoriaGasto: this.categoria?.idCategoriaGasto,
      idTipoGasto: valores.idTipoGasto,
      descripcion: valores.descripcion,
      activa: valores.activa,
    };

    this.httpService
      .upsert(command)
      .pipe(switchMap(() => this.alertService.success$('Éxito', 'Se guardó la categoría')))
      .subscribe(() => this.dialogRef.close(true));
  }
}
