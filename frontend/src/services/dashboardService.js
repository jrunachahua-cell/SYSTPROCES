
import api from "./api";

const dashboardService = {

    // =========================================
    // ESTADO DEL SISTEMA
    // =========================================

    async obtenerEstadoSistema() {
        const response = await api.get(
            "/dashboard/estado-sistema"
        );

        return response.data;
    },

    // =========================================
    // RESUMEN GENERAL DEL DASHBOARD *
    // =========================================

    async obtenerResumenGeneral() {
        const response = await api.get(
            "/dashboard/resumen-general"
        );

        return response.data;
    },

    // =========================================
    // EMPRESAS ACTIVAS POR PROVINCIA
    // =========================================

    async obtenerEmpresasActivas() {
        const response = await api.get(
            "/dashboard/empresas-activas"
        );

        return response.data;
    },

    // =========================================
    // DETALLE POR PROVINCIA
    // =========================================

    async obtenerEmpresasActivasProvincia(idProvincia) {
        const response = await api.get(
            `/dashboard/empresas-activas/provincia/${idProvincia}`
        );

        return response.data;
    },
    // =========================================
    // CÓDIGOS ACTIVOS POR TIPO DE SERVICIO*
    // =========================================

    async obtenerCodigosPorTipo() {
        const response = await api.get(
            "/dashboard/codigos-por-tipo"
        );

        return response.data;
    },

    // =========================================
    // DETALLE DE CÓDIGOS POR TIPO DE SERVICIO
    // =========================================

    async obtenerDetalleCodigosPorTipo(idTipoServicio) {
        const response = await api.get(
            `/dashboard/codigos-por-tipo/${idTipoServicio}/detalle`
        );

        return response.data;
    },
    // =========================================
    // TARJETA TUC*
    // =========================================

    async obtenerResumenTarjetasTUC() {
        const response = await api.get("/dashboard/tarjetas-tuc/resumen");
        return response.data;
    },

    async obtenerErroresImpresionTUC() {
        const response = await api.get(
            "/dashboard/tarjetas-tuc/errores-impresion"
        );
        return response.data;
    },

    async obtenerDetalleTarjetasTUC(idTipoError) {
        const response = await api.get(
            `/dashboard/tarjetas-tuc/errores-impresion/${idTipoError}/detalle`
        );
        return response.data;
    },
    // =========================================
    // BAJAS DE NÓMINA - RESUMEN
    // =========================================

    async obtenerResumenBajasNomina(anio) {
        const response = await api.get(
            "/dashboard/bajas-nomina/resumen",
            {
                params: {
                    anio: anio || undefined
                }
            }
        );

        return response.data;
    },

    // =========================================
    // BAJAS DE NÓMINA - DETALLE POR CATEGORÍA
    // =========================================

    async obtenerDetalleBajasNomina(categoria, anio) {
        const response = await api.get(
            `/dashboard/bajas-nomina/${encodeURIComponent(categoria)}/detalle`,
            {
                params: {
                    anio: anio || undefined
                }
            }
        );

        return response.data;
    },

};

export default dashboardService;
