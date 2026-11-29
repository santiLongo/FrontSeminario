import { Component, Inject, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import {
  AlertService,
  ButtonComponent,
  ComboComponent,
  CuitMaskComponent,
  FormFieldComponent,
  MultipleComboComponent,
} from 'lib-components';
import { switchMap } from 'rxjs';
import { ProveedoresHttpService } from '../services/http.service';
import { UpsertProveedorModel } from './models/upsert-model';

const ROL_PROVEEDOR = 2;

@Component({
  selector: 'app-upsert-proveedor-dialog',
  templateUrl: './upsert-dialog.html',
  imports: [
    MatDialogModule,
    MatCheckboxModule,
    ComboComponent,
    MultipleComboComponent,
    ButtonComponent,
    ReactiveFormsModule,
    FormFieldComponent,
    CuitMaskComponent,
  ],
})
export class UpsertProveedorDialogComponent implements OnInit {
  public idProveedor?: number;
  public formulario: FormGroup;

  constructor(
    private dialogRef: MatDialogRef<UpsertProveedorDialogComponent>,
    @Inject(MAT_DIALOG_DATA) data: { idProveedor?: number },
    private fb: FormBuilder,
    private alertService: AlertService,
    private httpService: ProveedoresHttpService,
  ) {
    this.idProveedor = data?.idProveedor;
  }

  ngOnInit(): void {
    this.formSetup();

    if (this.idProveedor) {
      this.httpService.get(this.idProveedor).subscribe((res: UpsertProveedorModel) => {
        this.formulario.patchValue({
          razonSocial: res.razonSocial,
          cuit: res.cuit ? res.cuit.toString() : null,
          direccion: res.direccion,
          responsable: res.responsable,
          mail: res.mail,
          telefono: res.telefono,
          idLocalidad: res.idLocalidad,
          activo: res.activo,
          roles: res.roles,
        });
      });
    }
  }

  formSetup() {
    this.formulario = this.fb.group({
      razonSocial: [, Validators.compose([Validators.required, Validators.maxLength(50)])],
      cuit: [, Validators.compose([Validators.maxLength(11)])],
      direccion: [, Validators.compose([Validators.required, Validators.maxLength(99)])],
      responsable: [, Validators.compose([Validators.maxLength(50)])],
      mail: [, Validators.compose([Validators.maxLength(50)])],
      telefono: [, Validators.compose([Validators.maxLength(20)])],
      idLocalidad: [, Validators.required],
      activo: [true],
      roles: [[ROL_PROVEEDOR], Validators.required],
    });
  }

  salir() {
    this.dialogRef.close();
  }

  guardar() {
    this.formulario.markAllAsTouched();

    const valores = this.formulario.getRawValue();
    const sinRoles = !valores.roles || valores.roles.length === 0;
    if (sinRoles) {
      this.alertService.error$('Indique si actúa como Taller, Proveedor o ambos').subscribe();
      return;
    }

    if (this.formulario.invalid) {
      this.alertService.error$('Algunos campos contienen errores').subscribe();
      return;
    }

    const command = valores as UpsertProveedorModel;
    command.idProveedor = this.idProveedor;

    this.httpService
      .upsert(command)
      .pipe(switchMap(() => this.alertService.success$('Éxito', 'Se guardó el proveedor')))
      .subscribe(() => this.dialogRef.close(true));
  }
}
