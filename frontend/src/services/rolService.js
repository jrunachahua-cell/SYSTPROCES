import api from "./api";

const rolService = {

    //==============================
    // LISTAR ROLES
    //==============================

    async listar() {

        const response = await api.get("/roles");

        return response.data;

    }

};

export default rolService;