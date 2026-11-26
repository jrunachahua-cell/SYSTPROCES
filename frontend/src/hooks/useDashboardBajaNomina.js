import {
    useCallback,
    useEffect,
    useState
} from "react";

import dashboardService from "../services/dashboardService";

function useDashboardBajaNomina() {

    // =========================================
    // AÑO SELECCIONADO
    // =========================================

    const [anioSeleccionado, setAnioSeleccionado] = useState(
        new Date().getFullYear()
    );

    // =========================================
    // RESUMEN
    // =========================================

    const [resumen, setResumen] = useState({
        total: 0,
        ejecutados: 0,
        no_ejecutados: 0,
        en_proceso: 0
    });

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // =========================================
    // DETALLE
    // =========================================

    const [detalle, setDetalle] = useState([]);

    const [categoriaSeleccionada, setCategoriaSeleccionada] = useState(null);

    const [loadingDetalle, setLoadingDetalle] = useState(false);
    const [errorDetalle, setErrorDetalle] = useState("");

    // =========================================
    // CARGAR RESUMEN
    // =========================================

    const cargarResumen = useCallback(async () => {

        try {
            setLoading(true);
            setError("");

            const data = await dashboardService.obtenerResumenBajasNomina(
                anioSeleccionado
            );

            setResumen({
                total: Number(data.total || 0),
                ejecutados: Number(data.ejecutados || 0),
                no_ejecutados: Number(data.no_ejecutados || 0),
                en_proceso: Number(data.en_proceso || 0)
            });

        } catch (err) {

            console.error(
                "Error al obtener resumen de bajas de nómina:",
                err
            );

            setError(
                err.response?.data?.detail ||
                "No se pudo cargar el resumen de bajas de nómina."
            );

        } finally {
            setLoading(false);
        }

    }, [anioSeleccionado]);

    // =========================================
    // CARGAR DETALLE POR CATEGORÍA
    // =========================================

    const cargarDetalle = useCallback(async (categoria) => {

        try {
            setCategoriaSeleccionada(categoria);
            setDetalle([]);
            setErrorDetalle("");
            setLoadingDetalle(true);

            const data = await dashboardService.obtenerDetalleBajasNomina(
                categoria,
                anioSeleccionado
            );

            setDetalle(data.registros || []);

        } catch (err) {

            console.error(
                "Error al obtener detalle de bajas de nómina:",
                err
            );

            setErrorDetalle(
                err.response?.data?.detail ||
                "No se pudo cargar el detalle de las bajas de nómina."
            );

        } finally {
            setLoadingDetalle(false);
        }

    }, [anioSeleccionado]);

    // =========================================
    // CERRAR DETALLE
    // =========================================

    const cerrarDetalle = useCallback(() => {

        setCategoriaSeleccionada(null);
        setDetalle([]);
        setErrorDetalle("");

    }, []);

    // =========================================
    // CARGA INICIAL Y CAMBIO DE AÑO
    // =========================================

    useEffect(() => {

        cargarResumen();

        if (categoriaSeleccionada) {
            cargarDetalle(categoriaSeleccionada);
        }

    }, [
        anioSeleccionado,
        cargarResumen,
        cargarDetalle
    ]);

    // =========================================
    // RETORNO
    // =========================================

    return {
        resumen,
        loading,
        error,

        detalle,
        categoriaSeleccionada,
        loadingDetalle,
        errorDetalle,

        anioSeleccionado,
        setAnioSeleccionado,

        cargarResumen,
        cargarDetalle,
        cerrarDetalle
    };
}

export default useDashboardBajaNomina;