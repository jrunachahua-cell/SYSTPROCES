
import {
    useCallback,
    useEffect,
    useState
} from "react";

// =====================================================
// MENSAJES
// =====================================================

export function obtenerMensajeError(error) {
    const detail = error?.response?.data?.detail;

    if (typeof detail === "string") {
        return detail;
    }

    if (Array.isArray(detail)) {
        return detail
            .map((item) => item?.msg || String(item))
            .filter(Boolean)
            .join(". ");
    }

    return (
        error?.response?.data?.mensaje ||
        error?.message ||
        "Ocurrió un error al procesar la solicitud."
    );
}

// =====================================================
// IDENTIFICADOR DEL PADRÓN
// =====================================================

export function obtenerIdPadron(padron) {
    return (
        padron?.id_padron ??
        padron?.IdPadron ??
        padron?.id_padron_privado ??
        padron?.id_padron_turistico ??
        padron?.id_padron_regular ??
        padron?.id_padron_trabajadores ??
        padron?.id_padron_autocolectivo ??
        null
    );
}

// =====================================================
// HOOK COMÚN DE PADRONES
// =====================================================

export default function usePadronComun(
    service,
    mensajeRegistro,
    mensajeActualizacion,
    cargarCatalogosAdicionales = null
) {
    const [padrones, setPadrones] = useState([]);
    const [empresas, setEmpresas] = useState([]);
    const [catalogosAdicionales, setCatalogosAdicionales] = useState({});

    const [padronSeleccionado, setPadronSeleccionado] = useState(null);
    const [modoFormulario, setModoFormulario] = useState(null);

    const [loading, setLoading] = useState(true);
    const [loadingDatos, setLoadingDatos] = useState(false);
    const [cargandoDetalle, setCargandoDetalle] = useState(false);
    const [procesando, setProcesando] = useState(false);

    const [error, setError] = useState("");
    const [mensaje, setMensaje] = useState("");

    // =========================================
    // LISTAR PADRONES
    // =========================================

    const cargarPadrones = useCallback(async () => {
        setLoading(true);
        setError("");

        try {
            const respuesta = await service.listar();
            const datos = Array.isArray(respuesta) ? respuesta : [];

            setPadrones(datos);
            return datos;
        } catch (err) {
            setPadrones([]);
            setError(obtenerMensajeError(err));
            throw err;
        } finally {
            setLoading(false);
        }
    }, [service]);

    // =========================================
    // CARGAR CATÁLOGOS
    // =========================================
    const cargarCatalogos = useCallback(async () => {
        setLoadingDatos(true);
        setError("");

        const errores = [];
        let empresasCargadas = [];
        let catalogosCargados = {};

        try {
            try {
                const resultado = await service.listarEmpresas();

                empresasCargadas = Array.isArray(resultado)
                    ? resultado
                    : [];

                setEmpresas(empresasCargadas);
            } catch (err) {
                setEmpresas([]);
                errores.push(
                    `Empresas: ${obtenerMensajeError(err)}`
                );
            }

            if (cargarCatalogosAdicionales) {
                try {
                    const adicionales =
                        await cargarCatalogosAdicionales();

                    catalogosCargados =
                        adicionales && typeof adicionales === "object"
                            ? adicionales
                            : {};

                    setCatalogosAdicionales(catalogosCargados);
                } catch (err) {
                    setCatalogosAdicionales({});
                    errores.push(obtenerMensajeError(err));
                }
            }

            if (errores.length > 0) {
                setError(errores.join(" "));
            }

            return {
                empresas: empresasCargadas,
                ...catalogosCargados
            };
        } finally {
            setLoadingDatos(false);
        }
    }, [service, cargarCatalogosAdicionales]);
    // =========================================
    // OBTENER DETALLE
    // =========================================

    const seleccionarPadron = useCallback(async (idPadron) => {
        if (!idPadron) {
            throw new Error("No se recibió un identificador de padrón válido.");
        }

        setCargandoDetalle(true);
        setError("");
        setMensaje("");

        try {
            const respuesta = await service.obtener(idPadron);

            setPadronSeleccionado(respuesta);
            return respuesta;
        } catch (err) {
            setError(obtenerMensajeError(err));
            throw err;
        } finally {
            setCargandoDetalle(false);
        }
    }, [service]);

    // =========================================
    // ABRIR FORMULARIO
    // =========================================

    const abrirCrear = useCallback(async () => {
        setError("");
        setMensaje("");
        setPadronSeleccionado(null);
        setModoFormulario("crear");

        await cargarCatalogos();
    }, [cargarCatalogos]);

    const abrirEditar = useCallback(async (padron) => {
        setError("");
        setMensaje("");

        const idPadron = obtenerIdPadron(padron);

        if (!idPadron) {
            throw new Error("No se pudo identificar el padrón seleccionado.");
        }

        try {
            const detalle = await seleccionarPadron(idPadron);

            setModoFormulario("editar");
            await cargarCatalogos();

            return detalle;
        } catch (err) {
            setModoFormulario(null);
            throw err;
        }
    }, [seleccionarPadron, cargarCatalogos]);

    // =========================================
    // CREAR
    // =========================================

    const crearPadron = useCallback(async (datos) => {
        setProcesando(true);
        setError("");
        setMensaje("");

        try {
            const respuesta = await service.crear(datos);

            await cargarPadrones();

            setPadronSeleccionado(
                respuesta?.padron || null
            );

            setModoFormulario(null);

            setMensaje(
                respuesta?.mensaje || mensajeRegistro
            );

            return respuesta;
        } catch (err) {
            setError(obtenerMensajeError(err));
            throw err;
        } finally {
            setProcesando(false);
        }
    }, [service, cargarPadrones, mensajeRegistro]);

    // =========================================
    // ACTUALIZAR
    // =========================================

    const actualizarPadron = useCallback(async (
        idPadron,
        datos
    ) => {
        setProcesando(true);
        setError("");
        setMensaje("");

        try {
            const respuesta = await service.actualizar(
                idPadron,
                datos
            );

            await cargarPadrones();

            const detalle = await service.obtener(idPadron);

            setPadronSeleccionado(detalle);
            setModoFormulario(null);

            setMensaje(
                respuesta?.mensaje || mensajeActualizacion
            );

            return respuesta;
        } catch (err) {
            setError(obtenerMensajeError(err));
            throw err;
        } finally {
            setProcesando(false);
        }
    }, [service, cargarPadrones, mensajeActualizacion]);

    // =========================================
    // CERRAR FORMULARIO / DETALLE
    // =========================================

    const cerrarFormulario = useCallback(() => {
        setModoFormulario(null);
        setError("");
    }, []);

    const limpiarSeleccion = useCallback(() => {
        setPadronSeleccionado(null);
        setModoFormulario(null);
        setError("");
        setMensaje("");
    }, []);

    // =========================================
    // CARGA INICIAL
    // =========================================

    useEffect(() => {
        cargarPadrones().catch(() => { });
    }, [cargarPadrones]);

    return {
        padrones,
        empresas,
        ...catalogosAdicionales,

        padronSeleccionado,
        modoFormulario,

        loading,
        loadingDatos,
        cargandoDetalle,
        procesando,

        error,
        mensaje,

        setPadrones,
        setEmpresas,
        setPadronSeleccionado,
        setModoFormulario,
        setError,
        setMensaje,

        cargarPadrones,
        cargarCatalogos,
        seleccionarPadron,

        abrirCrear,
        abrirEditar,
        cerrarFormulario,
        limpiarSeleccion,

        crearPadron,
        actualizarPadron
    };
}
