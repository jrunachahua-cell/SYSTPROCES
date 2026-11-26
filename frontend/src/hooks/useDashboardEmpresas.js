
import {
    useCallback,
    useEffect,
    useState
} from "react";

import dashboardService from "../services/dashboardService";

function useDashboardEmpresas() {

    // =========================================
    // ESTADO DEL GRÁFICO
    // =========================================

    const [resumen, setResumen] = useState({
        total_empresas_activas: 0,
        provincias: []
    });

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // =========================================
    // ESTADO DEL MODAL
    // =========================================

    const [detalle, setDetalle] = useState(null);
    const [modalAbierto, setModalAbierto] = useState(false);
    const [loadingDetalle, setLoadingDetalle] = useState(false);
    const [errorDetalle, setErrorDetalle] = useState("");

    // =========================================
    // CARGAR RESUMEN
    // =========================================

    const cargarEmpresasActivas = useCallback(async () => {

        try {
            setLoading(true);
            setError("");

            const data =
                await dashboardService.obtenerEmpresasActivas();

            setResumen({
                total_empresas_activas:
                    data.total_empresas_activas ?? 0,

                provincias:
                    Array.isArray(data.provincias)
                        ? data.provincias
                        : []
            });

        } catch (err) {

            console.error(
                "Error cargando empresas activas:",
                err
            );

            setError(
                err.response?.data?.detail ||
                "No se pudo cargar la información de empresas activas."
            );

        } finally {
            setLoading(false);
        }

    }, []);

    // =========================================
    // CARGAR DETALLE POR PROVINCIA
    // =========================================

    const seleccionarProvincia = useCallback(
        async (idProvincia) => {

            if (
                idProvincia == null ||
                !Number.isInteger(Number(idProvincia)) ||
                Number(idProvincia) <= 0
            ) {
                return;
            }

            try {
                setModalAbierto(true);
                setDetalle(null);
                setErrorDetalle("");
                setLoadingDetalle(true);

                const data =
                    await dashboardService
                        .obtenerEmpresasActivasProvincia(
                            idProvincia
                        );

                setDetalle(data);

            } catch (err) {

                console.error(
                    "Error cargando empresas de la provincia:",
                    err
                );

                setErrorDetalle(
                    err.response?.data?.detail ||
                    "No se pudo cargar el detalle de empresas."
                );

            } finally {
                setLoadingDetalle(false);
            }

        },
        []
    );

    // =========================================
    // CERRAR MODAL
    // =========================================

    const cerrarModal = useCallback(() => {
        setModalAbierto(false);
        setDetalle(null);
        setErrorDetalle("");
    }, []);

    // =========================================
    // CARGA INICIAL
    // =========================================

    useEffect(() => {
        cargarEmpresasActivas();
    }, [cargarEmpresasActivas]);

    // =========================================
    // RETORNO
    // =========================================

    return {
        resumen,
        loading,
        error,
        cargarEmpresasActivas,

        detalle,
        modalAbierto,
        loadingDetalle,
        errorDetalle,
        seleccionarProvincia,
        cerrarModal
    };
}

export default useDashboardEmpresas;
