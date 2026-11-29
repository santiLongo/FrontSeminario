import {
  AfterContentInit,
  Component,
  OnDestroy,
  OnInit,
  ViewChild,
} from '@angular/core';
import {
  FormBuilder,
  FormControl,
  FormGroup,
  Validators,
} from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import {
  FormularioDataViaje,
  FormularioGetDataViaje,
} from '../models/formulario-data';
import { FormularioViajeHttpService } from '../services/http.service';
import { MatStepper } from '@angular/material/stepper';
import { AlertService } from 'lib-components';
import { Subject, switchMap, takeUntil, tap } from 'rxjs';
import { MapToAltaModel, MapToUpdateModel } from '../helpers/mappers';
import { Location } from '@angular/common';
import {
  comisionChoferValidator,
  SIN_COMISION,
  TIPO_COMISION_POR_DEFECTO,
} from '../helpers/comision-chofer';

@Component({
  standalone: false,
  selector: 'app-formulario-viaje',
  templateUrl: './formulario-viaje.html',
  styleUrl: './formulario-viaje.css',
})
export class FormularioViajeComponent
  implements OnInit, OnDestroy, AfterContentInit
{
  @ViewChild('stepper') stepper: MatStepper;
  idViaje: number;
  data: FormularioGetDataViaje;
  readonly: boolean = false;
  formulario: FormGroup;
  isLinear = true;
  loaded = false;

  private destroy$ = new Subject<void>();

  constructor(
    private route: ActivatedRoute,
    private httpService: FormularioViajeHttpService,
    private fb: FormBuilder,
    private alertService: AlertService,
    private location: Location,
  ) {
    this.idViaje = +this.route.snapshot.params['idViaje'];
  }

  ngOnInit(): void {
    this.setUpForm();
    //
    if (this.idViaje > 0) {
      this.readonly = this.route.snapshot.params['readonly'] === 'true';
      this.isLinear = false;
      this.httpService.get(this.idViaje).subscribe({
        next: (res) => {
          this.loaded = true;
          this.data = res;
          this.formulario.patchValue({
            ...this.data,
            idCamion: this.data.datosCamion.idCamion,
            datosDestino: this.data.datosDestino?.idDestino ?? null,
            datosProcedencias: this.data.datosProcedencias?.idProcedencia ?? null,
          });
          this.tipoComision.setValue(this.data.datosChofer.tipoComision ?? SIN_COMISION);
        },
        error: (error) => {
          this.alertService
            .error$('Error', error.message)
            .subscribe(() => this.salir());
        },
      });
    } else {
      this.loaded = true;
    }
  }

  ngAfterContentInit(): void {
    this.chofer.valueChanges
      .pipe(
        takeUntil(this.destroy$),
        switchMap((value) => {
          return this.httpService.getBuscoChofer(value);
        }),
        tap((res) => {
          this.datosChofer.patchValue(res);
        }),
      )
      .subscribe();
    //
    this.cliente.valueChanges
      .pipe(
        takeUntil(this.destroy$),
        switchMap((value) => {
          return this.httpService.getCuitCliente(value);
        }),
        tap((res) => {
          this.datosCliente.patchValue(res);
        }),
      )
      .subscribe();
    //
    this.camion.valueChanges
      .pipe(
        takeUntil(this.destroy$),
        switchMap((value) => {
          return this.httpService.getUltimoMantenimiento(value);
        }),
        tap((res) => {
          this.datosCamion.patchValue({
            ultimoMantenimiento: res.ultimoMantenimiento,
          });
        }),
      )
      .subscribe();
    //
    this.semi.valueChanges
      .pipe(
        takeUntil(this.destroy$),
        switchMap((value) => {
          return this.httpService.getUltimoMantenimiento(value);
        }),
        tap((res) => {
          this.datosCamion.patchValue({
            ultimoMantenimientoSemi: res.ultimoMantenimiento,
          });
        }),
      )
      .subscribe();
    //
    this.tipoComision.valueChanges
      .pipe(takeUntil(this.destroy$))
      .subscribe((tipo) => this.limpiarValorSinComision(tipo));
    //
    this.montoTotal.valueChanges
      .pipe(takeUntil(this.destroy$))
      .subscribe(() => this.calcularPrecioKm());
    //
    this.kilometros.valueChanges
      .pipe(takeUntil(this.destroy$))
      .subscribe(() => this.calcularPrecioKm());
    //
    this.precioKm.valueChanges
      .pipe(takeUntil(this.destroy$))
      .subscribe(() => this.calcularTotal());
  }

  private limpiarValorSinComision(tipo: string | null) {
    if (tipo === SIN_COMISION) {
      this.valorComision.setValue(null, { emitEvent: false });
    }
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  setUpForm() {
    this.formulario = this.fb.group({
      datosPrincipales: this.fb.group({
        idViaje: [],
        kilometros: [, { updateOn: 'blur' }],
        montoTotal: [, { validators: Validators.required, updateOn: 'blur' }],
        precioKm: [, { updateOn: 'blur' }],
        idMoneda: [, Validators.required],
        fechaPartida: [, Validators.required],
        fechaDescarga: [],
        carga: [],
        kilos: [],
      }),
      datosChofer: this.fb.group(
        {
          idChofer: [, { validators: Validators.required, updateOn: 'blur' }],
          nroRegistro: [],
          dni: [],
          tipoComision: [TIPO_COMISION_POR_DEFECTO],
          valorComision: [null],
          montoComision: [null],
        },
        { validators: comisionChoferValidator },
      ),
      datosCliente: this.fb.group({
        idCliente: [, { validators: Validators.required, updateOn: 'blur' }],
        cuit: [],
      }),
      datosCamion: this.fb.group({
        idCamion: [, { validators: Validators.required, updateOn: 'blur' }],
        ultimoMantenimiento: [],
        idSemi: [, { updateOn: 'blur' }],
        ultimoMantenimientoSemi: [],
      }),
      datosDestino: this.fb.control<number | null>(null, Validators.required),
      datosProcedencias: this.fb.control<number | null>(null, Validators.required),
    });
  }

  selectedIndexChange(value: number) {
    if (value === 2) {
      const values = this.formulario.getRawValue();
      this.formulario.patchValue(values);
    }
  }

  calcularPrecioKm() {
    const kilometros = this.kilometros.value;
    const montoTotal = this.montoTotal.value;

    const precioKm = montoTotal / kilometros;

    this.precioKm.setValue(precioKm);
  }

  calcularTotal() {
    const kilometros = this.kilometros.value;
    const precioKm = this.precioKm.value;

    const montoTotal = precioKm * kilometros;

    this.montoTotal.setValue(montoTotal);
  }

  salir() {
    this.location.back();
  }

  siguiente() {
    this.stepper.next();
  }

  anterior() {
    this.stepper.previous();
  }

  guardar() {
    this.formulario.markAllAsTouched();

    if (this.formulario.invalid) {
      this.alertService.error$('Algunos campos contienen errores').subscribe();
      return;
    }

    const data: FormularioDataViaje = this.formulario.getRawValue();

    const command = MapToUpdateModel(data);
    command.idViaje = this.idViaje;

    this.alertService
      .info$('Esta seguro?', 'Desea modificar el siguiente viaje?')
      .subscribe((i) => {
        if (i)
          [
            this.httpService.update(command).subscribe(() => {
              this.alertService
                .success$('Exito', 'Se actualizo el viaje con exito')
                .subscribe(() => {
                  this.salir();
                });
            }),
          ];
      });
  }

  alta() {
    this.formulario.markAllAsTouched();

    if (this.formulario.invalid) {
      this.alertService.error$('Algunos campos contienen errores').subscribe();
      return;
    }

    const data: FormularioDataViaje = this.formulario.getRawValue();

    const command = MapToAltaModel(data);

    this.alertService
      .info$('Esta seguro?', 'Desea confirmar el siguiente viaje?')
      .subscribe((i) => {
        if (i)
        {
          this.httpService.add(command).subscribe(() => this.salir())
        }
      });
  }

  get datosPrincipales() {
    return this.formulario.get('datosPrincipales') as FormGroup;
  }
  get datosChofer() {
    return this.formulario.get('datosChofer') as FormGroup;
  }
  get datosCliente() {
    return this.formulario.get('datosCliente') as FormGroup;
  }
  get datosCamion() {
    return this.formulario.get('datosCamion') as FormGroup;
  }

  get cliente() {
    return this.datosCliente.get('idCliente') as FormControl;
  }

  get chofer() {
    return this.datosChofer.get('idChofer') as FormControl;
  }

  get tipoComision() {
    return this.datosChofer.get('tipoComision') as FormControl;
  }

  get valorComision() {
    return this.datosChofer.get('valorComision') as FormControl;
  }

  get camion() {
    return this.datosCamion.get('idCamion') as FormControl;
  }

  get semi() {
    return this.datosCamion.get('idSemi') as FormControl;
  }

  get montoTotal() {
    return this.datosPrincipales.get('montoTotal') as FormControl;
  }

  get kilometros() {
    return this.datosPrincipales.get('kilometros') as FormControl;
  }

  get precioKm() {
    return this.datosPrincipales.get('precioKm') as FormControl;
  }
}
