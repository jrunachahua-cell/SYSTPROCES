
import api from "./api";

const padronPrivadoService = {
    // =========================================
    // PADRONES PRIVADOS
    // =========================================

    async listar() {
        const response = await api.get("/padrones-privados/");
        return response.data;
    },

    async obtener(idPadron) {
        const response = await api.get(
            `/padrones-privados/${idPadron}`
        );

        return response.data;
    },

    async crear(datos) {
        const response = await api.post(
            "/padrones-privados/",
            datos
        );

        return response.data;
    },

    async actualizar(idPadron, datos) {
        const response = await api.patch(
            `/padrones-privados/${idPadron}`,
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

export default padronPrivadoService;
