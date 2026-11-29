import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';
import { OpcionComisionChofer, TipoComisionChofer } from '../models/formulario-data';

const PORCENTAJE_MINIMO = 0;
const PORCENTAJE_MAXIMO = 100;
const MONTO_FIJO_MINIMO = 0;

export const SIN_COMISION: OpcionComisionChofer = 'SIN_COMISION';
export const TIPO_COMISION_POR_DEFECTO: OpcionComisionChofer = 'PORCENTAJE';

const estaVacio = (valor: unknown): boolean => valor === null || valor === undefined || valor === '';

export const comisionChoferValidator: ValidatorFn = (grupo: AbstractControl): ValidationErrors | null => {
  const tipo = grupo.get('tipoComision')?.value as OpcionComisionChofer | null;
  const valor = grupo.get('valorComision')?.value as number | null;

  if (tipo === SIN_COMISION) {
    return null;
  }

  if (estaVacio(tipo)) {
    return { comisionTipoRequerido: true };
  }

  if (estaVacio(valor)) {
    return { comisionValorRequerido: true };
  }

  const esPorcentaje = tipo === 'PORCENTAJE';
  if (esPorcentaje) {
    const fueraDeRango = valor! < PORCENTAJE_MINIMO || valor! > PORCENTAJE_MAXIMO;
    if (fueraDeRango) {
      return { comisionPorcentajeFueraDeRango: true };
    }
    return null;
  }

  const montoNegativo = valor! < MONTO_FIJO_MINIMO;
  if (montoNegativo) {
    return { comisionMontoNegativo: true };
  }

  return null;
};

export const calcularComisionEstimada = (
  tipo: OpcionComisionChofer | null,
  valor: number | null,
  montoViaje: number | null,
): number | null => {
  const faltanDatos = estaVacio(tipo) || estaVacio(valor) || tipo === SIN_COMISION;
  if (faltanDatos) {
    return null;
  }

  const esFijo = tipo === 'FIJO';
  if (esFijo) {
    return valor;
  }

  const monto = montoViaje ?? 0;
  const comisionSinRedondear = (monto * valor!) / 100;
  const comision = Math.round(comisionSinRedondear * 100) / 100;
  return comision;
};

export const tipoComisionParaEnviar = (tipo: OpcionComisionChofer | null): TipoComisionChofer | null => {
  const sinComision = estaVacio(tipo) || tipo === SIN_COMISION;
  if (sinComision) {
    return null;
  }
  return tipo as TipoComisionChofer;
};

export const valorComisionParaEnviar = (tipo: OpcionComisionChofer | null, valor: number | null): number | null => {
  const tipoEnviado = tipoComisionParaEnviar(tipo);
  if (tipoEnviado === null) {
    return null;
  }
  return valor;
};
