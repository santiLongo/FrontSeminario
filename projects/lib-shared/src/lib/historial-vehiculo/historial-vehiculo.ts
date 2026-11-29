import { Component, EventEmitter, Inject, Input, OnChanges, OnDestroy, OnInit, Output, SimpleChanges } from '@angular/core';
import { DatePipe, DecimalPipe } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { ComboComponent } from 'lib-components';
import { Subject, debounceTime, switchMap, takeUntil, tap } from 'rxjs';
import {
  HISTORIAL_VEHICULO,
  HistorialVehiculo,
  HistorialVehiculoFiltro,
  IHistorialVehiculoService,
} from './historial-vehiculo.token';

const ID_TIPO_MANTENIMIENTO = 1;

@Component({
  selector: 'app-historial-vehiculo',
  templateUrl: './historial-vehiculo.html',
  styleUrl: './historial-vehiculo.css',
  imports: [ReactiveFormsModule, ComboComponent, DatePipe, DecimalPipe],
})
export class HistorialVehiculoComponent implements OnInit, OnChanges, OnDestroy {
  @Input({ required: true }) idVehiculo: number;
  /** En la ficha del vehiculo el resumen ya se muestra arriba, asi que se oculta */
  @Input() mostrarResumen = true;
  @Output() cargo = new EventEmitter<HistorialVehiculo>();

  formulario: FormGroup;
  historial?: HistorialVehiculo;
  cargando = false;

  readonly extraParamsCategoria = { idTipoGasto: ID_TIPO_MANTENIMIENTO };

  private buscar$ = new Subject<void>();
  private destroy$ = new Subject<void>();

  constructor(
    private fb: FormBuilder,
    @Inject(HISTORIAL_VEHICULO) private historialService: IHistorialVehiculoService,
  ) {}

  ngOnInit(): void {
    this.formulario = this.fb.group({
      idCategoriaGasto: [null],
    });

    this.buscar$
      .pipe(
        takeUntil(this.destroy$),
        debounceTime(50),
        tap(() => (this.cargando = true)),
        switchMap(() => this.historialService.getHistorial(this.armarFiltro())),
      )
      .subscribe({
        next: (historial) => {
          this.historial = historial;
          this.cargando = false;
          this.cargo.emit(historial);
        },
        error: () => (this.cargando = false),
      });

    this.formulario.valueChanges.pipe(takeUntil(this.destroy$)).subscribe(() => this.buscar$.next());

    this.buscar$.next();
  }

  ngOnChanges(changes: SimpleChanges): void {
    const cambioElVehiculo = !!changes['idVehiculo'] && !changes['idVehiculo'].firstChange;
    if (cambioElVehiculo) {
      this.buscar$.next();
    }
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  get tituloCosto(): string {
    const anio = this.historial?.anioCosto ?? new Date().getFullYear();
    const esElAnioActual = anio === new Date().getFullYear();
    return esElAnioActual ? 'Costo total en el año' : `Costo total ${anio}`;
  }

  private armarFiltro(): HistorialVehiculoFiltro {
    const valores = this.formulario.getRawValue();
    return {
      idVehiculo: this.idVehiculo,
      idCategoriaGasto: valores.idCategoriaGasto,
    };
  }
}
