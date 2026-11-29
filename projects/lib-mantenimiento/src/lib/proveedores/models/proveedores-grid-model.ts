export interface ProveedoresGridModel {
  idProveedor: number;
  razonSocial: string;
  cuit: number;
  responsable: string;
  telefono: string;
  direccion: string;
  localidad: string;
  provincia: string;
  roles: string;
  activo: boolean;
}

export interface ProveedoresDeleteResponse {
  desactivado: boolean;
}
