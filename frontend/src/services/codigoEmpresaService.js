
import api from "./api";
import empresaService from "./empresaService";

// =====================================================
// CACHÉ Y CONTROL DE SOLICITUDES
// =====================================================

const cache = {
    codigos: null,
    tiposServicio: null,
    condiciones: null
};

const solicitudes = {
    codigos: null,
    tiposServicio: null,
    condiciones: null
};

const versiones = {
    codigos: 0,
    tiposServicio: 0,
    condiciones: 0
};

const EVENTO_CODIGOS_ACTUALIZADOS =
    "codigo-empresa:actualizadas";

// =====================================================
// CONSULTA CON CACHÉ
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

    const versionSolicitud = ++versiones[clave];

    const solicitud = api.get(url)
        .then((response) => {
            const datos = Array.isArray(response.data)
                ? response.data
                : [];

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
// INVALIDAR LISTADO DE CÓDIGOS
// =====================================================

function notificarCodigosActualizados() {
    versiones.codigos += 1;
    cache.codigos = null;
    solicitudes.codigos = null;

    if (typeof window !== "undefined") {
        window.dispatchEvent(
            new Event(EVENTO_CODIGOS_ACTUALIZADOS)
        );
    }
}

const codigoEmpresaService = {

    // =====================================================
    // LISTAR CÓDIGOS DE EMPRESA
    // =====================================================

    async listar({ forzar = false } = {}) {
        return consultarLista(
            "codigos",
            "/codigo-empresa/",
            { forzar }
        );
    },

    // =====================================================
    // OBTENER POR ID
    // =====================================================

    async obtener(id) {
        const response = await api.get(
            `/codigo-empresa/${id}`
        );

        return response.data;
    },

    // =====================================================
    // CREAR
    // =====================================================

    async crear(datos) {
        const response = await api.post(
            "/codigo-empresa/",
            datos
        );

        notificarCodigosActualizados();

        return response.data;
    },

    // =====================================================
    // ACTUALIZAR
    // =====================================================

    async actualizar(id, datos) {
        const response = await api.put(
            `/codigo-empresa/${id}`,
            datos
        );

        notificarCodigosActualizados();

        return response.data;
    },

    // =====================================================
    // CAMBIAR ESTADO
    // =====================================================

    async cambiarEstado(id, estado) {
        const response = await api.patch(
            `/codigo-empresa/${id}/estado`,
            { estado }
        );

        notificarCodigosActualizados();

        return response.data;
    },

    // =====================================================
    // LISTAR EMPRESAS
    // Usa la caché compartida de Empresa.
    // =====================================================

    async listarEmpresas({ forzar = false } = {}) {
        return empresaService.listar({ forzar });
    },

    // =====================================================
    // LISTAR TIPOS DE SERVICIO
    // =====================================================

    async listarTiposServicio({ forzar = false } = {}) {
        return consultarLista(
            "tiposServicio",
            "/tipos-servicio/",
            { forzar }
        );
    },

    // =====================================================
    // LISTAR CONDICIONES
    // =====================================================

    async listarCondiciones({ forzar = false } = {}) {
        return consultarLista(
            "condiciones",
            "/condiciones/",
            { forzar }
        );
    },

    // =====================================================
    // INVALIDAR CACHÉ MANUALMENTE
    // =====================================================

    invalidarCache() {
        notificarCodigosActualizados();
    },

    // =====================================================
    // EVENTOS PARA EL HOOK
    // =====================================================

    eventoActualizacion: EVENTO_CODIGOS_ACTUALIZADOS
};

export default codigoEmpresaService;
