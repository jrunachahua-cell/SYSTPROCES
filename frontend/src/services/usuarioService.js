
import api from "./api";

// =====================================================
// CACHÉ COMPARTIDA DE USUARIOS
// =====================================================

let usuariosCache = null;
let solicitudUsuarios = null;
let versionUsuarios = 0;

const EVENTO_USUARIOS_ACTUALIZADOS =
    "usuarios:actualizados";

// =====================================================
// INVALIDAR CACHÉ Y NOTIFICAR
// =====================================================

function notificarUsuariosActualizados() {
    versionUsuarios += 1;
    usuariosCache = null;
    solicitudUsuarios = null;

    if (typeof window !== "undefined") {
        window.dispatchEvent(
            new Event(EVENTO_USUARIOS_ACTUALIZADOS)
        );
    }
}

const usuarioService = {

    // =====================================================
    // LISTAR
    // =====================================================

    async listar({ forzar = false } = {}) {

        if (!forzar && usuariosCache !== null) {
            return usuariosCache;
        }

        if (!forzar && solicitudUsuarios) {
            return solicitudUsuarios;
        }

        const versionSolicitud = versionUsuarios;

        const solicitud = api.get("/usuarios")
            .then((response) => {
                const datos = Array.isArray(response.data)
                    ? response.data
                    : [];

                // No guardar una respuesta antigua después
                // de una modificación.
                if (versionSolicitud === versionUsuarios) {
                    usuariosCache = datos;
                }

                return datos;
            })
            .finally(() => {
                if (solicitudUsuarios === solicitud) {
                    solicitudUsuarios = null;
                }
            });

        solicitudUsuarios = solicitud;

        return solicitud;
    },

    // =====================================================
    // OBTENER POR ID
    // =====================================================

    async obtener(id) {
        const response = await api.get(
            `/usuarios/${id}`
        );

        return response.data;
    },

    // =====================================================
    // CREAR
    // =====================================================

    async crear(datos) {
        const response = await api.post(
            "/usuarios",
            datos
        );

        notificarUsuariosActualizados();

        return response.data;
    },

    // =====================================================
    // ACTUALIZAR
    // =====================================================

    async actualizar(id, datos) {
        const response = await api.put(
            `/usuarios/${id}`,
            datos
        );

        notificarUsuariosActualizados();

        return response.data;
    },

    // =====================================================
    // CAMBIAR ESTADO
    // =====================================================

    async cambiarEstado(id, estado) {
        const response = await api.patch(
            `/usuarios/${id}/estado`,
            { estado }
        );

        notificarUsuariosActualizados();

        return response.data;
    },

    // =====================================================
    // CAMBIAR CONTRASEÑA
    // =====================================================

    async cambiarPassword(id, datos) {
        const response = await api.patch(
            `/usuarios/${id}/password`,
            datos
        );

        notificarUsuariosActualizados();

        return response.data;
    },

    // =====================================================
    // ELIMINACIÓN LÓGICA
    // =====================================================

    async eliminar(id) {
        const response = await api.delete(
            `/usuarios/${id}`
        );

        notificarUsuariosActualizados();

        return response.data;
    },

    // =====================================================
    // INVALIDAR CACHÉ MANUALMENTE
    // =====================================================

    invalidarCache() {
        notificarUsuariosActualizados();
    },

    // =====================================================
    // EVENTO PARA EL HOOK
    // =====================================================

    eventoActualizacion: EVENTO_USUARIOS_ACTUALIZADOS
};

export default usuarioService;
