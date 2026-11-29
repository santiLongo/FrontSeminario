import { Component, OnInit, TemplateRef, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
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
import { UpsertCategoriaGastoDialogComponent } from '../dialog/upsert-categoria-gasto-dialog';
import { CategoriaGastoFilterModel, CategoriaGastoGridModel } from '../models/categoria-gasto-model';
import { CategoriasGastoDataService } from '../services/data.service';
import { CategoriasGastoHttpService } from '../services/http.service';

@Component({
  selector: 'app-categorias-gasto',
  templateUrl: './categorias-gasto.html',
  imports: [CoreViewComponent, ReactiveFormsModule, FilterComponent, GridComponent, ButtonComponent, ComboComponent],
  providers: [CategoriasGastoDataService],
})
export class CategoriasGastoComponent implements OnInit {
  @ViewChild('activaTpl', { static: true }) activaTpl: TemplateRef<any>;

  readonly opcionesEstado: ComboType[] = [
    { numero: 1, descripcion: 'Activas' },
    { numero: 0, descripcion: 'Inactivas' },
  ];

  formulario: FormGroup;
  gridConfig: GridConfig<CategoriaGastoGridModel>;

  constructor(
    private fb: FormBuilder,
    public dataService: CategoriasGastoDataService,
    private httpService: CategoriasGastoHttpService,
    private dialog: DialogService,
    private alertService: AlertService,
  ) {}

  ngOnInit(): void {
    this.formulario = this.fb.group({
      idTipoGasto: [],
      estado: [],
    });
    this.gridSetup();
    this.onBuscar();
  }

  gridSetup() {
    this.gridConfig = {
      columns: [
        { key: 'idCategoriaGasto', title: 'Id', type: 'numeric', hidden: true },
        { key: 'tipoGasto', title: 'Tipo de gasto', type: 'text' },
        { key: 'descripcion', title: 'Descripción', type: 'text', filter: true },
        { key: 'gastos', title: 'Gastos', type: 'numeric', format: '{0:0}' },
        { key: 'activa', title: 'Activa', type: 'template', template: this.activaTpl },
        { key: 'userName', title: 'Usuario', type: 'text' },
        { key: 'userDateTime', title: 'Fecha usuario', type: 'date', format: 'ddMMyyyy hh:MM' },
      ],
      selectableSettings: {
        selectable: true,
        type: 'single',
      },
      toolBarActions: [
        {
          key: 'nueva',
          label: 'Nueva categoría',
          icon: 'add',
          type: 'success',
          onClick: () => this.abrirUpsert(),
        },
        {
          key: 'editar',
          label: 'Editar',
          icon: 'edit',
          type: 'primary',
          disabledOnEmptyRows: true,
          onClick: (rows) => this.abrirUpsert(rows[0]),
        },
        {
          key: 'eliminar',
          label: 'Eliminar',
          icon: 'delete',
          type: 'danger',
          disabledOnEmptyRows: true,
          onClick: (rows) => this.eliminar(rows[0]),
        },
      ],
    };
  }

  onBuscar() {
    const valores = this.formulario.getRawValue();
    const sinEstado = valores.estado === null || valores.estado === undefined;
    const filtro: CategoriaGastoFilterModel = {
      idTipoGasto: valores.idTipoGasto,
      activa: sinEstado ? null : valores.estado === 1,
    };
    this.dataService.filterSub$.next(filtro);
    this.dataService.search();
  }

  abrirUpsert(row?: CategoriaGastoGridModel) {
    this.dialog
      .open(UpsertCategoriaGastoDialogComponent, { data: { categoria: row }, size: 'l' })
      .afterClosed()
      .pipe(filter(Boolean))
      .subscribe(() => this.onBuscar());
  }

  // Con gastos asociados el back la desactiva en lugar de borrarla.
  eliminar(row: CategoriaGastoGridModel) {
    const mensaje = row.gastos > 0 ? 'Tiene gastos asociados: se va a desactivar' : 'Se va a borrar la categoría';
    this.alertService
      .warning$(`¿Eliminar la categoría ${row.descripcion}?`, mensaje)
      .pipe(
        filter(Boolean),
        switchMap(() => this.httpService.delete(row.idCategoriaGasto)),
        switchMap((res) => {
          const resultado = res.desactivada ? 'Categoría desactivada' : 'Categoría eliminada';
          return this.alertService.success$(resultado);
        }),
      )
      .subscribe(() => this.onBuscar());
  }
}
