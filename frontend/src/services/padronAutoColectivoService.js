
import api from "./api";

const padronAutoColectivoService = {
    // =========================================
    // PADRONES AUTO COLECTIVO
    // =========================================

    async listar() {
        const response = await api.get("/padrones-autocolectivos/");
        return response.data;
    },

    async obtener(idPadron) {
        const response = await api.get(
            `/padrones-autocolectivos/${idPadron}`
        );

        return response.data;
    },

    async crear(datos) {
        const response = await api.post(
            "/padrones-autocolectivos/",
            datos
        );

        return response.data;
    },

    async actualizar(idPadron, datos) {
        const response = await api.patch(
            `/padrones-autocolectivos/${idPadron}`,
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
    }
};

export default padronAutoColectivoService;
