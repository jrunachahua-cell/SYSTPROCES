
import api from "./api";

// =====================================================
// CACHÉ DE TARJETAS TUC
// =====================================================

let tarjetasCache = null;
let solicitudTarjetas = null;
let versionTarjetas = 0;

const EVENTO_TARJETAS_ACTUALIZADAS =
    "tarjetas-tuc:actualizadas";

// =====================================================
// INVALIDAR CACHÉ Y NOTIFICAR
// =====================================================

function notificarTarjetasActualizadas() {
    versionTarjetas += 1;
    tarjetasCache = null;
    solicitudTarjetas = null;

    if (typeof window !== "undefined") {
        window.dispatchEvent(
            new Event(EVENTO_TARJETAS_ACTUALIZADAS)
        );
    }
}

const tarjetaTucService = {

    // =====================================================
    // LISTAR TARJETAS
    // =====================================================

    async listar({ forzar = false } = {}) {

        if (!forzar && tarjetasCache !== null) {
            return tarjetasCache;
        }

        if (!forzar && solicitudTarjetas) {
            return solicitudTarjetas;
        }

        const versionSolicitud = ++versionTarjetas;

        const solicitud = api.get("/tarjetas-tuc")
            .then((response) => {
                const datos = Array.isArray(response.data)
                    ? response.data
                    : [];

                if (versionSolicitud === versionTarjetas) {
                    tarjetasCache = datos;
                }

                return datos;
            })
            .finally(() => {
                if (solicitudTarjetas === solicitud) {
                    solicitudTarjetas = null;
                }
            });

        solicitudTarjetas = solicitud;

        return solicitud;
    },

    // =====================================================
    // OBTENER POR ID
    // =====================================================

    async obtener(id) {
        const response = await api.get(
            `/tarjetas-tuc/${id}`
        );

        return response.data;
    },

    // =====================================================
    // CREAR
    // =====================================================

    async crear(datos) {
        const response = await api.post(
            "/tarjetas-tuc",
            datos
        );

        notificarTarjetasActualizadas();

        return response.data;
    },

    // =====================================================
    // ACTUALIZAR
    // =====================================================

    async actualizar(id, datos) {
        const response = await api.put(
            `/tarjetas-tuc/${id}`,
            datos
        );

        notificarTarjetasActualizadas();

        return response.data;
    },

    // =====================================================
    // INVALIDAR CACHÉ MANUALMENTE
    // =====================================================

    invalidarCache() {
        notificarTarjetasActualizadas();
    },

    // =====================================================
    // EVENTO PARA EL HOOK
    // =====================================================

    eventoActualizacion: EVENTO_TARJETAS_ACTUALIZADAS
};

export default tarjetaTucService;
