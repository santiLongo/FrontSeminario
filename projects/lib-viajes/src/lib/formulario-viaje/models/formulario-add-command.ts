import { TipoComisionChofer } from './formulario-data';

export interface FormularioAddCommand{
    cliente: number;
    kilometros: number;
    idLocalidadDestino: number;
    idLocalidadProcedencia: number;
    montoTotal: number;
    idMoneda: number;
    fechaPartida: Date;
    chofer: number;
    camion: number;
    semirremolque: number;
    carga: string;
    kilos: number;
    tipoComisionChofer: TipoComisionChofer | null;
    valorComisionChofer: number | null;
}
