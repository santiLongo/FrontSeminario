export interface UpsertProveedorModel {
  idProveedor?: number;
  razonSocial: string;
  direccion: string;
  cuit: number;
  responsable: string;
  mail: string;
  telefono: string;
  codigoPostal: string;
  idLocalidad: number;
  activo: boolean;
  roles: number[];
}
