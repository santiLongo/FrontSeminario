import { ComboType } from 'lib-components';

export enum TipoGasto {
  Mantenimiento = 1,
  Otros = 2,
}

export enum TipoRenglon {
  Material = 1,
  ManoDeObra = 2,
  Trabajo = 3,
}

export const TIPOS_RENGLON: ComboType[] = [
  { numero: TipoRenglon.Material, descripcion: 'Material' },
  { numero: TipoRenglon.ManoDeObra, descripcion: 'Mano de obra' },
  { numero: TipoRenglon.Trabajo, descripcion: 'Trabajo' },
];

export const descripcionTipoRenglon = (tipo?: number | null): string => {
  const encontrado = TIPOS_RENGLON.find((t) => t.numero === tipo);
  return encontrado?.descripcion ?? '';
};

export const calcularImporte = (cantidad?: number | null, precioUnitario?: number | null): number => {
  const faltanDatos = cantidad == null || precioUnitario == null;
  if (faltanDatos) {
    return 0;
  }
  return cantidad * precioUnitario;
};

export interface GastoDetalleModel {
  idGastoDetalle?: number;
  descripcion: string;
  tipoRenglon: TipoRenglon;
  cantidad?: number | null;
  precioUnitario?: number | null;
  importe?: number;
}

export interface GastoModel {
  idGasto: number;
  fecha: string;
  idTipoGasto: TipoGasto;
  tipoGasto: string;
  idCategoriaGasto: number;
  categoria: string;
  titulo: string;
  idVehiculo?: number;
  vehiculo?: string;
  idProveedor?: number;
  proveedor?: string;
  observaciones?: string;
  kilometros?: number;
  detalles: GastoDetalleModel[];
  totalMateriales: number;
  totalManoDeObra: number;
  total: number;
  tieneFactura: boolean;
  motivoNoEliminable?: string;
  userName?: string;
  userDateTime?: string;
}

export interface UpsertGastoModel {
  idGasto?: number;
  fecha: Date;
  idCategoriaGasto: number;
  titulo: string;
  idVehiculo?: number | null;
  idProveedor?: number | null;
  observaciones?: string | null;
  kilometros?: number | null;
  confirmaKilometraje: boolean;
  detalles: GastoDetalleModel[];
}

export interface UpsertGastoResponse {
  idGasto?: number;
  requiereConfirmacion: boolean;
  advertencia?: string;
}

export interface UltimoKmModel {
  kilometros?: number;
  kmObligatorio: boolean;
}

export interface TotalGastosModel {
  total: number;
  cantidad: number;
}

export interface CategoriaGastoItem {
  idCategoriaGasto: number;
  idTipoGasto: TipoGasto;
  tipoGasto: string;
  descripcion: string;
  activa: boolean;
}
