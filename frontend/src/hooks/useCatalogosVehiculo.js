
import { useCallback, useEffect, useState } from "react";

import tipoPropiedadService from "../services/tipoPropiedadService";
import tipoDocumentoAutorizacionService from "../services/tipoDocumentoAutorizacionService";

export default function useCatalogosVehiculo() {

    const [tiposPropiedad, setTiposPropiedad] = useState([]);
    const [tiposDocumento, setTiposDocumento] = useState([]);

    const [cargandoCatalogos, setCargandoCatalogos] = useState(false);
    const [errorCatalogos, setErrorCatalogos] = useState("");

    const cargarCatalogos = useCallback(async () => {
        setCargandoCatalogos(true);
        setErrorCatalogos("");

        try {
            const [
                respuestaPropiedades,
                respuestaDocumentos
            ] = await Promise.all([
                tipoPropiedadService.listar(),
                tipoDocumentoAutorizacionService.listar()
            ]);

            setTiposPropiedad(
                Array.isArray(respuestaPropiedades)
                    ? respuestaPropiedades.filter(item => item.Estado === true)
                    : []
            );

            setTiposDocumento(
                Array.isArray(respuestaDocumentos)
                    ? respuestaDocumentos.filter(item => item.Estado === true)
                    : []
            );

        } catch (error) {
            setErrorCatalogos(
                error?.response?.data?.detail ||
                error?.response?.data?.mensaje ||
                error?.message ||
                "No se pudieron cargar los catálogos del vehículo."
            );

            throw error;

        } finally {
            setCargandoCatalogos(false);
        }
    }, []);

    useEffect(() => {
        cargarCatalogos().catch(() => { });
    }, [cargarCatalogos]);

    return {
        tiposPropiedad,
        tiposDocumento,
        cargandoCatalogos,
        errorCatalogos,
        cargarCatalogos
    };
}
