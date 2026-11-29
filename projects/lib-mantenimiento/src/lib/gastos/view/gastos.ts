import { Component, OnInit, TemplateRef, ViewChild } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { FormBuilder, FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { MatButtonToggleModule } from '@angular/material/button-toggle';
import { MatIconModule } from '@angular/material/icon';
import { Router } from '@angular/router';
import {
  AlertService,
  ButtonComponent,
  ComboComponent,
  CoreViewComponent,
  DateFormFieldComponent,
  FilterComponent,
  GridComponent,
  GridConfig,
} from 'lib-components';
import { DialogService } from 'lib-servicios';
import { VehiculoLinkComponent } from 'lib-shared';
import { filter, switchMap } from 'rxjs';
import { FichaGastoDialogComponent, FichaGastoResultado } from '../dialogs/ficha/ficha-gasto-dialog';
import { RUTA_GASTOS } from '../formulario/formulario-gasto-base';
import { GastosFilterModel } from '../models/gastos-filter-model';
import { GastosGridModel } from '../models/gastos-grid-model';
import { TipoGasto, TotalGastosModel } from '../models/gasto-model';
import { GastosDataService } from '../services/data.service';
import { GastosHttpService } from '../services/http.service';

@Component({
  selector: 'app-gastos',
  templateUrl: './gastos.html',
  imports: [
    CoreViewComponent,
    ReactiveFormsModule,
    MatIconModule,
    MatButtonToggleModule,
    FilterComponent,
    GridComponent,
    ButtonComponent,
    ComboComponent,
    DateFormFieldComponent,
    DecimalPipe,
    VehiculoLinkComponent,
  ],
  providers: [GastosDataService],
})
export class GastosComponent implements OnInit {
  @ViewChild('fichaTpl', { static: true }) fichaTpl: TemplateRef<any>;
  @ViewChild('vehiculoTpl', { static: true }) vehiculoTpl: TemplateRef<any>;
  @ViewChild('tipoTpl', { static: true }) tipoTpl: TemplateRef<any>;

  formulario: FormGroup;
  gridConfig: GridConfig<GastosGridModel>;
  totalFiltro?: TotalGastosModel;

  constructor(
    private fb: FormBuilder,
    public dataService: GastosDataService,
    private httpService: GastosHttpService,
    private dialog: DialogService,
    private alertService: AlertService,
    private router: Router,
  ) {}

  ngOnInit(): void {
    this.formSetup();
    this.gridSetup();
    this.onBuscar();
  }

  formSetup() {
    this.formulario = this.fb.group({
      idTipoGasto: [0],
      idVehiculo: [],
      idCategoriaGasto: [],
      idProveedor: [],
      fechaDesde: [],
      fechaHasta: [],
    });
  }

  gridSetup() {
    this.gridConfig = {
      columns: [
        { key: 'idGasto', title: 'Ficha', type: 'template', template: this.fichaTpl, width: '5%' },
        { key: 'fecha', title: 'Fecha', type: 'date', format: 'ddMMyyyy', sortable: true, width: '9%' },
        { key: 'vehiculo', title: 'Vehículo', type: 'template', template: this.vehiculoTpl, width: '9%' },
        { key: 'tipoGasto', title: 'Tipo', type: 'template', template: this.tipoTpl, width: '9%' },
        { key: 'categoria', title: 'Categoría', type: 'text', width: '11%' },
        { key: 'titulo', title: 'Título', type: 'text', filter: true, width: '17%' },
        { key: 'proveedor', title: 'Proveedor', type: 'text', width: '12%' },
        { key: 'kilometros', title: 'Km', type: 'numeric', format: '{0:0}', width: '7%' },
        { key: 'importe', title: 'Importe', type: 'numeric', format: '{0:2}', sortable: true, width: '10%' },
        { key: 'userName', title: 'Usuario', type: 'text', width: '8%' },
      ],
      selectableSettings: {
        selectable: true,
        type: 'single',
      },
      toolBarActions: [
        {
          key: 'proveedores',
          label: 'Proveedores',
          icon: 'company',
          type: 'light',
          position: 'left',
          onClick: () => this.proveedores(),
        },
        {
          key: 'categorias',
          label: 'Categorías',
          icon: 'filter',
          type: 'light',
          position: 'left',
          onClick: () => this.categorias(),
        },
        {
          key: 'editar',
          label: 'Editar',
          icon: 'edit',
          type: 'secondary',
          position: 'right',
          disabledOnEmptyRows: true,
          onClick: (rows) => this.editar(rows[0]),
        },
        {
          key: 'eliminar',
          label: 'Eliminar',
          icon: 'delete',
          type: 'danger',
          position: 'right',
          disabledOnEmptyRows: true,
          onClick: (rows) => this.eliminar(rows[0].idGasto),
        },
        {
          key: 'nuevo',
          label: 'Nuevo gasto',
          icon: 'add',
          type: 'primary',
          position: 'right',
          options: [
            { key: 'mantenimiento', label: 'Mantenimiento', icon: 'caja_herr', onClick: () => this.nuevoMantenimiento() },
            { key: 'otros', label: 'Otro gasto', icon: 'dolar', onClick: () => this.nuevoOtroGasto() },
          ],
        },
      ],
    };
  }

  onBuscar() {
    const filtro = this.armarFiltro();
    this.dataService.filterSub$.next(filtro);
    this.dataService.search();
    this.httpService.total(filtro).subscribe((total) => (this.totalFiltro = total));
  }

  nuevoMantenimiento() {
    this.router.navigate([...RUTA_GASTOS, 'mantenimiento']);
  }

  nuevoOtroGasto() {
    this.router.navigate([...RUTA_GASTOS, 'otro']);
  }

  proveedores() {
    this.router.navigate([...RUTA_GASTOS, 'proveedores']);
  }

  categorias() {
    this.router.navigate([...RUTA_GASTOS, 'categorias']);
  }

  editar(row: GastosGridModel) {
    const esMantenimiento = row.idTipoGasto === TipoGasto.Mantenimiento;
    const formulario = esMantenimiento ? 'mantenimiento' : 'otro';
    this.router.navigate([...RUTA_GASTOS, formulario, row.idGasto]);
  }

  verFicha(row: GastosGridModel) {
    this.dialog
      .open(FichaGastoDialogComponent, { data: { idGasto: row.idGasto }, size: 'xxl' })
      .afterClosed()
      .subscribe((resultado: FichaGastoResultado) => {
        if (resultado === 'editar') {
          this.editar(row);
        }
        if (resultado === 'eliminar') {
          this.eliminar(row.idGasto);
        }
      });
  }

  eliminar(idGasto: number) {
    this.alertService
      .warning$('¿Seguro que desea eliminar el gasto?', 'Se borra con todo su detalle')
      .pipe(
        filter(Boolean),
        switchMap(() => this.httpService.delete(idGasto)),
        switchMap(() => this.alertService.success$('Gasto eliminado')),
      )
      .subscribe(() => this.onBuscar());
  }

  get idTipoGasto() {
    return this.formulario.get('idTipoGasto') as FormControl;
  }

  get extraParamsCategoria() {
    const idTipo = this.idTipoGasto.value;
    return idTipo ? { idTipoGasto: idTipo } : {};
  }

  private armarFiltro(): GastosFilterModel {
    const valores = this.formulario.getRawValue();
    return {
      idTipoGasto: valores.idTipoGasto || null,
      idVehiculo: valores.idVehiculo,
      idCategoriaGasto: valores.idCategoriaGasto,
      idProveedor: valores.idProveedor,
      fechaDesde: valores.fechaDesde,
      fechaHasta: valores.fechaHasta,
    };
  }
}
