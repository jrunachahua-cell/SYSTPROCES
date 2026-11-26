import api from "./api";

const tipoErrorImpresionService = {

    // =====================================================
    // LISTAR TIPOS DE ERROR DE IMPRESIÓN
    // =====================================================

    listar: async () => {

        const response = await api.get(
            "/tipos-error-impresion/"
        );

        return response.data;
    }

};

export default tipoErrorImpresionService;