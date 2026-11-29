export interface GastosGridModel {
  idGasto: number;
  fecha: string;
  idVehiculo?: number;
  vehiculo?: string;
  idTipoGasto: number;
  tipoGasto: string;
  categoria: string;
  titulo: string;
  proveedor?: string;
  kilometros?: number;
  importe: number;
  userName?: string;
  userDateTime?: string;
}
