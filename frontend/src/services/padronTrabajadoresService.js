
import api from "./api";

const padronTrabajadoresService = {
    // =========================================
    // PADRONES TRABAJADORES
    // =========================================

    async listar() {
        const response = await api.get("/padrones-trabajadores/");
        return response.data;
    },

    async obtener(idPadron) {
        const response = await api.get(
            `/padrones-trabajadores/${idPadron}`
        );

        return response.data;
    },

    async crear(datos) {
        const response = await api.post(
            "/padrones-trabajadores/",
            datos
        );

        return response.data;
    },

    async actualizar(idPadron, datos) {
        const response = await api.patch(
            `/padrones-trabajadores/${idPadron}`,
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

export default padronTrabajadoresService;
