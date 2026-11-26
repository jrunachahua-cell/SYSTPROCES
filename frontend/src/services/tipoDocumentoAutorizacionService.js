
import api from "./api";

const tipoDocumentoAutorizacionService = {

    async listar(incluirInactivos = false) {
        const response = await api.get(
            "/tipo-documento-autorizacion/",
            {
                params: {
                    incluir_inactivos: incluirInactivos
                }
            }
        );

        return response.data;
    },

    async obtenerPorId(id) {
        const response = await api.get(
            `/tipo-documento-autorizacion/${id}`
        );

        return response.data;
    }

};

export default tipoDocumentoAutorizacionService;
