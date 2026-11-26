
import React from "react";
import "../../../styles/padrones/turistico/DetallePadronTuristico.css";
import {
    FaCar,
    FaMapMarkerAlt,
    FaArrowLeft
} from "react-icons/fa";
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

function DetallePadronPrivado({
    padron,
    loading,
    error,
    onEditar,
    onVolver,
    onVehiculos
}) {
    if (loading) {
        return (
            <div className="detalle-padron__carga">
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

    const vehiculos = Array.isArray(padron.vehiculos)
        ? padron.vehiculos
        : [];

    const estaActivo = Boolean(padron.estado);

    return (
        <main className="detalle-padron">
            <header className="detalle-padron__header">
                <div className="detalle-padron__encabezado-info">
                    <div className="detalle-padron__titulo">
                        <div>
                            <span className="detalle-padron__eyebrow">
                                GESTIÓN DE PADRONES PRIVADOS
                            </span>

                            <h2>{mostrarValor(padron.codigo_nuevo)}</h2>
                            <p>{mostrarValor(padron.razon_social)}</p>
                        </div>

                        <span
                            className={`detalle-padron__estado ${estaActivo
                                ? "detalle-padron__estado--activo"
                                : "detalle-padron__estado--inactivo"
                                }`}
                        >
                            <span className="detalle-padron__estado-punto" />
                            {estaActivo ? "Activo" : "Inactivo"}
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
                        onClick={() => onVehiculos?.(padron)}
                        disabled={!estaActivo || !onVehiculos}
                    >
                        <span>▣</span>
                        Gestionar vehículos
                    </button>

                </div>
            </header>

            <section className="detalle-padron__indicadores">
                <article className="detalle-padron__indicador">
                    <div className="detalle-padron__indicador-icono">
                        <FaCar />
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
                        <span>Región autorizada</span>
                        <strong>La Libertad</strong>
                    </div>
                </article>

                <article className="detalle-padron__indicador">
                    <div className="detalle-padron__indicador-icono">
                        <span>✓</span>
                    </div>
                    <div>
                        <span>Estado del padrón</span>
                        <strong>{estaActivo ? "Activo" : "Inactivo"}</strong>
                    </div>
                </article>
            </section>

            <section className="detalle-padron__seccion">
                <div className="detalle-padron__seccion-header">
                    <div>
                        <h3>INFORMACIÓN GENERAL</h3>
                        <p>Datos principales del padrón privado.</p>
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
                        etiqueta="Nombre comercial"
                        valor={padron.nombre_comercial}
                    />
                    <Dato
                        etiqueta="Número de autorización"
                        valor={padron.numero_autorizacion}
                    />
                    <Dato
                        etiqueta="Región"
                        valor={padron.region_servicio || "REGIÓN LA LIBERTAD"}
                    />
                    <Dato
                        etiqueta="Fecha de emisión"
                        valor={formatearFecha(padron.fecha_emision)}
                    />
                    <Dato
                        etiqueta="Fecha de vigencia"
                        valor={formatearFecha(padron.fecha_vigencia)}
                    />
                </div>
            </section>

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
                        {vehiculos.map((vehiculo) => (
                            <article
                                className="detalle-padron__vehiculo"
                                key={
                                    vehiculo.id_padron_vehiculo_privado ??
                                    vehiculo.id_padron_vehiculo ??
                                    vehiculo.id_vehiculo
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
                                        etiqueta="Fecha de asignación"
                                        valor={formatearFecha(vehiculo.fecha_inicio)}
                                    />
                                    <Dato
                                        etiqueta="Tipo de propiedad"
                                        valor={vehiculo.tipo_propiedad}
                                    />
                                    <Dato
                                        etiqueta="Título habilitante"
                                        valor={vehiculo.titulo_habilitante}
                                    />
                                    <Dato
                                        etiqueta="Número de autorización"
                                        valor={vehiculo.numero_autorizacion}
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
                            <FaCar />
                        </div>

                        <strong>
                            Este padrón todavía no tiene vehículos
                        </strong>

                        <p>
                            Cuando registres o asignes un vehículo,
                            aparecerá aquí su información.
                        </p>

                        {estaActivo && (
                            <button
                                type="button"
                                onClick={() => onVehiculos?.(padron)}
                                disabled={!onVehiculos}
                            >
                                Gestionar vehículos
                            </button>
                        )}
                    </div>
                )}
            </section>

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

export default DetallePadronPrivado;
