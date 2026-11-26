
import {
    useCallback,
    useEffect,
    useState
} from "react";

import dashboardService from "../services/dashboardService";

const resumenInicial = {
    usuarios_activos: 0,
    empresas_activas: 0,
    bajas_nomina: 0,
    codigos_empresa_activos: 0,
    padrones_vehiculares_activos: 0,
    tarjetas_tuc_registradas: 0
};

function useDashboardResumen() {

    const [resumen, setResumen] = useState(resumenInicial);

    const [loading, setLoading] = useState(true);

    const [error, setError] = useState("");

    // =========================================
    // CARGAR RESUMEN GENERAL
    // =========================================

    const cargarResumen = useCallback(async () => {

        try {

            setLoading(true);
            setError("");

            const data =
                await dashboardService.obtenerResumenGeneral();

            setResumen({
                usuarios_activos:
                    data.usuarios_activos ?? 0,

                empresas_activas:
                    data.empresas_activas ?? 0,

                bajas_nomina:
                    data.bajas_nomina ?? 0,

                codigos_empresa_activos:
                    data.codigos_empresa_activos ?? 0,

                padrones_vehiculares_activos:
                    data.padrones_vehiculares_activos ?? 0,

                tarjetas_tuc_registradas:
                    data.tarjetas_tuc_registradas ?? 0
            });

        } catch (err) {

            console.error(
                "Error cargando resumen del dashboard:",
                err
            );

            setError(
                err.response?.data?.detail ||
                "No se pudo cargar el resumen del dashboard."
            );

        } finally {

            setLoading(false);

        }

    }, []);

    // =========================================
    // CARGA INICIAL
    // =========================================

    useEffect(() => {

        cargarResumen();

    }, [cargarResumen]);

    // =========================================
    // RETORNO
    // =========================================

    return {
        resumen,
        loading,
        error,
        cargarResumen
    };

}

export default useDashboardResumen;
