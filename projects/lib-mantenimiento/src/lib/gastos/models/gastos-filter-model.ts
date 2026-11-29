export interface GastosFilterModel {
  idTipoGasto?: number | null;
  idVehiculo?: number | null;
  idCategoriaGasto?: number | null;
  idProveedor?: number | null;
  fechaDesde?: Date | null;
  fechaHasta?: Date | null;
}
