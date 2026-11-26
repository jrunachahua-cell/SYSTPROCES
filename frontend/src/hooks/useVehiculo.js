
import { useCallback, useState } from "react";
import vehiculoService from "../services/vehiculoService";

// =====================================================
// MENSAJES
// =====================================================

const obtenerMensaje = (error) =>
    error?.mensajeUsuario ||
    error?.response?.data?.detail ||
    error?.response?.data?.mensaje ||
    error?.message ||
    "No se pudo completar la operación.";

// =====================================================
// NORMALIZAR TIPO DE PADRÓN
// =====================================================

const normalizarTipoPadron = (tipoPadron = "turistico") => {
    const tipo = String(tipoPadron)
        .trim()
        .toLowerCase()
        .replaceAll("_", "-")
        .replaceAll(" ", "-");

    const equivalencias = {
        turistico: "turistico",
        privado: "privado",
        "auto-colectivo": "auto-colectivo",
        autocolectivo: "auto-colectivo",
        regular: "regular",
        trabajadores: "trabajadores"
    };

    const resultado = equivalencias[tipo];

    if (!resultado) {
        throw new Error("El tipo de padrón no es válido.");
    }

    return resultado;
};

// =====================================================
// HOOK VEHÍCULOS
// =====================================================

export default function useVehiculo() {
    const [vehiculo, setVehiculo] = useState(null);
    const [historial, setHistorial] = useState([]);

    const [cargando, setCargando] = useState(false);
    const [cargandoHistorial, setCargandoHistorial] = useState(false);

    const [procesandoBaja, setProcesandoBaja] = useState(false);
    const [procesandoAsignacion, setProcesandoAsignacion] = useState(false);
    const [procesandoReasignacion, setProcesandoReasignacion] = useState(false);

    const [error, setError] = useState("");
    const [mensaje, setMensaje] = useState("");

    // =================================================
    // LIMPIAR ESTADO
    // =================================================

    const limpiar = useCallback(() => {
        setVehiculo(null);
        setHistorial([]);
        setError("");
        setMensaje("");

        setCargando(false);
        setCargandoHistorial(false);
        setProcesandoBaja(false);
        setProcesandoAsignacion(false);
        setProcesandoReasignacion(false);
    }, []);

    // =================================================
    // ACTUALIZAR BÚSQUEDA
    // =================================================

    const actualizarBusqueda = useCallback(async (placa) => {
        if (!placa) return null;

        try {
            const respuesta =
                await vehiculoService.buscarPorPlaca(placa);

            setVehiculo(respuesta);
            return respuesta;
        } catch {
            return null;
        }
    }, []);

    // =================================================
    // BUSCAR POR PLACA
    // =================================================

    const buscarPorPlaca = useCallback(async (placa) => {
        setCargando(true);
        setError("");
        setMensaje("");
        setVehiculo(null);
        setHistorial([]);

        try {
            const respuesta =
                await vehiculoService.buscarPorPlaca(placa);

            setVehiculo(respuesta);
            setMensaje(respuesta?.mensaje || "");

            return respuesta;
        } catch (err) {
            setError(obtenerMensaje(err));
            throw err;
        } finally {
            setCargando(false);
        }
    }, []);

    // =================================================
    // CONSULTAR HISTORIAL
    // =================================================

    const consultarHistorial = useCallback(async (placa) => {
        setCargandoHistorial(true);
        setError("");

        try {
            const respuesta =
                await vehiculoService.obtenerHistorialPorPlaca(placa);

            const movimientos = Array.isArray(respuesta?.historial)
                ? respuesta.historial
                : [];

            setHistorial(movimientos);

            return respuesta;
        } catch (err) {
            setError(obtenerMensaje(err));
            throw err;
        } finally {
            setCargandoHistorial(false);
        }
    }, []);

    // =================================================
    // REGISTRAR Y ASIGNAR VEHÍCULO NUEVO
    // =================================================

    const asignarVehiculo = useCallback(async (
        payload,
        tipoPadron = "turistico"
    ) => {
        setProcesandoAsignacion(true);
        setError("");
        setMensaje("");

        try {
            const tipo = normalizarTipoPadron(tipoPadron);

            const respuesta = await vehiculoService.asignar(
                payload,
                tipo
            );

            setMensaje(
                respuesta?.mensaje ||
                "El vehículo se registró y asignó correctamente."
            );

            const placa =
                respuesta?.placa ||
                payload?.vehiculo?.placa;

            await actualizarBusqueda(placa);

            return respuesta;
        } catch (err) {
            setError(obtenerMensaje(err));
            throw err;
        } finally {
            setProcesandoAsignacion(false);
        }
    }, [actualizarBusqueda]);

    // =================================================
    // ASIGNAR VEHÍCULO EXISTENTE / REASIGNAR
    // =================================================

    const asignarVehiculoExistente = useCallback(async (
        payload,
        tipoPadron = "turistico"
    ) => {
        setProcesandoReasignacion(true);
        setError("");
        setMensaje("");

        try {
            const tipo = normalizarTipoPadron(tipoPadron);

            const respuesta =
                await vehiculoService.asignarExistente(
                    payload,
                    tipo
                );

            setMensaje(
                respuesta?.mensaje ||
                "El vehículo existente se asignó correctamente al padrón."
            );

            const placa =
                respuesta?.placa ||
                payload?.vehiculo?.placa;

            await actualizarBusqueda(placa);

            return respuesta;
        } catch (err) {
            setError(obtenerMensaje(err));
            throw err;
        } finally {
            setProcesandoReasignacion(false);
        }
    }, [actualizarBusqueda]);

    // =================================================
    // DAR DE BAJA
    // =================================================

    const darDeBaja = useCallback(async (placa, observacion) => {
        setProcesandoBaja(true);
        setError("");
        setMensaje("");

        try {
            const respuesta =
                await vehiculoService.darDeBaja(placa, observacion);

            setMensaje(
                respuesta?.mensaje ||
                "La asignación se dio de baja correctamente."
            );

            await actualizarBusqueda(placa);

            try {
                const historialActualizado =
                    await vehiculoService.obtenerHistorialPorPlaca(placa);

                setHistorial(
                    Array.isArray(historialActualizado?.historial)
                        ? historialActualizado.historial
                        : []
                );
            } catch {
                // El historial puede consultarse nuevamente.
            }

            return respuesta;
        } catch (err) {
            setError(obtenerMensaje(err));
            throw err;
        } finally {
            setProcesandoBaja(false);
        }
    }, [actualizarBusqueda]);

    return {
        // Datos
        vehiculo,
        setVehiculo,
        historial,
        setHistorial,

        // Estados
        cargando,
        cargandoHistorial,
        procesandoBaja,
        procesandoAsignacion,
        procesandoReasignacion,

        // Mensajes
        error,
        setError,
        mensaje,
        setMensaje,

        // Operaciones
        buscarPorPlaca,
        consultarHistorial,
        darDeBaja,
        asignarVehiculo,
        asignarVehiculoExistente,
        actualizarBusqueda,
        limpiar,

        // Alias de compatibilidad
        buscarVehiculoPorPlaca: buscarPorPlaca,
        cargarHistorial: consultarHistorial
    };
}
