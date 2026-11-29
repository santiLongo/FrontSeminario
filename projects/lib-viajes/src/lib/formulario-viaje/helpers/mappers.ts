import { tipoComisionParaEnviar, valorComisionParaEnviar } from "./comision-chofer"
import { FormularioAddCommand } from "../models/formulario-add-command"
import { FormularioDataViaje } from "../models/formulario-data"
import { FormularioUpdateCommand } from "../models/formulario-update-command"

export const MapToAltaModel = (data: FormularioDataViaje): FormularioAddCommand => {
    return {
    cliente: data.datosCliente.idCliente,
    kilometros: data.datosPrincipales.kilometros,
    idLocalidadDestino: data.datosDestino,
    idLocalidadProcedencia: data.datosProcedencias,
    montoTotal: data.datosPrincipales.montoTotal,
    idMoneda: data.datosPrincipales.idMoneda,
    fechaPartida: data.datosPrincipales.fechaPartida,
    chofer: data.datosChofer.idChofer,
    camion: data.datosCamion.idCamion,
    semirremolque: data.datosCamion.idSemi,
    carga: data.datosPrincipales.carga,
    kilos: data.datosPrincipales.kilos,
    tipoComisionChofer: tipoComisionParaEnviar(data.datosChofer.tipoComision),
    valorComisionChofer: valorComisionParaEnviar(data.datosChofer.tipoComision, data.datosChofer.valorComision)
    }
}

export const MapToUpdateModel = (data: FormularioDataViaje): FormularioUpdateCommand => {
    return {
    idViaje: 0,
    kilometros: data.datosPrincipales.kilometros,
    idLocalidadDestino: data.datosDestino,
    idLocalidadProcedencia: data.datosProcedencias,
    montoTotal: data.datosPrincipales.montoTotal,
    fechaPartida: data.datosPrincipales.fechaPartida,
    chofer: data.datosChofer.idChofer,
    camion: data.datosCamion.idCamion,
    semirremolque: data.datosCamion.idSemi,
    carga: data.datosPrincipales.carga,
    kilos: data.datosPrincipales.kilos,
    tipoComisionChofer: tipoComisionParaEnviar(data.datosChofer.tipoComision),
    valorComisionChofer: valorComisionParaEnviar(data.datosChofer.tipoComision, data.datosChofer.valorComision)
    }
}
