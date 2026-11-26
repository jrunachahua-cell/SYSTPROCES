import api from "./api";

const tipoServicioService = {

    // =====================================================
    // LISTAR TIPOS DE SERVICIO
    // =====================================================

    listar: async () => {

        const response = await api.get(
            "/tipos-servicio/"
        );

        return response.data;
    }

};

export default tipoServicioService;