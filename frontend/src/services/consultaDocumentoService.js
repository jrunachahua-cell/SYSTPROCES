import api from "./api";

const consultaDocumentoService = {
    async consultarRUC(ruc) {
        const numero = String(ruc ?? "").replace(/\D/g, "");

        if (!/^\d{11}$/.test(numero)) {
            throw new Error("El RUC debe contener exactamente 11 dígitos.");
        }

        const response = await api.get(
            `/empresas/consulta/ruc/${numero}`
        );

        return response.data;
    },

    async consultarDNI(dni) {
        const numero = String(dni ?? "").replace(/\D/g, "");

        if (!/^\d{8}$/.test(numero)) {
            throw new Error("El DNI debe contener exactamente 8 dígitos.");
        }

        const response = await api.get(
            `/usuarios/consulta/dni/${numero}`
        );

        return response.data;
    }
};

export default consultaDocumentoService;