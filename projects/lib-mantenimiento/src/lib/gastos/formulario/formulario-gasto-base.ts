import { Directive, OnDestroy, OnInit, ViewChild, inject } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { AlertService, ComboType } from 'lib-components';
import { HttpRef } from 'lib-servicios';
import { EMPTY, Observable, Subject, of, switchMap } from 'rxjs';
import {
  CategoriaGastoItem,
  GastoModel,
  TipoGasto,
  UpsertGastoModel,
  UpsertGastoResponse,
} from '../models/gasto-model';
import { GastosHttpService } from '../services/http.service';
import { GastoDetalleComponent } from '../dialogs/detalle/gasto-detalle';

/** Ruta de la grilla de gastos, a donde se vuelve al salir o guardar */
export const RUTA_GASTOS = ['/gastos', 'gestion-gastos'];

/**
 * Lo comun a las pantallas de alta/edicion de mantenimiento y de otros gastos: cabecera, categorias del tipo,
 * detalle, guardado (con la confirmacion de km) y "Guardar y cargar otro".
 * Cada formulario concreto define su tipo y sus campos propios.
 */
@Directive()
export abstract class FormularioGastoBase implements OnInit, OnDestroy {
  @ViewChild(GastoDetalleComponent, { static: true }) detalle: GastoDetalleComponent;

  protected abstract readonly tipo: TipoGasto;
  abstract readonly tituloAlta: string;

  idGasto?: number;
  formulario: FormGroup;
  opcionesCategoria: ComboType[] = [];
  ref: HttpRef = { loading: false };

  protected readonly fb = inject(FormBuilder);
  protected readonly alertService = inject(AlertService);
  protected readonly httpService = inject(GastosHttpService);
  protected readonly destroy$ = new Subject<void>();

  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private categorias: CategoriaGastoItem[] = [];

  /** Controles que agrega cada formulario a los comunes */
  protected abstract crearControlesPropios(): Record<string, unknown>;

  /** Datos propios que viajan en el command (por ejemplo, el km) */
  protected abstract armarDatosPropios(valores: any): Partial<UpsertGastoModel>;

  /** Se llama despues de crear el formulario, para engancharse a sus cambios */
  protected alIniciar(): void {}

  /** Se llama al cargar un gasto existente, para completar los campos propios */
  protected alCargarGasto(gasto: GastoModel): void {}

  /** Se llama despues de "Guardar y cargar otro", para limpiar lo propio */
  protected alPrepararOtro(): void {}

  ngOnInit(): void {
    const idGasto = Number(this.route.snapshot.params['idGasto']);
    this.idGasto = idGasto || undefined;
    this.formulario = this.fb.group({
      fecha: [new Date(), Validators.required],
      idCategoriaGasto: [null, Validators.required],
      titulo: [null, Validators.compose([Validators.required, Validators.maxLength(100)])],
      idVehiculo: [null],
      idProveedor: [null],
      observaciones: [null],
      ...this.crearControlesPropios(),
    });

    this.alIniciar();

    this.httpService.categorias().subscribe((categorias) => {
      this.categorias = categorias;
      this.armarOpcionesCategoria();
    });

    if (this.idGasto) {
      this.httpService.get(this.idGasto, this.ref).subscribe((gasto) => this.cargarGasto(gasto));
    }
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  get titulo(): string {
    return this.idGasto ? 'Modificar gasto' : this.tituloAlta;
  }

  get idVehiculo() {
    return this.formulario.get('idVehiculo') as FormControl;
  }

  salir() {
    this.router.navigate(RUTA_GASTOS);
  }

  guardar(cargarOtro: boolean) {
    this.formulario.markAllAsTouched();

    if (this.formulario.invalid) {
      this.alertService.error$('Algunos campos contienen errores').subscribe();
      return;
    }

    const errorDetalle = this.detalle.validar();
    if (errorDetalle) {
      this.alertService.error$(errorDetalle).subscribe();
      return;
    }

    const command = this.armarCommand();

    this.httpService
      .upsert(command, this.ref)
      .pipe(switchMap((respuesta) => this.confirmarKilometrajeSiHaceFalta(respuesta, command)))
      .subscribe(() => this.despuesDeGuardar(cargarOtro));
  }

  private armarCommand(): UpsertGastoModel {
    const valores = this.formulario.getRawValue();
    const renglones = this.detalle.detalles.map((d) => ({
      idGastoDetalle: d.idGastoDetalle,
      descripcion: d.descripcion,
      tipoRenglon: d.tipoRenglon,
      cantidad: d.cantidad ?? null,
      precioUnitario: d.precioUnitario ?? null,
    }));

    return {
      idGasto: this.idGasto,
      fecha: valores.fecha,
      idCategoriaGasto: valores.idCategoriaGasto,
      titulo: valores.titulo,
      idVehiculo: valores.idVehiculo,
      idProveedor: valores.idProveedor,
      observaciones: valores.observaciones,
      kilometros: null,
      confirmaKilometraje: false,
      detalles: renglones,
      ...this.armarDatosPropios(valores),
    };
  }

  private confirmarKilometrajeSiHaceFalta(respuesta: UpsertGastoResponse, command: UpsertGastoModel): Observable<UpsertGastoResponse> {
    if (!respuesta.requiereConfirmacion) {
      return of(respuesta);
    }

    const commandConfirmado: UpsertGastoModel = { ...command, confirmaKilometraje: true };
    return this.alertService.warning$(respuesta.advertencia ?? 'Revise el kilometraje', '¿Guardar igual?').pipe(
      switchMap((confirmo) => (confirmo ? this.httpService.upsert(commandConfirmado, this.ref) : EMPTY)),
    );
  }

  private despuesDeGuardar(cargarOtro: boolean) {
    if (!cargarOtro) {
      this.alertService.success$('Éxito', 'Se guardó el gasto').subscribe(() => this.salir());
      return;
    }

    this.prepararOtroGasto();
  }

  // "Guardar y cargar otro" mantiene fecha, categoria y proveedor para cargar rapido una tanda de gastos.
  private prepararOtroGasto() {
    const valores = this.formulario.getRawValue();
    this.idGasto = undefined;
    this.formulario.reset({
      fecha: valores.fecha,
      idCategoriaGasto: valores.idCategoriaGasto,
      idProveedor: valores.idProveedor,
    });
    this.detalle.limpiar();
    this.alPrepararOtro();
    this.armarOpcionesCategoria();
  }

  private cargarGasto(gasto: GastoModel) {
    this.formulario.patchValue({
      fecha: gasto.fecha,
      idCategoriaGasto: gasto.idCategoriaGasto,
      titulo: gasto.titulo,
      idVehiculo: gasto.idVehiculo ?? null,
      idProveedor: gasto.idProveedor ?? null,
      observaciones: gasto.observaciones ?? null,
    });
    this.detalle.cargar(gasto.detalles);
    this.alCargarGasto(gasto);
    this.armarOpcionesCategoria();
  }

  // Solo las categorias activas del tipo, salvo la que ya tiene el gasto (aunque se haya desactivado despues).
  private armarOpcionesCategoria() {
    const idActual = this.formulario.get('idCategoriaGasto')?.value;
    const delTipo = this.categorias.filter((c) => c.idTipoGasto === this.tipo);
    const visibles = delTipo.filter((c) => c.activa || c.idCategoriaGasto === idActual);
    this.opcionesCategoria = visibles.map((c) => ({
      numero: c.idCategoriaGasto,
      descripcion: c.descripcion,
    }));
  }
}
