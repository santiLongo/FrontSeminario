import { Component, Inject, Input, OnChanges, OnInit, SimpleChanges } from '@angular/core';
import { DatePipe, DecimalPipe } from '@angular/common';
import { forkJoin } from 'rxjs';
import { HistorialVehiculoComponent } from '../historial-vehiculo/historial-vehiculo';
import { HISTORIAL_VEHICULO, HistorialVehiculo, IHistorialVehiculoService } from '../historial-vehiculo/historial-vehiculo.token';
import {
  FICHA_VEHICULO,
  FichaVehiculo,
  IFichaVehiculoService,
  PestaniaFichaVehiculo,
  ViajeFichaVehiculo,
} from './ficha-vehiculo.token';

/**
 * Ficha completa de un vehiculo: datos generales, mantenimientos y viajes.
 * Se puede usar embebida en cualquier pantalla o dentro de FichaVehiculoDialogComponent.
 */
@Component({
  selector: 'app-ficha-vehiculo',
  templateUrl: './ficha-vehiculo.html',
  styleUrl: './ficha-vehiculo.css',
  imports: [DatePipe, DecimalPipe, HistorialVehiculoComponent],
})
export class FichaVehiculoComponent implements OnInit, OnChanges {
  @Input({ required: true }) idVehiculo: number;
  @Input() pestania: PestaniaFichaVehiculo = 'general';

  ficha?: FichaVehiculo;
  resumenMantenimiento?: HistorialVehiculo;
  cargando = false;
  error = false;

  readonly pestanias: { id: PestaniaFichaVehiculo; label: string }[] = [
    { id: 'general', label: 'General' },
    { id: 'mantenimientos', label: 'Mantenimientos' },
    { id: 'viajes', label: 'Viajes' },
  ];

  constructor(
    @Inject(FICHA_VEHICULO) private fichaService: IFichaVehiculoService,
    @Inject(HISTORIAL_VEHICULO) private historialService: IHistorialVehiculoService,
  ) {}

  ngOnInit(): void {
    this.cargar();
  }

  ngOnChanges(changes: SimpleChanges): void {
    const cambioElVehiculo = !!changes['idVehiculo'] && !changes['idVehiculo'].firstChange;
    if (cambioElVehiculo) {
      this.cargar();
    }
  }

  get nombreVehiculo(): string {
    const partes = [this.ficha?.marca, this.ficha?.modelo].filter((p) => !!p?.trim());
    return partes.join(' ') || 'Sin marca ni modelo';
  }

  get ultimoViaje(): ViajeFichaVehiculo | undefined {
    return this.ficha?.viajes?.[0];
  }

  get cantidadMantenimientos(): number | undefined {
    return this.resumenMantenimiento?.lineaDeTiempo?.length;
  }

  get anioCosto(): number {
    return this.resumenMantenimiento?.anioCosto ?? new Date().getFullYear();
  }

  elegir(pestania: PestaniaFichaVehiculo) {
    this.pestania = pestania;
  }

  private cargar() {
    this.cargando = true;
    this.error = false;

    // El resumen de mantenimientos (ultimo km, costo del año) sale del historial sin filtros.
    const ficha$ = this.fichaService.getFicha(this.idVehiculo);
    const historial$ = this.historialService.getHistorial({ idVehiculo: this.idVehiculo });

    forkJoin([ficha$, historial$]).subscribe({
      next: ([ficha, historial]) => {
        this.ficha = ficha;
        this.resumenMantenimiento = historial;
        this.cargando = false;
      },
      error: () => {
        this.cargando = false;
        this.error = true;
      },
    });
  }
}
