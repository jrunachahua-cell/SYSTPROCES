import React, { useMemo, useState } from "react";

import DataTable from "../../common/DataTable";
import DatePicker from "../../common/DatePicker";

import {
    FaCar,
    FaHistory,
    FaEye,
    FaChevronDown,
    FaChevronUp,
    FaExchangeAlt,
    FaTimesCircle,
    FaCheckCircle,
    FaFileAlt
} from "react-icons/fa";

import "../../../styles/padrones/vehiculos/resultadoBusquedaVehiculo.css";

// =====================================================
// FORMATEAR FECHAS
// =====================================================

const fecha = (valor) => {
    if (!valor) return "—";

    const texto = String(valor).slice(0, 10);
    const partes = texto.split("-");

    if (partes.length !== 3) return texto;

    return `${partes[2]}/${partes[1]}/${partes[0]}`;
};

// =====================================================
// NORMALIZAR FECHA PARA FILTROS
// =====================================================

const obtenerFechaISO = (valor) => {
    if (!valor) return "";

    return String(valor).slice(0, 10);
};

// =====================================================
// FORMATEAR VALORES
// =====================================================

const formatearValor = (valor) => {
    if (valor === null || valor === undefined || valor === "") {
        return "—";
    }

    if (typeof valor === "boolean") {
        return valor ? "Sí" : "No";
    }

    if (typeof valor === "object") {
        return JSON.stringify(valor);
    }

    return String(valor);
};

// =====================================================
// NORMALIZAR SNAPSHOT
// =====================================================

const normalizarSnapshot = (datos) => {
    if (!datos) return {};

    if (typeof datos === "object" && !Array.isArray(datos)) {
        return datos;
    }

    if (typeof datos === "string") {
        try {
            const resultado = JSON.parse(datos);

            if (
                resultado &&
                typeof resultado === "object" &&
                !Array.isArray(resultado)
            ) {
                return resultado;
            }

            return {};
        } catch {
            return {};
        }
    }

    return {};
};

// =====================================================
// CONVERTIR NOMBRE DE CAMPO A ETIQUETA
// =====================================================

const obtenerEtiqueta = (campo) => {
    const etiquetas = {
        placa: "Placa",
        anio_fabricacion: "Año de fabricación",
        anio_modificacion: "Año de modificación",
        numero_asientos: "Número de asientos",
        numero_pasajeros: "Número de pasajeros",
        observaciones: "Observaciones",
        observaciones_vehiculo: "Observaciones del vehículo",

        id_tipo_propiedad: "Tipo de propiedad",
        tipo_propiedad: "Tipo de propiedad",

        titulo_habilitante: "Título habilitante",
        fecha_expedicion: "Fecha de expedición",
        fecha_vencimiento: "Fecha de vencimiento",

        id_tipo_documento_autorizacion: "Tipo de documento",
        tipo_documento_autorizacion: "Tipo de documento",

        numero_autorizacion: "Número de autorización",
        numero_autorizacion_padron: "Número de autorización del padrón",

        codigo_nuevo: "Código del padrón",
        codigo_anterior: "Código anterior",

        fecha_inicio: "Fecha de inicio",
        fecha_fin: "Fecha de finalización",
        estado_asignacion: "Estado de asignación",
        observacion_asignacion: "Observación de asignación"
    };

    if (etiquetas[campo]) {
        return etiquetas[campo];
    }

    return String(campo)
        .replace(/_/g, " ")
        .replace(/\b\w/g, (letra) => letra.toUpperCase());
};

// =====================================================
// COMPONENTE DATO
// =====================================================

function Dato({ etiqueta, valor }) {
    return (
        <div className="resultado-vehiculo__dato">
            <span>{etiqueta}</span>
            <strong>{formatearValor(valor)}</strong>
        </div>
    );
}

// =====================================================
// SNAPSHOT ANTERIOR / NUEVO
// =====================================================

function PanelSnapshot({ titulo, datos, tipo }) {
    const snapshot = normalizarSnapshot(datos);
    const camposInternos = [
        "id_vehiculo",
        "id_padron",
        "id_asignacion",
        "id_tipo_propiedad",
        "id_tipo_documento_autorizacion"
    ];

    const entradas = Object.entries(snapshot).filter(
        ([campo, valor]) =>
            valor !== null &&
            valor !== undefined &&
            !camposInternos.includes(campo)
    );
    return (
        <div
            className={[
                "resultado-vehiculo__snapshot",
                `resultado-vehiculo__snapshot--${tipo}`
            ].join(" ")}
        >
            <h5>{titulo}</h5>

            {entradas.length === 0 ? (
                <p className="resultado-vehiculo__snapshot-vacio">
                    No hay datos disponibles.
                </p>
            ) : (
                <div className="resultado-vehiculo__snapshot-grid">
                    {entradas.map(([campo, valor]) => (
                        <Dato
                            key={campo}
                            etiqueta={obtenerEtiqueta(campo)}
                            valor={
                                campo.startsWith("fecha_")
                                    ? fecha(valor)
                                    : valor
                            }
                        />
                    ))}
                </div>
            )}
        </div>
    );
}

// =====================================================
// TIPO DE MOVIMIENTO
// =====================================================

function obtenerTipoMovimiento(tipo) {
    const texto = String(tipo || "").toUpperCase();

    if (texto.includes("BAJA")) {
        return {
            etiqueta: "BAJA",
            clase: "baja",
            icono: <FaTimesCircle />
        };
    }

    if (
        texto.includes("REASIGN") ||
        texto.includes("CAMBIO")
    ) {
        return {
            etiqueta: "REASIGNACIÓN",
            clase: "reasignacion",
            icono: <FaExchangeAlt />
        };
    }

    if (texto.includes("ASIGN")) {
        return {
            etiqueta: "ASIGNACIÓN",
            clase: "asignacion",
            icono: <FaCheckCircle />
        };
    }

    return {
        etiqueta: tipo || "MOVIMIENTO",
        clase: "otro",
        icono: <FaHistory />
    };
}

// =====================================================
// RESULTADO DE BÚSQUEDA
// =====================================================

function ResultadoBusquedaVehiculo({
    respuesta,
    placa,
    mostrarHistorial,
    historial = [],
    cargandoHistorial = false,
    onAsignar,
    onBaja,
    onHistorial
}) {
    const [fechaInicio, setFechaInicio] = useState("");
    const [fechaFin, setFechaFin] = useState("");
    const [movimientoSeleccionado, setMovimientoSeleccionado] =
        useState(null);

    const resultado = respuesta?.resultado;
    const vehiculo = respuesta?.vehiculo || {};
    const padron = respuesta?.padron || {};
    const asignacion = respuesta?.asignacion || {};

    const esOcupado = resultado === "VEHICULO_OCUPADO";
    const esHistorial = resultado === "HISTORIAL_ENCONTRADO";

    const nombreEstado = esOcupado
        ? "Asignación activa"
        : esHistorial
            ? "Disponible para reasignación"
            : "Vehículo encontrado";

    // =================================================
    // FILTRAR HISTORIAL POR FECHAS
    // =================================================

    const historialFiltrado = useMemo(() => {
        return historial.filter((movimiento) => {
            const fechaMovimiento = obtenerFechaISO(
                movimiento.fecha_movimiento
            );

            if (!fechaMovimiento) return false;

            if (
                fechaInicio &&
                fechaMovimiento < fechaInicio
            ) {
                return false;
            }

            if (
                fechaFin &&
                fechaMovimiento > fechaFin
            ) {
                return false;
            }

            return true;
        });
    }, [historial, fechaInicio, fechaFin]);

    // =================================================
    // COLUMNAS DE TABLA
    // =================================================

    const columnasHistorial = [
        {
            key: "tipo_movimiento",
            title: "Movimiento"
        },
        {
            key: "fecha_movimiento",
            title: "Fecha"
        },
        {
            key: "observacion",
            title: "Observación"
        },
        {
            key: "accion",
            title: "Detalle"
        }
    ];

    // =================================================
    // MOSTRAR / OCULTAR DETALLE
    // =================================================

    const alternarDetalle = (movimiento) => {
        const id = movimiento.id_historial;

        setMovimientoSeleccionado((actual) =>
            actual === id ? null : id
        );
    };

    // =================================================
    // LIMPIAR FILTROS
    // =================================================

    const limpiarFiltros = () => {
        setFechaInicio("");
        setFechaFin("");
        setMovimientoSeleccionado(null);
    };

    return (
        <section className="resultado-vehiculo">

            {/* =================================================
                CABECERA
            ================================================= */}

            <header className="resultado-vehiculo__header">

                <div className="resultado-vehiculo__titulo">
                    <span className="resultado-vehiculo__eyebrow">
                        RESULTADO DE BÚSQUEDA
                    </span>

                    <h3>
                        <FaCar />
                        Vehículo {placa}
                    </h3>

                    <p>
                        {respuesta?.mensaje || nombreEstado}
                    </p>
                </div>

                <span
                    className={[
                        "resultado-vehiculo__estado",
                        esOcupado
                            ? "resultado-vehiculo__estado--ocupado"
                            : "resultado-vehiculo__estado--disponible"
                    ].join(" ")}
                >
                    {nombreEstado}
                </span>

            </header>

            {/* =================================================
                DATOS GENERALES
            ================================================= */}

            <div className="resultado-vehiculo__seccion">

                <h4>Datos generales del vehículo</h4>

                <p className="resultado-vehiculo__subtitulo">
                    Información registrada en el sistema.
                </p>

                <div className="resultado-vehiculo__grid">

                    <Dato
                        etiqueta="Placa"
                        valor={vehiculo.placa || placa}
                    />

                    <Dato
                        etiqueta="Año de fabricación"
                        valor={vehiculo.anio_fabricacion}
                    />

                    <Dato
                        etiqueta="Año de modificación"
                        valor={vehiculo.anio_modificacion}
                    />

                    <Dato
                        etiqueta="Número de asientos"
                        valor={vehiculo.numero_asientos}
                    />

                    <Dato
                        etiqueta="Número de pasajeros"
                        valor={vehiculo.numero_pasajeros}
                    />

                    <Dato
                        etiqueta="Observaciones"
                        valor={vehiculo.observaciones}
                    />

                </div>

            </div>

            {/* =================================================
                ASIGNACIÓN
            ================================================= */}

            {(esOcupado || esHistorial) && (

                <div className="resultado-vehiculo__seccion">

                    <h4>
                        {esOcupado
                            ? "Asignación actual"
                            : "Última asignación registrada"}
                    </h4>

                    <p className="resultado-vehiculo__subtitulo">
                        Información del padrón y autorización asociada.
                    </p>

                    <div className="resultado-vehiculo__grid">

                        <Dato
                            etiqueta="Padrón"
                            valor={
                                padron.codigo_nuevo ||
                                padron.codigo ||
                                padron.id_padron
                            }
                        />

                        <Dato
                            etiqueta="Empresa"
                            valor={padron.razon_social}
                        />

                        <Dato
                            etiqueta="Tipo de propiedad"
                            valor={
                                asignacion.nombre_tipo_propiedad ||
                                asignacion.tipo_propiedad
                            }
                        />

                        <Dato
                            etiqueta="Título habilitante"
                            valor={asignacion.titulo_habilitante}
                        />
                        <Dato
                            etiqueta="Documento"
                            valor={
                                asignacion.tipo_documento_autorizacion ||
                                "No especificado"
                            }
                        />

                        <Dato
                            etiqueta="Número de autorización"
                            valor={asignacion.numero_autorizacion}
                        />

                        <Dato
                            etiqueta="Fecha de expedición"
                            valor={fecha(asignacion.fecha_expedicion)}
                        />

                        <Dato
                            etiqueta="Fecha de vencimiento"
                            valor={fecha(asignacion.fecha_vencimiento)}
                        />

                    </div>

                </div>
            )}

            {/* =================================================
                ACCIONES
            ================================================= */}

            <div className="resultado-vehiculo__acciones">

                {esOcupado && (
                    <button
                        type="button"
                        className="resultado-vehiculo__btn-baja"
                        onClick={onBaja}
                    >
                        <FaTimesCircle />
                        Dar de baja asignación
                    </button>
                )}

                {esHistorial && (
                    <button
                        type="button"
                        className="resultado-vehiculo__btn-asignar"
                        onClick={onAsignar}
                    >
                        <FaCheckCircle />
                        Asignar a este padrón
                    </button>
                )}

                {(esOcupado || esHistorial) && (
                    <button
                        type="button"
                        className="resultado-vehiculo__btn-historial"
                        onClick={() => {
                            setMovimientoSeleccionado(null);
                            onHistorial?.();
                        }}
                    >
                        <FaHistory />
                        {mostrarHistorial
                            ? "Actualizar historial"
                            : "Consultar historial"}
                    </button>
                )}

            </div>

            {/* =================================================
                HISTORIAL
            ================================================= */}

            {mostrarHistorial && (

                <div className="resultado-vehiculo__historial">

                    <div className="resultado-vehiculo__historial-header">

                        <div>
                            <h4>
                                <FaHistory />
                                Historial del vehículo
                            </h4>

                            <p className="resultado-vehiculo__subtitulo">
                                Consulta los movimientos y compara los datos
                                registrados en cada operación.
                            </p>
                        </div>

                        <span className="resultado-vehiculo__contador">
                            {historialFiltrado.length} movimientos
                        </span>

                    </div>

                    {/* FILTROS */}

                    <div className="resultado-vehiculo__filtros">

                        <div className="resultado-vehiculo__filtro">
                            <DatePicker
                                name="fecha_inicio"
                                label="Fecha inicial"
                                value={fechaInicio}
                                onChange={setFechaInicio}
                                placeholder="Seleccionar fecha"
                            />
                        </div>

                        <div className="resultado-vehiculo__filtro">
                            <DatePicker
                                name="fecha_fin"
                                label="Fecha final"
                                value={fechaFin}
                                onChange={setFechaFin}
                                placeholder="Seleccionar fecha"
                                min={fechaInicio || undefined}
                            />
                        </div>

                        <button
                            type="button"
                            className="resultado-vehiculo__btn-limpiar"
                            onClick={limpiarFiltros}
                        >
                            <FaTimesCircle />
                            Limpiar filtros
                        </button>

                    </div>

                    {fechaInicio && fechaFin && fechaInicio > fechaFin && (
                        <p className="resultado-vehiculo__error-filtro">
                            La fecha inicial no puede ser posterior a la fecha final.
                        </p>
                    )}

                    {/* TABLA */}

                    <div className="resultado-vehiculo__tabla">

                        <DataTable
                            columns={columnasHistorial}
                            data={
                                fechaInicio && fechaFin && fechaInicio > fechaFin
                                    ? []
                                    : historialFiltrado
                            }
                            loading={cargandoHistorial}
                            emptyMessage="No existen movimientos para el período seleccionado."
                            rowKey="id_historial"
                            pageSize={5}
                            pagination={true}
                            scrollable={true}
                            maxHeight={460}
                            tableClassName="resultado-vehiculo__tabla-global"
                            containerClassName="resultado-vehiculo__tabla-contenedor"
                            renderRow={(movimiento) => {
                                const tipo = obtenerTipoMovimiento(
                                    movimiento.tipo_movimiento
                                );

                                const seleccionado =
                                    movimientoSeleccionado ===
                                    movimiento.id_historial;

                                return (
                                    <React.Fragment
                                        key={
                                            movimiento.id_historial ||
                                            `${movimiento.tipo_movimiento}-${movimiento.fecha_movimiento}`
                                        }
                                    >

                                        <tr>

                                            <td>
                                                <span
                                                    className={[
                                                        "resultado-vehiculo__tipo-movimiento",
                                                        `resultado-vehiculo__tipo-movimiento--${tipo.clase}`
                                                    ].join(" ")}
                                                >
                                                    {tipo.icono}
                                                    {tipo.etiqueta}
                                                </span>
                                            </td>

                                            <td>
                                                <strong className="resultado-vehiculo__fecha-tabla">
                                                    {fecha(movimiento.fecha_movimiento)}
                                                </strong>
                                            </td>

                                            <td>
                                                <span className="resultado-vehiculo__observacion-tabla">
                                                    {movimiento.observacion ||
                                                        "Sin observaciones"}
                                                </span>
                                            </td>

                                            <td>
                                                <button
                                                    type="button"
                                                    className="resultado-vehiculo__btn-detalle"
                                                    onClick={() =>
                                                        alternarDetalle(movimiento)
                                                    }
                                                >
                                                    <FaEye />
                                                    {seleccionado
                                                        ? "Ocultar"
                                                        : "Ver detalle"}

                                                    {seleccionado
                                                        ? <FaChevronUp />
                                                        : <FaChevronDown />}
                                                </button>
                                            </td>

                                        </tr>

                                        {seleccionado && (
                                            <tr className="resultado-vehiculo__fila-detalle">
                                                <td colSpan={4}>

                                                    <div className="resultado-vehiculo__detalle-movimiento">

                                                        <div className="resultado-vehiculo__detalle-cabecera">
                                                            <FaFileAlt />
                                                            Detalle del movimiento
                                                        </div>

                                                        <div className="resultado-vehiculo__detalle-resumen">

                                                            <Dato
                                                                etiqueta="Tipo de movimiento"
                                                                valor={tipo.etiqueta}
                                                            />

                                                            <Dato
                                                                etiqueta="Fecha del movimiento"
                                                                valor={fecha(movimiento.fecha_movimiento)}
                                                            />

                                                            <Dato
                                                                etiqueta="Código del padrón"
                                                                valor={
                                                                    movimiento.datos_nuevos?.codigo_nuevo ||
                                                                    movimiento.datos_anteriores?.codigo_nuevo ||
                                                                    "No disponible"
                                                                }
                                                            />

                                                            <Dato
                                                                etiqueta="Número de autorización"
                                                                valor={
                                                                    movimiento.datos_nuevos?.numero_autorizacion_padron ||
                                                                    movimiento.datos_anteriores?.numero_autorizacion_padron ||
                                                                    movimiento.datos_nuevos?.numero_autorizacion ||
                                                                    movimiento.datos_anteriores?.numero_autorizacion ||
                                                                    "No disponible"
                                                                }
                                                            />

                                                        </div>

                                                        <div className="resultado-vehiculo__comparacion">

                                                            <PanelSnapshot
                                                                titulo="Datos anteriores"
                                                                datos={movimiento.datos_anteriores}
                                                                tipo="anterior"
                                                            />

                                                            <PanelSnapshot
                                                                titulo="Datos nuevos"
                                                                datos={movimiento.datos_nuevos}
                                                                tipo="nuevo"
                                                            />

                                                        </div>

                                                        <div className="resultado-vehiculo__observacion-detalle">
                                                            <strong>Observación del movimiento</strong>
                                                            <p>
                                                                {movimiento.observacion ||
                                                                    "No se registraron observaciones."}
                                                            </p>
                                                        </div>

                                                    </div>

                                                </td>
                                            </tr>
                                        )}

                                    </React.Fragment>
                                );
                            }}
                        />

                    </div>

                </div>
            )}

        </section>
    );
}

export default ResultadoBusquedaVehiculo;