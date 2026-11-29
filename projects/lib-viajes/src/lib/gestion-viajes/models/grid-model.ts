export interface GestionViajesGridModel {
    idViaje: number;
    fechaAlta: Date;
    nroViaje: string;
    cliente: string;
    chofer: string;
    idCamion: number;
    patenteCamion: string;
    idAcoplado?: number;
    patenteAcoplado: string;
    procedencia: string;
    destino: string;
    fechaPartida: Date;
    fechaDescarga: Date;
    kilometros: number;
    userName: string;
    userDateTime: Date;
}
