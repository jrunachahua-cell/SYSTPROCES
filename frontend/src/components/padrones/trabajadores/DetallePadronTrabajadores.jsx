
import React from "react";
import {
    FaBus,
    FaArrowLeft,
    FaMapMarkerAlt
} from "react-icons/fa";

import "../../../styles/padrones/padronGlobal.css";
import "../../../styles/padrones/detallePadron.css";
const REGION_SERVICIO = "REGIÓN LA LIBERTAD";

function estaActivo(estado) {
    const valor = String(estado ?? "").trim().toUpperCase();

    return (
        estado === true ||
        estado === 1 ||
        estado === "1" ||
        valor === "ACTIVO" ||
        valor === "VIGENTE"
    );
}

function formatearFecha(fecha) {
    if (!fecha) return "No registrada";

    const valor = String(fecha).substring(0, 10);
    const partes = valor.split("-");

    if (partes.length === 3) {
        return `${partes[2]}/${partes[1]}/${partes[0]}`;
    }

    return valor;
}

function formatearFechaHora(fecha) {
    if (!fecha) return "No registrada";

    const date = new Date(fecha);

    if (Number.isNaN(date.getTime())) {
        return formatearFecha(fecha);
    }

    return date.toLocaleString("es-PE", {
        dateStyle: "short",
        timeStyle: "short"
    });
}

function mostrarValor(valor) {
    return valor !== null &&
        valor !== undefined &&
        String(valor).trim() !== ""
        ? valor
        : "No registrado";
}

function Dato({ etiqueta, valor }) {
    return (
        <div className="detalle-padron__dato">
            <span>{etiqueta}</span>
            <strong>{mostrarValor(valor)}</strong>
        </div>
    );
}

function obtenerPuntos(padron) {
    const puntos = Array.isArray(padron?.puntos)
        ? [...padron.puntos]
        : [];

    puntos.sort(
        (a, b) =>
            Number(a.orden_punto || 0) -
            Number(b.orden_punto || 0)
    );

    return {
        puntos,
        origenes: puntos.filter(
            (punto) =>
                String(punto.tipo_punto || "").toUpperCase() === "ORIGEN"
        ),
        destinos: puntos.filter(
            (punto) =>
                String(punto.tipo_punto || "").toUpperCase() === "DESTINO"
        )
    };
}

function PuntoServicio({ punto, index }) {
    const ubicacion = [
        punto.provincia,
        punto.departamento
    ].filter(Boolean).join(" · ");

    return (
        <article
            className="detalle-padron__ruta"
            key={
                punto.id_punto ||
                `${punto.tipo_punto}-${punto.orden_punto || index}`
            }
        >
            <span className="detalle-padron__ruta-icono">
                <FaMapMarkerAlt />
            </span>

            <div className="detalle-padron__punto-contenido">
                <strong>
                    {mostrarValor(punto.distrito)}
                </strong>

                {ubicacion && (
                    <small>{ubicacion}</small>
                )}

                <small>
                    Localidad: {mostrarValor(punto.localidad)}
                </small>
            </div>

            <span className="detalle-padron__punto-orden">
                {punto.orden_punto || index + 1}
            </span>
        </article>
    );
}

function GrupoPuntos({ titulo, puntos, tipo }) {
    return (
        <div className="detalle-padron__rutas-info">
            <div className="detalle-padron__rutas-info-header">
                <h4>{titulo}</h4>

                <span>
                    {puntos.length}{" "}
                    {puntos.length === 1 ? "punto" : "puntos"}
                </span>
            </div>

            {puntos.length > 0 ? (
                <div className="detalle-padron__rutas">
                    {puntos.map((punto, index) => (
                        <PuntoServicio
                            key={
                                punto.id_punto ||
                                `${tipo}-${punto.orden_punto || index}`
                            }
                            punto={punto}
                            index={index}
                        />
                    ))}
                </div>
            ) : (
                <div className="detalle-padron__rutas-sin-seleccion">
                    <strong>
                        No hay puntos de {tipo.toLowerCase()} registrados.
                    </strong>

                    <p>
                        Este padrón todavía no cuenta con puntos de este tipo.
                    </p>
                </div>
            )}
        </div>
    );
}

function DetallePadronTrabajadores({
    padron,
    loading = false,
    cargando = false,
    error = null,
    onEditar,
    onVolver,
    onVehiculos,
    onVerVehiculos
}) {
    const mostrandoCarga = loading || cargando;

    if (mostrandoCarga) {
        return (
            <div className="detalle-padron__estado-carga">
                <span className="detalle-padron__spinner" />
                <p>Cargando información del padrón...</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="detalle-padron__mensaje detalle-padron__mensaje--error">
                <strong>No se pudo cargar el padrón</strong>

                <p>
                    {typeof error === "string"
                        ? error
                        : "Ocurrió un error al obtener la información."}
                </p>

                <button type="button" onClick={onVolver}>
                    Volver
                </button>
            </div>
        );
    }

    if (!padron) {
        return (
            <div className="detalle-padron__mensaje">
                <p>No hay información del padrón seleccionado.</p>

                <button type="button" onClick={onVolver}>
                    Volver a la lista
                </button>
            </div>
        );
    }

    const vehiculos = Array.isArray(padron.vehiculos)
        ? padron.vehiculos
        : [];

    const {
        puntos,
        origenes,
        destinos
    } = obtenerPuntos(padron);

    const activo = estaActivo(padron.estado);
    const manejarVehiculos = onVehiculos || onVerVehiculos;

    return (
        <main className="detalle-padron">

            {/* ENCABEZADO */}
            <header className="detalle-padron__header">
                <div className="detalle-padron__encabezado-info">
                    <div className="detalle-padron__titulo">
                        <div>
                            <span className="detalle-padron__eyebrow">
                                GESTIÓN DE PADRONES DE TRABAJADORES
                            </span>

                            <h2>
                                {mostrarValor(padron.codigo_nuevo)}
                            </h2>

                            <p>
                                {mostrarValor(padron.razon_social)}
                            </p>
                        </div>

                        <span
                            className={`detalle-padron__estado ${activo
                                ? "detalle-padron__estado--activo"
                                : "detalle-padron__estado--inactivo"
                                }`}
                        >
                            <span className="detalle-padron__estado-punto" />
                            {activo ? "Activo" : "Inactivo"}
                        </span>
                    </div>
                </div>

                <div className="detalle-padron__acciones">
                    <button
                        type="button"
                        className="detalle-padron__btn-volver"
                        onClick={onVolver}
                    >
                        <FaArrowLeft />
                        Volver a padrones
                    </button>

                    {onEditar && (
                        <button
                            type="button"
                            className="detalle-padron__btn-editar"
                            onClick={() => onEditar(padron)}
                        >
                            <span>✎</span>
                            Editar padrón
                        </button>
                    )}

                    {manejarVehiculos && (
                        <button
                            type="button"
                            className="detalle-padron__btn-vehiculos"
                            onClick={() => manejarVehiculos(padron)}
                            disabled={!activo}
                        >
                            <FaBus />
                            Gestionar vehículos
                        </button>
                    )}
                </div>
            </header>

            {/* INDICADORES */}
            <section className="detalle-padron__indicadores">
                <article className="detalle-padron__indicador">
                    <div className="detalle-padron__indicador-icono">
                        <FaBus />
                    </div>

                    <div>
                        <span>Vehículos asignados</span>
                        <strong>{vehiculos.length}</strong>
                    </div>
                </article>

                <article className="detalle-padron__indicador">
                    <div className="detalle-padron__indicador-icono">
                        <FaMapMarkerAlt />
                    </div>

                    <div>
                        <span>Total de puntos</span>
                        <strong>{puntos.length}</strong>
                    </div>
                </article>

                <article className="detalle-padron__indicador">
                    <div className="detalle-padron__indicador-icono">
                        <FaMapMarkerAlt />
                    </div>

                    <div>
                        <span>Puntos de origen</span>
                        <strong>{origenes.length}</strong>
                    </div>
                </article>

                <article className="detalle-padron__indicador">
                    <div className="detalle-padron__indicador-icono">
                        <FaMapMarkerAlt />
                    </div>

                    <div>
                        <span>Puntos de destino</span>
                        <strong>{destinos.length}</strong>
                    </div>
                </article>
            </section>

            {/* INFORMACIÓN GENERAL */}
            <section className="detalle-padron__seccion">
                <div className="detalle-padron__seccion-header">
                    <div>
                        <h3>INFORMACIÓN GENERAL</h3>
                        <p>Datos principales del padrón de trabajadores.</p>
                    </div>
                </div>

                <div className="detalle-padron__datos-grid">
                    <Dato
                        etiqueta="Código nuevo"
                        valor={padron.codigo_nuevo}
                    />

                    <Dato
                        etiqueta="Código anterior"
                        valor={padron.codigo_anterior}
                    />

                    <Dato
                        etiqueta="Empresa"
                        valor={padron.razon_social}
                    />

                    <Dato
                        etiqueta="RUC"
                        valor={padron.ruc}
                    />

                    <Dato
                        etiqueta="Número de autorización"
                        valor={padron.numero_autorizacion}
                    />

                    <Dato
                        etiqueta="Fecha de emisión"
                        valor={formatearFecha(padron.fecha_emision)}
                    />

                    <Dato
                        etiqueta="Fecha de vigencia"
                        valor={formatearFecha(padron.fecha_vigencia)}
                    />

                    <Dato
                        etiqueta="Ámbito del servicio"
                        valor={REGION_SERVICIO}
                    />
                </div>
            </section>

            {/* VEHÍCULOS ASIGNADOS */}
            <section className="detalle-padron__seccion">
                <div className="detalle-padron__seccion-header">
                    <div>
                        <h3>VEHÍCULOS ASIGNADOS</h3>
                        <p>
                            Vehículos que actualmente pertenecen a este padrón.
                        </p>
                    </div>

                    <span className="detalle-padron__contador">
                        {vehiculos.length}{" "}
                        {vehiculos.length === 1 ? "vehículo" : "vehículos"}
                    </span>
                </div>

                {vehiculos.length > 0 ? (
                    <div className="detalle-padron__vehiculos">
                        {vehiculos.map((vehiculo, index) => (
                            <article
                                className="detalle-padron__vehiculo"
                                key={
                                    vehiculo.id_padron_vehiculo ||
                                    vehiculo.id_asignacion ||
                                    vehiculo.id_vehiculo ||
                                    index
                                }
                            >
                                <div className="detalle-padron__vehiculo-header">
                                    <div className="detalle-padron__placa">
                                        <span>PLACA DEL VEHÍCULO</span>
                                        <strong>
                                            {mostrarValor(vehiculo.placa)}
                                        </strong>
                                    </div>

                                    <span className="detalle-padron__vehiculo-estado">
                                        {vehiculo.estado_asignacion || "ACTIVO"}
                                    </span>
                                </div>

                                <div className="detalle-padron__vehiculo-datos">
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
                                        etiqueta="Fecha de asignación"
                                        valor={formatearFecha(vehiculo.fecha_inicio)}
                                    />
                                </div>

                                {vehiculo.observaciones && (
                                    <div className="detalle-padron__observacion-vehiculo">
                                        <span>Observaciones del vehículo</span>
                                        <p>{vehiculo.observaciones}</p>
                                    </div>
                                )}

                                {vehiculo.observacion_asignacion && (
                                    <div className="detalle-padron__observacion-vehiculo">
                                        <span>Observación de asignación</span>
                                        <p>{vehiculo.observacion_asignacion}</p>
                                    </div>
                                )}
                            </article>
                        ))}
                    </div>
                ) : (
                    <div className="detalle-padron__sin-vehiculos">
                        <div className="detalle-padron__sin-vehiculos-icono">
                            <FaBus />
                        </div>

                        <strong>
                            Este padrón todavía no tiene vehículos
                        </strong>

                        <p>
                            Cuando registres o asignes un vehículo, aparecerá
                            aquí su información.
                        </p>

                        {activo && manejarVehiculos && (
                            <button
                                type="button"
                                onClick={() => manejarVehiculos(padron)}
                            >
                                Gestionar vehículos
                            </button>
                        )}
                    </div>
                )}
            </section>

            {/* PUNTOS DEL SERVICIO */}
            <section className="detalle-padron__seccion">
                <div className="detalle-padron__seccion-header">
                    <div>
                        <h3>PUNTOS DEL SERVICIO</h3>
                        <p>
                            Lugares de origen y destino registrados para
                            la prestación del servicio de trabajadores.
                        </p>
                    </div>
                </div>

                <div className="detalle-padron__region">
                    <div className="detalle-padron__region-icono">
                        <FaMapMarkerAlt />
                    </div>

                    <div className="detalle-padron__region-contenido">
                        <span>ÁMBITO REGIONAL</span>
                        <strong>{REGION_SERVICIO}</strong>
                        <p>
                            Los puntos registrados corresponden al ámbito
                            territorial de la región La Libertad.
                        </p>
                    </div>
                </div>

                <div className="detalle-padron__puntos-contenedor">
                    <GrupoPuntos
                        titulo="Puntos de origen"
                        puntos={origenes}
                        tipo="origen"
                    />

                    <GrupoPuntos
                        titulo="Puntos de destino"
                        puntos={destinos}
                        tipo="destino"
                    />
                </div>
            </section>

            {/* INFORMACIÓN ADICIONAL */}
            <section className="detalle-padron__seccion">
                <div className="detalle-padron__seccion-header">
                    <div>
                        <h3>INFORMACIÓN ADICIONAL</h3>
                        <p>Observaciones y fechas de registro.</p>
                    </div>
                </div>

                <div className="detalle-padron__observacion-padron">
                    <span>Observación del padrón</span>
                    <p>{mostrarValor(padron.observacion)}</p>
                </div>

                <div className="detalle-padron__auditoria">
                    <Dato
                        etiqueta="Fecha de registro"
                        valor={formatearFechaHora(
                            padron.fecha_creacion || padron.fecha_registro
                        )}
                    />

                    <Dato
                        etiqueta="Última actualización"
                        valor={formatearFechaHora(padron.fecha_actualizacion)}
                    />
                </div>
            </section>
        </main>
    );
}

export default DetallePadronTrabajadores;
