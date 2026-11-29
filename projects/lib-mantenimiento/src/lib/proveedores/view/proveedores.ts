import { Component, OnInit, TemplateRef, ViewChild } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import {
  AlertService,
  ButtonComponent,
  ComboComponent,
  ComboType,
  CoreViewComponent,
  FilterComponent,
  GridComponent,
  GridConfig,
} from 'lib-components';
import { DialogService } from 'lib-servicios';
import { filter, switchMap } from 'rxjs';
import { UpsertProveedorDialogComponent } from '../dialog/upsert-dialog';
import { ProveedoresFilterModel } from '../models/proveedores-filter-model';
import { ProveedoresGridModel } from '../models/proveedores-grid-model';
import { ProveedoresDataService } from '../services/data.service';
import { ProveedoresHttpService } from '../services/http.service';

@Component({
  selector: 'app-proveedores',
  templateUrl: './proveedores.html',
  imports: [CoreViewComponent, ReactiveFormsModule, MatIconModule, FilterComponent, GridComponent, ButtonComponent, ComboComponent],
  providers: [ProveedoresDataService],
})
export class ProveedoresComponent implements OnInit {
  @ViewChild('rolesTpl', { static: true }) rolesTpl: TemplateRef<any>;
  @ViewChild('activoTpl', { static: true }) activoTpl: TemplateRef<any>;

  readonly opcionesEstado: ComboType[] = [
    { numero: 1, descripcion: 'Activos' },
    { numero: 0, descripcion: 'Inactivos' },
  ];

  formulario: FormGroup;
  gridConfig: GridConfig<ProveedoresGridModel>;

  constructor(
    private fb: FormBuilder,
    public dataService: ProveedoresDataService,
    private httpService: ProveedoresHttpService,
    private dialog: DialogService,
    private alertService: AlertService,
  ) {}

  ngOnInit(): void {
    this.formSetup();
    this.gridSetup();
    this.onBuscar();
  }

  formSetup() {
    this.formulario = this.fb.group({
      localidad: [],
      provincia: [],
      rol: [],
      estado: [1],
    });
  }

  gridSetup() {
    this.gridConfig = {
      columns: [
        { key: 'idProveedor', title: 'Id', type: 'numeric', hidden: true },
        { key: 'razonSocial', title: 'Proveedor', type: 'text', filter: true },
        { key: 'roles', title: 'Actúa como', type: 'template', template: this.rolesTpl },
        { key: 'cuit', title: 'Cuit', type: 'numeric', format: 'cuit' },
        { key: 'telefono', title: 'Teléfono', type: 'text' },
        { key: 'direccion', title: 'Dirección', type: 'text' },
        { key: 'localidad', title: 'Localidad', type: 'text' },
        { key: 'provincia', title: 'Provincia', type: 'text' },
        { key: 'activo', title: 'Activo', type: 'template', template: this.activoTpl },
      ],
      selectableSettings: {
        selectable: true,
        type: 'single',
      },
      toolBarActions: [
        {
          key: 'add',
          label: 'Nuevo Proveedor',
          type: 'success',
          onClick: () => this.add(),
        },
        {
          key: 'edit',
          label: 'Editar Proveedor',
          type: 'primary',
          disabledOnEmptyRows: true,
          onClick: (rows) => this.update(rows[0]),
        },
        {
          key: 'delete',
          label: 'Eliminar',
          icon: 'delete',
          type: 'danger',
          disabledOnEmptyRows: true,
          onClick: (rows) => this.eliminar(rows[0]),
        },
      ],
    };
  }

  rolesDe(row: ProveedoresGridModel): string[] {
    const sinRoles = !row?.roles;
    if (sinRoles) {
      return [];
    }
    return row.roles.split(',');
  }

  update(row: ProveedoresGridModel) {
    this.dialog
      .open(UpsertProveedorDialogComponent, { data: { idProveedor: row.idProveedor }, size: 'xl' })
      .afterClosed()
      .subscribe(() => this.onBuscar());
  }

  add() {
    this.dialog
      .open(UpsertProveedorDialogComponent, { size: 'xl' })
      .afterClosed()
      .subscribe(() => this.onBuscar());
  }

  // Con gastos o facturas el back lo desactiva en lugar de borrarlo.
  eliminar(row: ProveedoresGridModel) {
    this.alertService
      .warning$(`¿Eliminar el proveedor ${row.razonSocial}?`, 'Si tiene gastos o facturas se va a desactivar')
      .pipe(
        filter(Boolean),
        switchMap(() => this.httpService.delete(row.idProveedor)),
        switchMap((res) => {
          const resultado = res.desactivado ? 'Proveedor desactivado' : 'Proveedor eliminado';
          return this.alertService.success$(resultado);
        }),
      )
      .subscribe(() => this.onBuscar());
  }

  onBuscar() {
    const valores = this.formulario.getRawValue();
    const sinEstado = valores.estado === null || valores.estado === undefined;
    const data: ProveedoresFilterModel = {
      localidad: valores.localidad,
      provincia: valores.provincia,
      rol: valores.rol,
      activo: sinEstado ? null : valores.estado === 1,
    };
    this.dataService.filterSub$.next(data);
    this.dataService.search();
  }

  get provincia() {
    return this.formulario.get('provincia') as FormControl;
  }
}
