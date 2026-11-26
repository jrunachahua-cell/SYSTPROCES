
import React from "react";

import {
    FaBus,
    FaArrowLeft
} from "react-icons/fa";
import "../../../styles/padrones/padronGlobal.css";
import "../../../styles/padrones/detallePadron.css";
const REGION_SERVICIO = "REGIÓN LA LIBERTAD";

function estaActivo(estado) {
    return estado === true || estado === 1 || estado === "1";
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

function DetallePadronAutoColectivo({
    padron,
    loading = false,
    error = "",
    onVolver,
    onEditar,
    onVehiculos,
    onVerVehiculos
}) {
    if (loading) {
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
                <p>{error}</p>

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

    const ruta = padron.ruta || {};

    const vehiculos = Array.isArray(padron.vehiculos)
        ? padron.vehiculos
        : [];

    const activo = estaActivo(padron.estado);

    const gestionarVehiculos = onVehiculos || onVerVehiculos;

    return (
        <main className="detalle-padron">
            {/* ENCABEZADO */}
            <header className="detalle-padron__header">
                <div className="detalle-padron__encabezado-info">
                    <div className="detalle-padron__titulo">
                        <div>
                            <span className="detalle-padron__eyebrow">
                                GESTIÓN DE PADRONES DE AUTO COLECTIVO
                            </span>

                            <h2>{mostrarValor(padron.codigo_nuevo)}</h2>

                            <p>{mostrarValor(padron.razon_social)}</p>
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

                    <button
                        type="button"
                        className="detalle-padron__btn-vehiculos"
                        onClick={() => gestionarVehiculos?.(padron)}
                        disabled={!activo || !gestionarVehiculos}
                    >
                        <span>▣</span>
                        Gestionar vehículos
                    </button>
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
                        <span>⌖</span>
                    </div>

                    <div>
                        <span>Ruta autorizada</span>
                        <strong>
                            {ruta.id_ruta_padron ? "Registrada" : "Sin ruta"}
                        </strong>
                    </div>
                </article>

                <article className="detalle-padron__indicador">
                    <div className="detalle-padron__indicador-icono">
                        <span>✓</span>
                    </div>

                    <div>
                        <span>Estado del padrón</span>
                        <strong>{activo ? "Activo" : "Inactivo"}</strong>
                    </div>
                </article>
            </section>

            {/* INFORMACIÓN GENERAL */}
            <section className="detalle-padron__seccion">
                <div className="detalle-padron__seccion-header">
                    <div>
                        <h3>INFORMACIÓN GENERAL</h3>
                        <p>Datos principales del padrón de Auto Colectivo.</p>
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

            {/* RUTA AUTORIZADA */}
            <section className="detalle-padron__seccion">
                <div className="detalle-padron__seccion-header">
                    <div>
                        <h3>RUTA AUTORIZADA</h3>
                        <p>
                            Recorrido registrado para la autorización
                            de este padrón.
                        </p>
                    </div>
                </div>

                {padron.ruta ? (
                    <>
                        <div className="detalle-padron__region">
                            <div className="detalle-padron__region-icono">
                                ⌖
                            </div>

                            <div className="detalle-padron__region-contenido">
                                <span>ÁMBITO REGIONAL</span>
                                <strong>{REGION_SERVICIO}</strong>
                                <p>
                                    El origen y destino de la ruta pertenecen
                                    al departamento de La Libertad.
                                </p>
                            </div>
                        </div>

                        <div className="detalle-padron__ruta-bloques">

                            {/* ORIGEN */}
                            <article className="detalle-padron__ruta-bloque">
                                <div className="detalle-padron__ruta-bloque-header detalle-padron__ruta-bloque-header--origen">
                                    <div className="detalle-padron__ruta-bloque-icono">
                                        <span>1</span>
                                    </div>

                                    <div>
                                        <span>PUNTO DE PARTIDA</span>
                                        <h4>ORIGEN</h4>
                                    </div>
                                </div>

                                <div className="detalle-padron__ruta-datos-grid">
                                    <Dato
                                        etiqueta="Departamento"
                                        valor={ruta.departamento_origen || "LA LIBERTAD"}
                                    />
                                    <Dato
                                        etiqueta="Provincia"
                                        valor={ruta.provincia_origen}
                                    />
                                    <Dato
                                        etiqueta="Distrito"
                                        valor={ruta.distrito_origen}
                                    />
                                    <Dato
                                        etiqueta="Localidad"
                                        valor={ruta.localidad_origen}
                                    />
                                </div>
                            </article>

                            {/* DESTINO */}
                            <article className="detalle-padron__ruta-bloque">
                                <div className="detalle-padron__ruta-bloque-header detalle-padron__ruta-bloque-header--destino">
                                    <div className="detalle-padron__ruta-bloque-icono">
                                        <span>2</span>
                                    </div>

                                    <div>
                                        <span>PUNTO DE LLEGADA</span>
                                        <h4>DESTINO</h4>
                                    </div>
                                </div>

                                <div className="detalle-padron__ruta-datos-grid">
                                    <Dato
                                        etiqueta="Departamento"
                                        valor={ruta.departamento_destino || "LA LIBERTAD"}
                                    />
                                    <Dato
                                        etiqueta="Provincia"
                                        valor={ruta.provincia_destino}
                                    />
                                    <Dato
                                        etiqueta="Distrito"
                                        valor={ruta.distrito_destino}
                                    />
                                    <Dato
                                        etiqueta="Localidad"
                                        valor={ruta.localidad_destino}
                                    />
                                </div>
                            </article>
                        </div>

                        {/* RESUMEN DEL RECORRIDO */}
                        <div className="detalle-padron__ruta-resumen">
                            <strong>
                                {mostrarValor(ruta.distrito_origen)}
                                {" → "}
                                {mostrarValor(ruta.distrito_destino)}
                            </strong>
                        </div>
                    </>
                ) : (
                    <div className="detalle-padron__rutas-sin-seleccion">
                        <strong>No hay información de ruta registrada.</strong>
                        <p>
                            No se encontró una ruta asociada a este padrón.
                        </p>
                    </div>
                )}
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
                                    vehiculo.id_padron_vehiculo ??
                                    vehiculo.id_asignacion ??
                                    vehiculo.id_vehiculo ??
                                    index
                                }
                            >
                                <div className="detalle-padron__vehiculo-header">
                                    <div className="detalle-padron__placa">
                                        <span>PLACA DEL VEHÍCULO</span>
                                        <strong>{vehiculo.placa}</strong>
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
                                        etiqueta="Tipo de propiedad"
                                        valor={
                                            vehiculo.nombre_tipo_propiedad ||
                                            vehiculo.tipo_propiedad
                                        }
                                    />

                                    <Dato
                                        etiqueta="Título habilitante"
                                        valor={vehiculo.titulo_habilitante}
                                    />

                                    <Dato
                                        etiqueta="Tipo de documento"
                                        valor={
                                            vehiculo.nombre_tipo_documento ||
                                            vehiculo.tipo_documento
                                        }
                                    />

                                    <Dato
                                        etiqueta="Número de autorización"
                                        valor={vehiculo.numero_autorizacion}
                                    />

                                    <Dato
                                        etiqueta="Fecha de expedición"
                                        valor={formatearFecha(
                                            vehiculo.fecha_expedicion
                                        )}
                                    />

                                    <Dato
                                        etiqueta="Fecha de vencimiento"
                                        valor={formatearFecha(
                                            vehiculo.fecha_vencimiento
                                        )}
                                    />

                                    <Dato
                                        etiqueta="Fecha de asignación"
                                        valor={formatearFecha(
                                            vehiculo.fecha_inicio
                                        )}
                                    />
                                </div>

                                {vehiculo.observaciones_vehiculo && (
                                    <div className="detalle-padron__observacion-vehiculo">
                                        <span>Observaciones del vehículo</span>
                                        <p>
                                            {vehiculo.observaciones_vehiculo}
                                        </p>
                                    </div>
                                )}

                                {vehiculo.observaciones && (
                                    <div className="detalle-padron__observacion-vehiculo">
                                        <span>Observaciones del vehículo</span>
                                        <p>{vehiculo.observaciones}</p>
                                    </div>
                                )}

                                {vehiculo.observacion_asignacion && (
                                    <div className="detalle-padron__observacion-vehiculo">
                                        <span>Observación de asignación</span>
                                        <p>
                                            {vehiculo.observacion_asignacion}
                                        </p>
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
                            Cuando registres o asignes un vehículo,
                            aparecerá aquí su información.
                        </p>

                        {activo && (
                            <button
                                type="button"
                                onClick={() => gestionarVehiculos?.(padron)}
                                disabled={!gestionarVehiculos}
                            >
                                Gestionar vehículos
                            </button>
                        )}
                    </div>
                )}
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
                        valor={formatearFecha(padron.fecha_creacion)}
                    />

                    <Dato
                        etiqueta="Última actualización"
                        valor={formatearFecha(padron.fecha_actualizacion)}
                    />
                </div>
            </section>
        </main>
    );
}

export default DetallePadronAutoColectivo;
