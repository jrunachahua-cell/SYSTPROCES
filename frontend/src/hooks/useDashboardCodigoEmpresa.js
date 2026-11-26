
import {
    useCallback,
    useEffect,
    useState
} from "react";

import dashboardService from "../services/dashboardService";

function obtenerMensajeError(error) {
    return (
        error.response?.data?.detail ||
        error.message ||
        "Ocurrió un error al consultar los códigos de empresa."
    );
}

function useDashboardCodigoEmpresa() {

    const [resumen, setResumen] = useState({
        total_codigos_activos: 0,
        tipos_servicio: []
    });

    const [detalle, setDetalle] = useState(null);
    const [tipoSeleccionado, setTipoSeleccionado] = useState(null);

    const [loading, setLoading] = useState(true);
    const [loadingDetalle, setLoadingDetalle] = useState(false);

    const [error, setError] = useState("");
    const [errorDetalle, setErrorDetalle] = useState("");

    // =========================================
    // CARGAR RESUMEN DE CÓDIGOS
    // =========================================

    const cargarResumen = useCallback(async () => {

        setLoading(true);
        setError("");

        try {

            const respuesta =
                await dashboardService.obtenerCodigosPorTipo();

            setResumen({
                total_codigos_activos:
                    respuesta.total_codigos_activos ?? 0,

                tipos_servicio:
                    respuesta.tipos_servicio ?? []
            });

        } catch (err) {

            setError(obtenerMensajeError(err));

        } finally {

            setLoading(false);

        }

    }, []);

    // =========================================
    // CARGAR DETALLE DE UN TIPO DE SERVICIO
    // =========================================

    const cargarDetalle = useCallback(async (tipo) => {

        if (!tipo?.id_tipo_servicio) {
            return;
        }

        setTipoSeleccionado(tipo);
        setDetalle(null);
        setErrorDetalle("");
        setLoadingDetalle(true);

        try {

            const respuesta =
                await dashboardService.obtenerDetalleCodigosPorTipo(
                    tipo.id_tipo_servicio
                );

            setDetalle(respuesta);

        } catch (err) {

            setErrorDetalle(obtenerMensajeError(err));

        } finally {

            setLoadingDetalle(false);

        }

    }, []);

    // =========================================
    // CERRAR DETALLE
    // =========================================

    const cerrarDetalle = useCallback(() => {

        setDetalle(null);
        setTipoSeleccionado(null);
        setErrorDetalle("");
        setLoadingDetalle(false);

    }, []);

    // =========================================
    // CARGA INICIAL
    // =========================================

    useEffect(() => {

        cargarResumen();

    }, [cargarResumen]);

    return {
        resumen,
        detalle,
        tipoSeleccionado,

        loading,
        loadingDetalle,

        error,
        errorDetalle,

        cargarResumen,
        cargarDetalle,
        cerrarDetalle
    };

}

export default useDashboardCodigoEmpresa;
