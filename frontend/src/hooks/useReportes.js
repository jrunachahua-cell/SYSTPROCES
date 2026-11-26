
import { useCallback, useState } from "react";
import reporteService from "../services/reporteService";

function useReportes() {
    // =====================================================
    // BAJA DE NÓMINA
    // =====================================================
    const [reporteBajaNomina, setReporteBajaNomina] = useState([]);
    const [loadingReporteBajaNomina, setLoadingReporteBajaNomina] =
        useState(false);
    const [errorReporteBajaNomina, setErrorReporteBajaNomina] =
        useState(null);

    // =====================================================
    // TARJETAS TUC
    // =====================================================
    const [reporteTarjetaTUC, setReporteTarjetaTUC] = useState([]);
    const [loadingReporteTarjetaTUC, setLoadingReporteTarjetaTUC] =
        useState(false);
    const [errorReporteTarjetaTUC, setErrorReporteTarjetaTUC] =
        useState(null);

    // =====================================================
    // CONSULTAR BAJA DE NÓMINA
    // =====================================================
    const cargarReporteBajaNomina = useCallback(async (filtros = {}) => {
        try {
            setLoadingReporteBajaNomina(true);
            setErrorReporteBajaNomina(null);

            const data = await reporteService.reporteBajaNomina(filtros);
            setReporteBajaNomina(data);

            return data;
        } catch (error) {
            const mensaje =
                error.response?.data?.detail ||
                "No se pudo cargar el reporte de baja de nómina.";

            setErrorReporteBajaNomina(mensaje);
            setReporteBajaNomina([]);

            throw error;
        } finally {
            setLoadingReporteBajaNomina(false);
        }
    }, []);

    // =====================================================
    // CONSULTAR TARJETAS TUC
    // =====================================================
    const cargarReporteTarjetaTUC = useCallback(async (filtros = {}) => {
        try {
            setLoadingReporteTarjetaTUC(true);
            setErrorReporteTarjetaTUC(null);

            const data = await reporteService.reporteTarjetaTUC(filtros);
            setReporteTarjetaTUC(data);

            return data;
        } catch (error) {
            const mensaje =
                error.response?.data?.detail ||
                "No se pudo cargar el reporte de Tarjetas TUC.";

            setErrorReporteTarjetaTUC(mensaje);
            setReporteTarjetaTUC([]);

            throw error;
        } finally {
            setLoadingReporteTarjetaTUC(false);
        }
    }, []);

    // =====================================================
    // LIMPIAR BAJA DE NÓMINA
    // =====================================================
    const limpiarReporteBajaNomina = useCallback(() => {
        setReporteBajaNomina([]);
        setErrorReporteBajaNomina(null);
    }, []);

    // =====================================================
    // LIMPIAR TARJETAS TUC
    // =====================================================
    const limpiarReporteTarjetaTUC = useCallback(() => {
        setReporteTarjetaTUC([]);
        setErrorReporteTarjetaTUC(null);
    }, []);

    return {
        reporteBajaNomina,
        loadingReporteBajaNomina,
        errorReporteBajaNomina,
        cargarReporteBajaNomina,
        limpiarReporteBajaNomina,

        reporteTarjetaTUC,
        loadingReporteTarjetaTUC,
        errorReporteTarjetaTUC,
        cargarReporteTarjetaTUC,
        limpiarReporteTarjetaTUC
    };
}

export default useReportes;
