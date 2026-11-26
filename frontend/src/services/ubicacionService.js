import api from "./api";

const ubicacionService = {

    // =====================================================
    // LISTAR DEPARTAMENTOS
    // =====================================================

    async listarDepartamentos() {

        const response = await api.get(
            "/ubicacion/departamentos"
        );

        return response.data;

    },


    // =====================================================
    // LISTAR PROVINCIAS
    // =====================================================

    async listarProvincias(idDepartamento) {

        const response = await api.get(
            `/ubicacion/provincias/${idDepartamento}`
        );

        return response.data;

    },


    // =====================================================
    // LISTAR DISTRITOS
    // =====================================================

    async listarDistritos(idProvincia) {

        const response = await api.get(
            `/ubicacion/distritos/${idProvincia}`
        );

        return response.data;

    },


    // =====================================================
    // OBTENER UBICACIÓN POR DISTRITO
    // =====================================================

    async obtenerPorDistrito(idDistrito) {

        const response = await api.get(
            `/ubicacion/distrito/${idDistrito}`
        );

        return response.data;

    }

};

export default ubicacionService;