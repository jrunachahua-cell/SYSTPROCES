
import api from "./api";

// =====================================================
// NORMALIZACIÓN
// =====================================================

const normalizarPlaca = (placa) => {
    const valor = String(placa ?? "").trim().toUpperCase();

    if (!valor) {
        throw new Error("Debe ingresar una placa.");
    }

    return valor;
};

const normalizarTipoPadron = (tipoPadron) => {
    const tipo = String(tipoPadron ?? "turistico")
        .trim()
        .toLowerCase()
        .replaceAll("_", "-")
        .replaceAll(" ", "-");

    const tiposValidos = {
        turistico: "turistico",
        privado: "privado",
        "auto-colectivo": "auto-colectivo",
        autocolectivo: "auto-colectivo",
        regular: "regular",
        trabajadores: "trabajadores"
    };

    const tipoNormalizado = tiposValidos[tipo];

    if (!tipoNormalizado) {
        throw new Error("El tipo de padrón no es válido.");
    }

    return tipoNormalizado;
};

const obtenerRutaAsignacion = (tipoPadron, operacion) => {
    const tipo = normalizarTipoPadron(tipoPadron);

    return `/vehiculos/${tipo}/${operacion}`;
};

const obtenerMensajeError = (error) => {
    const detail = error?.response?.data?.detail;

    if (typeof detail === "string") {
        return detail;
    }

    if (Array.isArray(detail)) {
        return detail
            .map((item) => item.msg)
            .filter(Boolean)
            .join(", ");
    }

    return (
        error?.response?.data?.mensaje ||
        error?.response?.data?.message ||
        error?.message ||
        "Ocurrió un error al procesar la solicitud."
    );
};

const manejarError = (error) => {
    error.mensajeUsuario = obtenerMensajeError(error);
    throw error;
};

const normalizarAsignacion = (asignacion) => {
    if (!asignacion || typeof asignacion !== "object") {
        throw new Error("Debe ingresar los datos de la autorización.");
    }

    const obligatorios = [
        "id_tipo_propiedad",
        "titulo_habilitante",
        "fecha_expedicion",
        "fecha_vencimiento",
        "id_tipo_documento_autorizacion",
        "numero_autorizacion"
    ];

    for (const campo of obligatorios) {
        const valor = asignacion[campo];

        if (
            valor === undefined ||
            valor === null ||
            String(valor).trim() === ""
        ) {
            throw new Error(
                `El campo ${campo.replaceAll("_", " ")} es obligatorio.`
            );
        }
    }

    return {
        ...asignacion,
        id_tipo_propiedad: Number(asignacion.id_tipo_propiedad),
        id_tipo_documento_autorizacion: Number(
            asignacion.id_tipo_documento_autorizacion
        ),
        titulo_habilitante: String(
            asignacion.titulo_habilitante
        ).trim(),
        numero_autorizacion: String(
            asignacion.numero_autorizacion
        ).trim(),
        observacion_asignacion:
            String(asignacion.observacion_asignacion ?? "").trim() || null
    };
};

// =====================================================
// SERVICIO DE VEHÍCULOS
// =====================================================

const vehiculoService = {

    // =========================================
    // BUSCAR POR PLACA
    // =========================================

    async buscarPorPlaca(placa) {
        const placaNormalizada = normalizarPlaca(placa);

        try {
            const response = await api.get(
                `/vehiculos/buscar/${encodeURIComponent(placaNormalizada)}`
            );

            return response.data;
        } catch (error) {
            manejarError(error);
        }
    },

    // =========================================
    // HISTORIAL POR PLACA
    // =========================================

    async obtenerHistorialPorPlaca(placa) {
        const placaNormalizada = normalizarPlaca(placa);

        try {
            const response = await api.get(
                `/vehiculos/${encodeURIComponent(placaNormalizada)}/historial`
            );

            return response.data;
        } catch (error) {
            manejarError(error);
        }
    },

    // =========================================
    // REGISTRAR VEHÍCULO Y ASIGNAR
    // =========================================

    async asignar(payload, tipoPadron = "turistico") {
        if (!payload || !Number(payload.id_padron)) {
            throw new Error("No se recibió un identificador de padrón válido.");
        }

        if (!payload.vehiculo) {
            throw new Error("No se recibieron los datos del vehículo.");
        }

        const placa = normalizarPlaca(payload.vehiculo.placa);
        const asignacion = normalizarAsignacion(
            payload.vehiculo.asignacion
        );

        const datos = {
            id_padron: Number(payload.id_padron),
            vehiculo: {
                ...payload.vehiculo,
                placa,
                asignacion
            }
        };

        const ruta = obtenerRutaAsignacion(tipoPadron, "asignar");

        try {
            const response = await api.post(ruta, datos);
            return response.data;
        } catch (error) {
            manejarError(error);
        }
    },

    // =========================================
    // ASIGNAR VEHÍCULO EXISTENTE / REASIGNAR
    // =========================================

    async asignarExistente(payload, tipoPadron = "turistico") {
        if (!payload || !Number(payload.id_padron)) {
            throw new Error("No se recibió un identificador de padrón válido.");
        }

        if (!Number(payload.id_vehiculo)) {
            throw new Error("No se recibió un identificador de vehículo válido.");
        }

        const asignacion = normalizarAsignacion(payload.asignacion);

        const datos = {
            id_padron: Number(payload.id_padron),
            id_vehiculo: Number(payload.id_vehiculo),
            asignacion
        };

        if (payload.vehiculo) {
            datos.vehiculo = {
                ...payload.vehiculo,
                placa: normalizarPlaca(payload.vehiculo.placa)
            };
        }

        const ruta = obtenerRutaAsignacion(
            tipoPadron,
            "asignar-existente"
        );

        try {
            const response = await api.post(ruta, datos);
            return response.data;
        } catch (error) {
            manejarError(error);
        }
    },

    // =========================================
    // DAR DE BAJA
    // =========================================

    async darDeBaja(placa, observacion) {
        const placaNormalizada = normalizarPlaca(placa);
        const observacionNormalizada = String(observacion ?? "").trim();

        if (!observacionNormalizada) {
            throw new Error("Debe ingresar la observación de la baja.");
        }

        try {
            const response = await api.patch(
                `/vehiculos/${encodeURIComponent(placaNormalizada)}/baja`,
                {
                    observacion: observacionNormalizada
                }
            );

            return response.data;
        } catch (error) {
            manejarError(error);
        }
    }
};

export default vehiculoService;
