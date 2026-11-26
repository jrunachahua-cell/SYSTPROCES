
import api from "./api";

const padronTuristicoService = {
    // =========================================
    // PADRONES TURÍSTICOS
    // =========================================

    async listar(soloActivos = false) {
        const response = await api.get("/padrones-turisticos/", {
            params: { solo_activos: soloActivos }
        });

        return response.data;
    },

    async obtener(idPadron) {
        const response = await api.get(
            `/padrones-turisticos/${idPadron}`
        );

        return response.data;
    },

    async crear(datos) {
        const response = await api.post(
            "/padrones-turisticos/",
            datos
        );

        return response.data;
    },

    async actualizar(idPadron, datos) {
        const response = await api.patch(
            `/padrones-turisticos/${idPadron}`,
            datos
        );

        return response.data;
    },

    // =========================================
    // EMPRESAS
    // =========================================

    async listarEmpresas() {
        const response = await api.get("/empresas/");
        return response.data;
    },

    // =========================================
    // RUTAS TURÍSTICAS
    // =========================================

    async listarRutas() {
        const response = await api.get("/rutas-turisticas/");
        return response.data;
    }
};

export default padronTuristicoService;
