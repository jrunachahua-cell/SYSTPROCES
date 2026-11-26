
import api from "./api";

const tipoPropiedadService = {

    async listar(incluirInactivos = false) {
        const response = await api.get("/tipo-propiedad/", {
            params: {
                incluir_inactivos: incluirInactivos
            }
        });

        return response.data;
    },

    async obtenerPorId(id) {
        const response = await api.get(`/tipo-propiedad/${id}`);
        return response.data;
    }

};

export default tipoPropiedadService;
