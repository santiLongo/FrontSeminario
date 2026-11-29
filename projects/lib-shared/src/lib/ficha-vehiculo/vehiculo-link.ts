import { Component, Input } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { FichaVehiculoDialogComponent } from './ficha-vehiculo-dialog';
import { PestaniaFichaVehiculo } from './ficha-vehiculo.token';

/**
 * Patente clickeable que abre la ficha del vehiculo en un panel lateral.
 * Pensado para usarse en grillas: <app-vehiculo-link [idVehiculo]="row.idVehiculo" [patente]="row.patente" />
 */
@Component({
  selector: 'app-vehiculo-link',
  template: `
    @if (idVehiculo) {
      <button type="button" class="vehiculo-link" title="Ver ficha del vehículo" (click)="abrir($event)">
        {{ patente || 'Ver vehículo' }}
      </button>
    } @else if (patente) {
      <span class="patente-sin-link">{{ patente }}</span>
    } @else {
      <span class="sin-vehiculo">—</span>
    }
  `,
  styles: `
    .vehiculo-link {
      padding: 1px 8px;
      border: 1px solid #cbd5e1;
      border-radius: 6px;
      background: #fff;
      color: #1e3a8a;
      font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
      font-size: 0.85rem;
      font-weight: 600;
      letter-spacing: 0.04em;
      cursor: pointer;
      transition: background 0.15s ease, border-color 0.15s ease;
    }
    .vehiculo-link:hover {
      background: #eff6ff;
      border-color: #93c5fd;
    }
    .patente-sin-link {
      font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
      font-size: 0.85rem;
      font-weight: 600;
      letter-spacing: 0.04em;
    }
    .sin-vehiculo {
      color: #9ca3af;
    }
  `,
})
export class VehiculoLinkComponent {
  @Input() idVehiculo?: number | null;
  @Input() patente?: string | null;
  @Input() pestania: PestaniaFichaVehiculo = 'general';

  constructor(private dialog: MatDialog) {}

  abrir(evento: Event) {
    // Evita que el click seleccione la fila de la grilla donde esta el link
    evento.stopPropagation();
    if (!this.idVehiculo) {
      return;
    }
    FichaVehiculoDialogComponent.abrir(this.dialog, this.idVehiculo, this.pestania);
  }
}
