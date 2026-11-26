
import { useCallback, useEffect, useState } from "react";
import dashboardService from "../services/dashboardService";

export const useDashboardTarjetasTUC = () => {
    const [resumen, setResumen] = useState(null);
    const [errores, setErrores] = useState([]);

    const [detalle, setDetalle] = useState(null);

    const [loading, setLoading] = useState(true);
    const [loadingDetalle, setLoadingDetalle] = useState(false);

    const [error, setError] = useState("");
    const [errorDetalle, setErrorDetalle] = useState("");

    const cargarDatos = useCallback(async () => {
        try {
            setLoading(true);
            setError("");

            const [resumenData, erroresData] = await Promise.all([
                dashboardService.obtenerResumenTarjetasTUC(),
                dashboardService.obtenerErroresImpresionTUC()
            ]);

            setResumen(resumenData);
            setErrores(erroresData.errores || []);

        } catch (err) {
            console.error("Error al cargar dashboard TUC:", err);

            setError(
                err.response?.data?.detail ||
                "No se pudo cargar la información de tarjetas TUC."
            );
        } finally {
            setLoading(false);
        }
    }, []);

    const cargarDetalle = async (idTipoError) => {
        try {
            setLoadingDetalle(true);
            setErrorDetalle("");
            setDetalle(null);

            const data = await dashboardService.obtenerDetalleTarjetasTUC(
                idTipoError
            );

            setDetalle(data);

        } catch (err) {
            console.error("Error al cargar detalle TUC:", err);

            setErrorDetalle(
                err.response?.data?.detail ||
                "No se pudo cargar el detalle de las tarjetas."
            );
        } finally {
            setLoadingDetalle(false);
        }
    };

    const cerrarDetalle = () => {
        setDetalle(null);
        setErrorDetalle("");
    };

    useEffect(() => {
        cargarDatos();
    }, [cargarDatos]);

    return {
        resumen,
        errores,
        detalle,

        loading,
        loadingDetalle,

        error,
        errorDetalle,

        cargarDatos,
        cargarDetalle,
        cerrarDetalle
    };
};
