import { AfterViewInit, Component, OnInit, TemplateRef, ViewChild } from '@angular/core';
import {
  CoreViewComponent,
  FilterComponent,
  GridComponent,
  ButtonComponent,
  DateFormFieldComponent,
  ComboComponent,
  ViajeMaskComponent,
  FormFieldComponent,
  AlertService,
  GridConfig
} from 'lib-components';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { GestionViajesDataService } from '../service/data.service';
import { GestionViajesGridModel } from '../models/grid-model';
import { ActivatedRoute, Router } from '@angular/router';
import { MatDialog } from '@angular/material/dialog';
import { InformarDescargaDialog } from '../dialogs/informar-descarga/informar-descarga-dialog';
import { filter, switchMap } from 'rxjs';
import { Observaciones } from '../dialogs/observaciones/observaciones';
import { DialogService } from 'lib-servicios';
import { GestionViajesHttpService } from '../service/http.service';
import { VehiculoLinkComponent } from 'lib-shared';

@Component({
  standalone: true,
  selector: 'app-gestion-viajes',
  templateUrl: './gestion-viajes.html',
  providers: [GestionViajesDataService],
  imports: [
    CoreViewComponent,
    ReactiveFormsModule,
    MatIconModule,
    FilterComponent,
    GridComponent,
    ButtonComponent,
    DateFormFieldComponent,
    ComboComponent,
    ViajeMaskComponent,
    FormFieldComponent,
    VehiculoLinkComponent,
  ],
})
export class GestionViajesComponent implements OnInit, AfterViewInit {
  @ViewChild('camionTpl', { static: true }) camionTpl: TemplateRef<any>;
  @ViewChild('acopladoTpl', { static: true }) acopladoTpl: TemplateRef<any>;

  public form: FormGroup;
  public gridConfig: GridConfig<GestionViajesGridModel>;

  constructor(
    private fb: FormBuilder,
    public dataService: GestionViajesDataService,
    private router: Router,
    private route: ActivatedRoute,
    private dialog: MatDialog,
    private dialogService: DialogService,
    private alertService: AlertService,
    private httpService: GestionViajesHttpService
  ) {}

  ngOnInit(): void {
    this.formSetup();
    //
    this.gridSetup();
  }

  ngAfterViewInit(): void {
    this.onBuscar();
  }

  formSetup() {
    this.form = this.fb.group({
      patente: [],
      idCliente: [],
      idChofer: [],
      idLocalidadDestino: [],
      idLocalidadProcedencia: [],
      nroViaje: [],
      fechaAltaDesde: [],
      fechaAltaHasta: [],
    });
  }

  gridSetup() {
    this.gridConfig = {
      columns: [
        { key: 'idViaje', title: 'ID Viaje', type: 'numeric', hidden: true },
        {
          key: 'fechaAlta',
          title: 'Fecha de Alta',
          type: 'date',
          format: 'ddMMyyyy',
        },
        { key: 'nroViaje', title: 'Nro. Viaje', type: 'text' },
        { key: 'cliente', title: 'Cliente', type: 'text' },
        { key: 'chofer', title: 'Chofer', type: 'text' },
        {
          key: 'patenteCamion',
          title: 'Equipo',
          type: 'group',
          group: [
            { key: 'patenteCamion', title: 'Camion', type: 'template', template: this.camionTpl },
            { key: 'patenteAcoplado', title: 'Acoplado', type: 'template', template: this.acopladoTpl },
          ],
        },
        { key: 'procedencia', title: 'Procedencia', type: 'text' },
        { key: 'destino', title: 'Destino', type: 'text' },
        {
          key: 'fechaPartida',
          title: 'Fecha de Partida',
          type: 'date',
          format: 'ddMMyyyy',
        },
        {
          key: 'fechaDescarga',
          title: 'Fecha de Descarga',
          type: 'date',
          format: 'ddMMyyyy',
        },
        {
          key: 'kilometros',
          title: 'Km',
          type: 'numeric',
          format: '{0:2}',
        },
        { key: 'userName', title: 'Usuario', type: 'text' },
        {
          key: 'userDateTime',
          title: 'Fecha de Usuario',
          type: 'date',
          format: 'ddMMyyyy',
        },
      ],
      menuActions: [
        {
          key: 'edit',
          label: 'Ver',
          icon: 'search',
          onClick: (row) => {
            this.ver(row);
          },
        },
      ],
      toolBarActions: [
        {
          key: 'new',
          label: 'Nuevo Viaje',
          type: 'success',
          icon: 'truck',
          position: 'right',
          onClick: () => this.nuevo(),
        },
        {
          key: 'update',
          label: 'Modificar Viaje',
          type: 'info',
          icon: 'edit',
          position: 'right',
          disabledOnEmptyRows: true,
          onClick: (rows) => this.editar(rows[0]),
        },
        {
          key: 'borrar',
          label: 'Borrar Viaje',
          type: 'danger',
          icon: 'delete',
          disabledOnEmptyRows: true,
          position: 'right',
          onClick: (rows) => this.borrar(rows[0]),
        },
        {
          key: 'descarga',
          label: 'Informar Descarga',
          type: 'secondary',
          icon: 'assignment_add',
          disabledOnEmptyRows: true,
          onClick: (rows) => this.informarDescarga(rows[0]),
        },
        
        {
          key: 'obs',
          label: 'Ver Observciones',
          type: 'info',
          icon: 'view',
          disabledOnEmptyRows: true,
          onClick: (rows) => this.verObs(rows[0]),
        },
      ],
      selectableSettings: {
        type: 'single',
        selectable: true,
      },
    };
  }

  onBuscar() {
    this.dataService.filterSub$.next(this.form.value);
    this.dataService.search();
  }

  editar(row: GestionViajesGridModel) {
    this.router.navigate(['./formulario', row.idViaje, false], {
      relativeTo: this.route,
    });
  }

  nuevo() {
    this.router.navigate(['./formulario'], { relativeTo: this.route });
  }

  ver(row: GestionViajesGridModel) {
    this.router.navigate(['./formulario', row.idViaje, true], {
      relativeTo: this.route,
    });
  }

  borrar(row: GestionViajesGridModel) {
    this.alertService
      .info$('Esta seguro?', `Desea borrar el viaje ${row.nroViaje}? No se puede deshacer.`)
      .pipe(
        filter(Boolean),
        switchMap(() => this.httpService.borrar(row.idViaje)),
      )
      .subscribe(() => this.onBuscar());
  }

  informarDescarga(row: GestionViajesGridModel) {
    this.dialog.open(InformarDescargaDialog, { data: { idViaje: row.idViaje }, width: '800px' })
    .afterClosed()
    .subscribe(() => {
      this.onBuscar()
    });
  }

  verObs(row: GestionViajesGridModel): void {
    this.dialogService.open(Observaciones, {
      data: { idViaje: row.idViaje },
      size: 'xl'
    })
  }
}
