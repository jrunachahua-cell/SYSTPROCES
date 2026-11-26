
import { useEffect, useState } from "react";

import ReporteHeader
    from "../../components/reportes/ReporteHeader";

import ReporteBajaNomina
    from "../../components/reportes/ReporteBajaNomina";

import ReporteTarjetaTUC
    from "../../components/reportes/ReporteTarjetaTUC";

import useReportes
    from "../../hooks/useReportes";

import bajaNominaService
    from "../../services/bajaNominaService";

import reporteService
    from "../../services/reporteService";

import condicionTarjetaService
    from "../../services/condicionTarjetaService";

import "../../styles/reportes/ReportesPage.css";


function ReportesPage() {

    // =====================================================
    // HOOK DE REPORTES
    // =====================================================

    const {
        reporteBajaNomina,
        loadingReporteBajaNomina,
        errorReporteBajaNomina,
        cargarReporteBajaNomina,
        limpiarReporteBajaNomina,

        exportarReporteBajaNomina,
        exportandoReporteBajaNomina,
        errorExportacionBajaNomina,

        reporteTarjetaTUC,
        loadingReporteTarjetaTUC,
        errorReporteTarjetaTUC,
        cargarReporteTarjetaTUC,
        limpiarReporteTarjetaTUC,
    } = useReportes();


    // =====================================================
    // CATÁLOGOS
    // =====================================================

    const [empresas, setEmpresas] = useState([]);
    const [usuarios, setUsuarios] = useState([]);
    const [condicionesTarjeta, setCondicionesTarjeta] =
        useState([]);


    // =====================================================
    // CARGAR CATÁLOGOS
    // =====================================================

    useEffect(() => {

        let activo = true;

        const cargarCatalogos = async () => {

            try {

                const [
                    listaEmpresas,
                    listaCondiciones,
                ] = await Promise.all([
                    bajaNominaService.listarEmpresas(),
                    condicionTarjetaService.listar(),
                ]);

                if (!activo) return;

                setEmpresas(
                    Array.isArray(listaEmpresas)
                        ? listaEmpresas
                        : []
                );

                setCondicionesTarjeta(
                    Array.isArray(listaCondiciones)
                        ? listaCondiciones
                        : []
                );

            } catch (error) {

                console.error(
                    "Error al cargar catálogos de reportes:",
                    error
                );

            }

        };

        cargarCatalogos();

        return () => {
            activo = false;
        };

    }, []);


    // =====================================================
    // BAJA DE NÓMINA
    // =====================================================

    const generarReporteBajaNomina = async (filtros = {}) => {

        try {

            await cargarReporteBajaNomina(filtros);

        } catch (error) {

            console.error(
                "Error al consultar el reporte de Baja de Nómina:",
                error
            );

        }

    };


    // =====================================================
    // LIMPIAR BAJA DE NÓMINA
    // =====================================================

    const limpiarFiltrosBajaNomina = () => {

        limpiarReporteBajaNomina();

    };


    // =====================================================
    // EXPORTAR BAJA DE NÓMINA
    // =====================================================

    const exportarBajaNomina = async (filtros, formato) => {

        try {

            await exportarReporteBajaNomina(
                filtros,
                formato
            );

        } catch (error) {

            console.error(
                `Error al exportar Baja de Nómina a ${formato}:`,
                error
            );

        }

    };


    // =====================================================
    // VER DETALLES BAJA DE NÓMINA
    // =====================================================

    const verDetallesBajaNomina = (row) => {

        console.log(
            "Detalle de Baja de Nómina:",
            row
        );

        // Aquí conectaremos el modal de detalles
        // cuando definamos qué campos debe mostrar.

    };


    // =====================================================
    // ESTADÍSTICAS GENERALES
    // =====================================================

    const total = reporteBajaNomina.length;

    const ejecutados = reporteBajaNomina.filter(
        (item) =>
            String(item.estado ?? "")
                .trim()
                .toLowerCase() === "ejecutado"
    ).length;

    const noEjecutados = reporteBajaNomina.filter(
        (item) =>
            String(item.estado ?? "")
                .trim()
                .toLowerCase() === "no ejecutado"
    ).length;


    // =====================================================
    // TARJETAS TUC
    // =====================================================

    const generarReporteTarjetaTUC = async (filtros) => {

        try {

            await cargarReporteTarjetaTUC(filtros);

        } catch (error) {

            console.error(
                "Error al consultar Tarjetas TUC:",
                error
            );

        }

    };


    const actualizarReporteTarjetaTUC = async (filtros) => {

        try {

            await cargarReporteTarjetaTUC(filtros);

        } catch (error) {

            console.error(
                "Error al actualizar Tarjetas TUC:",
                error
            );

        }

    };


    const exportarReporteTarjetaTUC = (
        filtros,
        formato
    ) => {

        return reporteService.exportarTarjetaTUC(
            filtros,
            formato
        );

    };


    // =====================================================
    // VISTA
    // =====================================================

    return (

        <main className="reportes-page">

            {/* =============================================
                ENCABEZADO GENERAL
            ============================================= */}

            <div className="reportes-page__header">

                <ReporteHeader
                    total={total}
                    completados={ejecutados}
                    enProceso={noEjecutados}
                />

            </div>


            {/* =============================================
                REPORTE BAJA DE NÓMINA
            ============================================= */}

            <section
                className="reportes-page__section"
                aria-label="Reporte de Baja de Nómina"
            >

                <ReporteBajaNomina
                    datos={reporteBajaNomina}
                    loading={loadingReporteBajaNomina}
                    error={errorReporteBajaNomina}
                    exportando={exportandoReporteBajaNomina}
                    errorExportacion={errorExportacionBajaNomina}
                    empresas={empresas}
                    usuarios={usuarios}
                    onConsultar={generarReporteBajaNomina}
                    onLimpiar={limpiarFiltrosBajaNomina}
                    onExportar={exportarBajaNomina}
                    onVerDetalles={verDetallesBajaNomina}
                />

            </section>


            {/* =============================================
                REPORTE TARJETAS TUC
            ============================================= */}

            <section
                className="reportes-page__section"
                aria-label="Reporte de Tarjetas TUC"
            >

                <ReporteTarjetaTUC
                    datos={reporteTarjetaTUC}
                    condiciones={condicionesTarjeta}
                    loading={loadingReporteTarjetaTUC}
                    error={errorReporteTarjetaTUC}
                    onGenerar={generarReporteTarjetaTUC}
                    onLimpiar={limpiarReporteTarjetaTUC}
                    onRefresh={actualizarReporteTarjetaTUC}
                    onExportar={exportarReporteTarjetaTUC}
                />

            </section>

        </main>

    );

}

export default ReportesPage;
