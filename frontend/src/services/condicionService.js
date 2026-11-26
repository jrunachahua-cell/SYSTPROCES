import api from "./api";

const condicionService = {

    listar: async () => {

        const response = await api.get(
            "/condiciones/"
        );

        return response.data;
    }

};

export default condicionService;