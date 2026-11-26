
import api from "./api";
import empresaService from "./empresaService";

// =====================================================
// CACHÉ COMPARTIDA
// =====================================================

const cache = {
    bajas: null,
    observados: null
};

const solicitudes = {
    bajas: null,
    observados: null
};

const versiones = {
    bajas: 0,
    observados: 0
};

const EVENTO_BAJAS_ACTUALIZADAS =
    "baja-nomina:actualizadas";

// =====================================================
// CONSULTA CON CACHÉ Y CONTROL DE VERSIONES
// =====================================================

async function consultarLista(
    clave,
    url,
    { forzar = false } = {}
) {
    if (!forzar && cache[clave] !== null) {
        return cache[clave];
    }

    if (!forzar && solicitudes[clave]) {
        return solicitudes[clave];
    }

    const versionSolicitud = versiones[clave];

    const solicitud = api.get(url)
        .then((response) => {
            const datos = Array.isArray(response.data)
                ? response.data
                : [];

            // No guardar resultados de solicitudes antiguas.
            if (versionSolicitud === versiones[clave]) {
                cache[clave] = datos;
            }

            return datos;
        })
        .finally(() => {
            if (solicitudes[clave] === solicitud) {
                solicitudes[clave] = null;
            }
        });

    solicitudes[clave] = solicitud;

    return solicitud;
}

// =====================================================
// INVALIDAR CACHÉ DE BAJAS
// =====================================================

function notificarBajasActualizadas() {
    versiones.bajas += 1;
    cache.bajas = null;
    solicitudes.bajas = null;

    if (typeof window !== "undefined") {
        window.dispatchEvent(
            new Event(EVENTO_BAJAS_ACTUALIZADAS)
        );
    }
}

const bajaNominaService = {

    // =====================================================
    // LISTAR BAJAS DE NÓMINA
    // =====================================================

    async listar({ forzar = false } = {}) {
        return consultarLista(
            "bajas",
            "/baja-nomina/",
            { forzar }
        );
    },

    // =====================================================
    // OBTENER POR ID
    // =====================================================

    async obtener(id) {
        const response = await api.get(
            `/baja-nomina/${id}`
        );

        return response.data;
    },

    // =====================================================
    // CREAR
    // =====================================================

    async crear(datos) {
        const response = await api.post(
            "/baja-nomina/",
            datos
        );

        notificarBajasActualizadas();

        return response.data;
    },

    // =====================================================
    // ACTUALIZAR
    // =====================================================

    async actualizar(id, datos) {
        const response = await api.put(
            `/baja-nomina/${id}`,
            datos
        );

        notificarBajasActualizadas();

        return response.data;
    },

    // =====================================================
    // LISTAR EMPRESAS
    // Reutiliza la caché compartida de empresaService.
    // =====================================================

    async listarEmpresas({ forzar = false } = {}) {
        return empresaService.listar({ forzar });
    },

    // =====================================================
    // LISTAR OBSERVADOS
    // =====================================================

    async listarObservados({ forzar = false } = {}) {
        return consultarLista(
            "observados",
            "/baja-nomina/observados",
            { forzar }
        );
    },

    // =====================================================
    // PROCESAR BAJA DE NÓMINA
    // =====================================================

    async procesar(id, idObservado) {
        const response = await api.post(
            `/baja-nomina/${id}/procesar`,
            {
                id_observado: Number(idObservado)
            }
        );

        notificarBajasActualizadas();

        return response.data;
    },

    // =====================================================
    // COMPLETAR PROCESO
    // =====================================================

    async completar(id, numeroRecepcion) {
        const response = await api.post(
            `/baja-nomina/${id}/completar`,
            {
                numero_recepcion: numeroRecepcion
            }
        );

        notificarBajasActualizadas();

        return response.data;
    },

    // =====================================================
    // INVALIDAR CACHÉ MANUALMENTE
    // =====================================================

    invalidarCache() {
        notificarBajasActualizadas();
    },

    // =====================================================
    // EVENTO PARA EL HOOK
    // =====================================================

    eventoActualizacion: EVENTO_BAJAS_ACTUALIZADAS
};

export default bajaNominaService;
