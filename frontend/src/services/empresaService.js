
import api from "./api";

// =====================================================
// CACHÉ COMPARTIDA DE EMPRESAS
// =====================================================

let empresasCache = null;
let solicitudEmpresas = null;
let versionCache = 0;

const EVENTO_EMPRESAS_ACTUALIZADAS =
    "empresas:actualizadas";

// =====================================================
// INVALIDAR CACHÉ Y NOTIFICAR A LOS COMPONENTES
// =====================================================

function notificarEmpresasActualizadas() {

    // Cambia la versión para invalidar solicitudes anteriores.
    versionCache += 1;

    empresasCache = null;
    solicitudEmpresas = null;

    window.dispatchEvent(
        new Event(EVENTO_EMPRESAS_ACTUALIZADAS)
    );
}

const empresaService = {

    // =====================================================
    // LISTAR EMPRESAS
    // Usa caché, salvo que se solicite actualización.
    // =====================================================

    async listar({ forzar = false } = {}) {

        // Devolver los datos almacenados si están disponibles.
        if (!forzar && empresasCache !== null) {
            return empresasCache;
        }

        // Reutilizar una solicitud en curso.
        if (!forzar && solicitudEmpresas) {
            return solicitudEmpresas;
        }

        // Capturar la versión al iniciar la consulta.
        const versionSolicitud = versionCache;

        const solicitud = api.get("/empresas/")
            .then((response) => {

                const datos = Array.isArray(response.data)
                    ? response.data
                    : [];

                // Guardar solo si no hubo modificaciones
                // mientras la petición estaba en curso.
                if (versionSolicitud === versionCache) {
                    empresasCache = datos;
                }

                return datos;
            })
            .finally(() => {

                // No borrar una solicitud más reciente.
                if (solicitudEmpresas === solicitud) {
                    solicitudEmpresas = null;
                }
            });

        solicitudEmpresas = solicitud;

        return solicitud;
    },

    // =====================================================
    // OBTENER EMPRESA POR ID
    // =====================================================

    async obtener(id) {

        const response = await api.get(
            `/empresas/${id}`
        );

        return response.data;
    },

    // =====================================================
    // CREAR EMPRESA
    // =====================================================

    async crear(datos) {

        const response = await api.post(
            "/empresas/",
            datos
        );

        notificarEmpresasActualizadas();

        return response.data;
    },

    // =====================================================
    // ACTUALIZAR EMPRESA
    // =====================================================

    async actualizar(id, datos) {

        const response = await api.put(
            `/empresas/${id}`,
            datos
        );

        notificarEmpresasActualizadas();

        return response.data;
    },

    // =====================================================
    // CARGA MASIVA DE EMPRESAS
    // =====================================================

    async cargarMasivo(archivo) {

        const formData = new FormData();

        formData.append(
            "archivo",
            archivo
        );

        const response = await api.post(
            "/empresas/importar-excel",
            formData,
            {
                headers: {
                    "Content-Type": "multipart/form-data"
                }
            }
        );

        notificarEmpresasActualizadas();

        return response.data;
    },

    // =====================================================
    // INVALIDAR CACHÉ MANUALMENTE
    // =====================================================

    invalidarCache() {

        notificarEmpresasActualizadas();
    },

    // =====================================================
    // EVENTO DE ACTUALIZACIÓN PARA EL HOOK
    // =====================================================

    eventoActualizacion:
        EVENTO_EMPRESAS_ACTUALIZADAS
};

export default empresaService;
