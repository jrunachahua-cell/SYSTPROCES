
import api from "./api";

const reporteService = {
    // =====================================================
    // REPORTE BAJA DE NÓMINA
    // =====================================================
    async reporteBajaNomina(filtros = {}) {
        const parametros = {};

        if (filtros.fecha_desde) {
            parametros.fecha_desde = filtros.fecha_desde;
        }

        if (filtros.fecha_hasta) {
            parametros.fecha_hasta = filtros.fecha_hasta;
        }

        if (filtros.estado) {
            parametros.estado = filtros.estado;
        }

        if (filtros.id_empresa) {
            parametros.id_empresa = filtros.id_empresa;
        }

        if (filtros.id_usuario) {
            parametros.id_usuario = filtros.id_usuario;
        }

        const response = await api.get("/reportes/baja-nomina", {
            params: parametros
        });

        return response.data;
    },
    // =====================================================
    // EXPORTAR REPORTE DE BAJA DE NÓMINA
    // =====================================================

    async exportarReporteBajaNomina(filtros = {}, formato = "xlsx") {
        const parametros = {
            formato
        };

        if (filtros.fecha_desde) {
            parametros.fecha_desde = filtros.fecha_desde;
        }

        if (filtros.fecha_hasta) {
            parametros.fecha_hasta = filtros.fecha_hasta;
        }

        if (filtros.estado) {
            parametros.estado = filtros.estado;
        }

        if (filtros.id_empresa) {
            parametros.id_empresa = filtros.id_empresa;
        }

        if (filtros.id_usuario) {
            parametros.id_usuario = filtros.id_usuario;
        }

        const response = await api.get(
            "/reportes/baja-nomina/exportar",
            {
                params: parametros,
                responseType: "blob"
            }
        );

        const mimeType =
            formato === "pdf"
                ? "application/pdf"
                : "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";

        const blob = new Blob([response.data], {
            type: mimeType
        });

        const url = window.URL.createObjectURL(blob);
        const enlace = document.createElement("a");

        enlace.href = url;
        enlace.download =
            formato === "pdf"
                ? "reporte_baja_nomina.pdf"
                : "reporte_baja_nomina.xlsx";

        document.body.appendChild(enlace);
        enlace.click();
        enlace.remove();

        window.URL.revokeObjectURL(url);
    },
    // =====================================================
    // REPORTE TARJETAS TUC
    // =====================================================
    async reporteTarjetaTUC(filtros = {}) {
        const parametros = {};

        if (filtros.anio) {
            parametros.anio = filtros.anio;
        }

        if (filtros.id_condicion_tarjeta) {
            parametros.id_condicion_tarjeta =
                filtros.id_condicion_tarjeta;
        }

        const response = await api.get("/reportes/tarjeta-tuc", {
            params: parametros
        });

        return response.data;
    },

    // =====================================================
    // EXPORTAR REPORTE TARJETAS TUC
    // formato: xlsx | pdf
    // =====================================================
    async exportarTarjetaTUC(filtros = {}, formato = "xlsx") {
        const parametros = {
            formato
        };

        if (filtros.anio) {
            parametros.anio = filtros.anio;
        }

        if (filtros.id_condicion_tarjeta) {
            parametros.id_condicion_tarjeta =
                filtros.id_condicion_tarjeta;
        }

        const response = await api.get(
            "/reportes/tarjeta-tuc/exportar",
            {
                params: parametros,
                responseType: "blob"
            }
        );

        return response.data;
    }
};

export default reporteService;
