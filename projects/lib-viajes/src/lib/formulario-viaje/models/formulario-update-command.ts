import { TipoComisionChofer } from './formulario-data';

export interface FormularioUpdateCommand{
    idViaje: number;
    kilometros: number;
    idLocalidadDestino: number;
    idLocalidadProcedencia: number;
    montoTotal: number;
    fechaPartida: Date;
    chofer: number;
    camion: number;
    semirremolque: number;
    carga: string;
    kilos: number;
    tipoComisionChofer: TipoComisionChofer | null;
    valorComisionChofer: number | null;
}
