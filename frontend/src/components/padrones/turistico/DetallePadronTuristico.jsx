
import React from "react";

import {
    FaBus,
    FaArrowLeft
} from "react-icons/fa";

import "../../../styles/padrones/padronGlobal.css";
import "../../../styles/padrones/detallePadron.css";

const REGION_SERVICIO = "REGIÓN LA LIBERTAD";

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

function obtenerRutas(padron) {
    const rutas =
        padron?.ids_rutas_turisticas ||
        padron?.rutas ||
        [];

    return Array.isArray(rutas) ? rutas : [];
}

function DetallePadronTuristico({
    padron,
    loading,
    error,
    onEditar,
    onVolver,
    onVehiculos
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

    const vehiculos = Array.isArray(padron.vehiculos)
        ? padron.vehiculos
        : [];

    const rutas = obtenerRutas(padron);

    const regionServicio =
        padron.region_servicio || REGION_SERVICIO;

    const estaActivo = Boolean(padron.estado);

    return (
        <main className="detalle-padron">

            {/* ENCABEZADO */}

            <header className="detalle-padron__header">
                <div className="detalle-padron__encabezado-info">
                    <div className="detalle-padron__titulo">
                        <div>
                            <span className="detalle-padron__eyebrow">
                                GESTIÓN DE PADRONES TURÍSTICOS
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

            {/* INDICADORES */}

            <section className="detalle-padron__indicadores">
                <article className="detalle-padron__indicador">
                    <div className="detalle-padron__indicador-icono">
                        <span>▣</span>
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
                        <span>Rutas informativas</span>
                        <strong>{rutas.length}</strong>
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

            {/* INFORMACIÓN GENERAL */}

            <section className="detalle-padron__seccion">
                <div className="detalle-padron__seccion-header">
                    <div>
                        <h3>INFORMACIÓN GENERAL</h3>
                        <p>Datos principales del padrón turístico.</p>
                    </div>
                </div>

                <div className="detalle-padron__datos-grid">
                    <Dato etiqueta="Código nuevo" valor={padron.codigo_nuevo} />
                    <Dato etiqueta="Código anterior" valor={padron.codigo_anterior} />
                    <Dato etiqueta="Empresa" valor={padron.razon_social} />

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
                        valor={regionServicio}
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
                        {vehiculos.map((vehiculo) => (
                            <article
                                className="detalle-padron__vehiculo"
                                key={vehiculo.id_padron_vehiculo}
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
                                        valor={vehiculo.tipo_propiedad}
                                    />

                                    <Dato
                                        etiqueta="Título habilitante"
                                        valor={vehiculo.titulo_habilitante}
                                    />

                                    <Dato
                                        etiqueta="Tipo de documento"
                                        valor={vehiculo.tipo_documento}
                                    />

                                    <Dato
                                        etiqueta="Número de autorización"
                                        valor={vehiculo.numero_autorizacion}
                                    />

                                    <Dato
                                        etiqueta="Fecha de expedición"
                                        valor={formatearFecha(vehiculo.fecha_expedicion)}
                                    />

                                    <Dato
                                        etiqueta="Fecha de vencimiento"
                                        valor={formatearFecha(vehiculo.fecha_vencimiento)}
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

                        <strong>Este padrón todavía no tiene vehículos</strong>

                        <p>
                            Cuando registres o asignes un vehículo, aparecerá
                            aquí su información.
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

            {/* ÁMBITO REGIONAL Y RUTAS INFORMATIVAS */}

            <section className="detalle-padron__seccion">
                <div className="detalle-padron__seccion-header">
                    <div>
                        <h3>ÁMBITO DEL SERVICIO</h3>
                        <p>
                            Cobertura regional y rutas turísticas
                            seleccionadas como información complementaria.
                        </p>
                    </div>
                </div>

                <div className="detalle-padron__region">
                    <div className="detalle-padron__region-icono">
                        ⌖
                    </div>

                    <div className="detalle-padron__region-contenido">
                        <span>ÁMBITO REGIONAL</span>
                        <strong>{regionServicio}</strong>
                        <p>
                            Este ámbito comprende la cobertura de todas
                            las rutas turísticas de la región.
                        </p>
                    </div>
                </div>

                <div className="detalle-padron__rutas-info">
                    <div className="detalle-padron__rutas-info-header">
                        <h4>Rutas específicas informativas</h4>
                        <span>
                            {rutas.length}{" "}
                            {rutas.length === 1 ? "ruta" : "rutas"}
                        </span>
                    </div>

                    {rutas.length > 0 ? (
                        <div className="detalle-padron__rutas">
                            {rutas.map((ruta, index) => {
                                const id =
                                    ruta.id_ruta_turistica ??
                                    ruta.id ??
                                    index;

                                const nombre =
                                    ruta.nombre_ruta ??
                                    ruta.nombre ??
                                    String(ruta);

                                return (
                                    <div
                                        className="detalle-padron__ruta"
                                        key={id}
                                    >
                                        <span className="detalle-padron__ruta-icono">
                                            ⌖
                                        </span>

                                        <span>{nombre}</span>
                                    </div>
                                );
                            })}
                        </div>
                    ) : (
                        <div className="detalle-padron__rutas-sin-seleccion">
                            <strong>No se registraron rutas específicas.</strong>
                            <p>
                                El padrón mantiene su ámbito regional:
                                {` ${regionServicio}.`}
                            </p>
                        </div>
                    )}
                </div>
            </section>

            {/* OBSERVACIONES Y AUDITORÍA */}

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
                        valor={formatearFecha(padron.fecha_registro)}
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

export default DetallePadronTuristico;
