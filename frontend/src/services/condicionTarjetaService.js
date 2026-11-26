import api from "./api";

const condicionTarjetaService = {

    // =====================================================
    // LISTAR CONDICIONES DE TARJETA
    // =====================================================

    listar: async () => {

        const response = await api.get(
            "/condiciones-tarjeta/"
        );

        return response.data;
    }

};

export default condicionTarjetaService;