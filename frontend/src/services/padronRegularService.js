
import api from "./api";

const padronRegularService = {
    // =========================================
    // PADRONES REGULARES
    // =========================================

    async listar() {
        const response = await api.get("/padrones-regulares/");
        return response.data;
    },

    async obtener(idPadron) {
        const response = await api.get(
            `/padrones-regulares/${idPadron}`
        );

        return response.data;
    },

    async crear(datos) {
        const response = await api.post(
            "/padrones-regulares/",
            datos
        );

        return response.data;
    },

    async actualizar(idPadron, datos) {
        const response = await api.patch(
            `/padrones-regulares/${idPadron}`,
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

export default padronRegularService;
