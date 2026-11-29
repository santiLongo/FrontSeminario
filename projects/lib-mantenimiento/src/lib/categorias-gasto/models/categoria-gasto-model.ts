export interface CategoriaGastoGridModel {
  idCategoriaGasto: number;
  idTipoGasto: number;
  tipoGasto: string;
  descripcion: string;
  gastos: number;
  activa: boolean;
  userName?: string;
  userDateTime?: string;
}

export interface CategoriaGastoFilterModel {
  idTipoGasto?: number | null;
  activa?: boolean | null;
}

export interface UpsertCategoriaGastoModel {
  idCategoriaGasto?: number;
  idTipoGasto: number;
  descripcion: string;
  activa: boolean;
}

export interface DeleteCategoriaGastoResponse {
  desactivada: boolean;
}
