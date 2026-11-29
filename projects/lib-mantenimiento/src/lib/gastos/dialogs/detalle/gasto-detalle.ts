import { Component, OnInit, TemplateRef, ViewChild } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ComboComponent, DecimalFormFieldComponent, GridComponent, GridConfig } from 'lib-components';
import {
  GastoDetalleModel,
  TIPOS_RENGLON,
  TipoRenglon,
  calcularImporte,
  descripcionTipoRenglon,
} from '../../models/gasto-model';
import { UpsertGastoDetalleDataService } from './data.service';

@Component({
  selector: 'app-gasto-detalle',
  templateUrl: './gasto-detalle.html',
  imports: [FormsModule, DecimalPipe, ComboComponent, DecimalFormFieldComponent, GridComponent],
  providers: [UpsertGastoDetalleDataService],
})
export class GastoDetalleComponent implements OnInit {
  @ViewChild('tipoRenglonTpl', { static: true }) tipoRenglonTpl: TemplateRef<any>;
  @ViewChild('tipoRenglonEditTpl', { static: true }) tipoRenglonEditTpl: TemplateRef<any>;
  @ViewChild('cantidadEditTpl', { static: true }) cantidadEditTpl: TemplateRef<any>;
  @ViewChild('precioEditTpl', { static: true }) precioEditTpl: TemplateRef<any>;
  @ViewChild('importeTpl', { static: true }) importeTpl: TemplateRef<any>;

  readonly tiposRenglon = TIPOS_RENGLON;

  config: GridConfig<GastoDetalleModel>;

  constructor(public dataService: UpsertGastoDetalleDataService) {}

  ngOnInit(): void {
    this.config = {
      columns: [
        { key: 'idGastoDetalle', title: 'Id', type: 'numeric', hidden: true },
        { key: 'descripcion', title: 'Descripción', type: 'text', editable: true },
        {
          key: 'tipoRenglon',
          title: 'Tipo',
          type: 'template',
          template: this.tipoRenglonTpl,
          editable: true,
          editTemplate: this.tipoRenglonEditTpl,
          width: 170,
        },
        {
          key: 'cantidad',
          title: 'Cant.',
          type: 'numeric',
          format: '{0:2}',
          editable: true,
          editTemplate: this.cantidadEditTpl,
          width: 120,
        },
        {
          key: 'precioUnitario',
          title: 'Precio unit.',
          type: 'numeric',
          format: '{0:2}',
          editable: true,
          editTemplate: this.precioEditTpl,
          width: 150,
        },
        {
          key: 'importe',
          title: 'Importe',
          type: 'template',
          template: this.importeTpl,
          width: 150,
          summarize: (rows) => this.sumarImportes(rows),
        },
      ],
      selectableSettings: {
        selectable: true,
        type: 'single',
      },
      isEditable: true,
    };
  }

  get detalles(): GastoDetalleModel[] {
    return this.dataService.data;
  }

  get totalMateriales(): number {
    return this.sumarPorTipo(TipoRenglon.Material);
  }

  get totalManoDeObra(): number {
    return this.sumarPorTipo(TipoRenglon.ManoDeObra);
  }

  get total(): number {
    return this.sumarImportes(this.detalles);
  }

  cargar(detalles: GastoDetalleModel[]) {
    this.dataService.setAll(detalles);
  }

  limpiar() {
    this.dataService.setAll([]);
  }

  validar(): string | null {
    const detalles = this.detalles;

    const sinRenglones = detalles.length === 0;
    if (sinRenglones) {
      return 'Cargue al menos un renglón en el detalle';
    }

    const sinDescripcion = detalles.some((d) => !d.descripcion?.trim());
    if (sinDescripcion) {
      return 'Todos los renglones tienen que tener descripción';
    }

    const sinTipo = detalles.some((d) => !d.tipoRenglon);
    if (sinTipo) {
      return 'Indique el tipo de cada renglón';
    }

    return null;
  }

  importeDe(row: GastoDetalleModel): number {
    return calcularImporte(row?.cantidad, row?.precioUnitario);
  }

  descripcionTipo(row: GastoDetalleModel): string {
    return descripcionTipoRenglon(row?.tipoRenglon);
  }

  private sumarPorTipo(tipo: TipoRenglon): number {
    const renglones = this.detalles.filter((d) => d.tipoRenglon === tipo);
    return this.sumarImportes(renglones);
  }

  private sumarImportes(rows: GastoDetalleModel[]): number {
    return rows.reduce((total, row) => total + this.importeDe(row), 0);
  }
}
