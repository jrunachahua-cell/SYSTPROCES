
import api from "./api";

const PermisosService = {
    async obtenerMisPermisos() {
        const response = await api.get("/permisos/mios");
        return response.data;
    },
};

export default PermisosService;
