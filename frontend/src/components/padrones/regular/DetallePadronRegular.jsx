
import React from "react";

import {
    FaBus,
    FaArrowLeft
} from "react-icons/fa";

import "../../../styles/padrones/padronGlobal.css";
import "../../../styles/padrones/detallePadron.css";

const REGION_SERVICIO = "REGIÓN LA LIBERTAD";


function estaActivo(estado) {
    return (
        estado === true ||
        estado === 1 ||
        estado === "1" ||
        String(estado).toUpperCase() === "ACTIVO" ||
        String(estado).toUpperCase() === "VIGENTE"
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


function mostrarValor(valor) {
    return (
        valor !== null &&
        valor !== undefined &&
        String(valor).trim() !== ""
    )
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


function DetallePadronRegular({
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
                <div className="detalle-padron__spinner"></div>
                <p>Cargando información del padrón...</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="detalle-padron__mensaje detalle-padron__mensaje--error">
                {error}
            </div>
        );
    }

    if (!padron) {
        return (
            <div className="detalle-padron__mensaje">
                No se encontró la información del padrón.
            </div>
        );
    }

    const ruta = padron.ruta || {};

    const vehiculos = Array.isArray(padron.vehiculos)
        ? padron.vehiculos
        : [];

    const activo = estaActivo(padron.estado);

    const gestionarVehiculos = onVehiculos || onVerVehiculos;

    const distritoOrigen =
        ruta.distrito_origen ||
        ruta.nombre_distrito_origen;

    const distritoDestino =
        ruta.distrito_destino ||
        ruta.nombre_distrito_destino;

    const localidadOrigen = ruta.localidad_origen;
    const localidadDestino = ruta.localidad_destino;

    return (
        <main className="detalle-padron">

            {/* ENCABEZADO */}

            <header className="detalle-padron__header">

                <div className="detalle-padron__encabezado-info">

                    <div>
                        <span className="detalle-padron__eyebrow">
                            GESTIÓN DE PADRONES DE REGULAR
                        </span>

                        <h2 className="detalle-padron__titulo">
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
                        <span className="detalle-padron__estado-punto"></span>
                        {activo ? "ACTIVO" : "INACTIVO"}
                    </span>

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

                <div className="detalle-padron__indicador">
                    <div className="detalle-padron__indicador-icono">
                        <FaBus />
                    </div>

                    <div>
                        <strong>{vehiculos.length}</strong>
                        <span>Vehículos asignados</span>
                    </div>
                </div>

                <div className="detalle-padron__indicador">
                    <div className="detalle-padron__indicador-icono">
                        ⌖
                    </div>

                    <div>
                        <strong>
                            {padron.ruta ? "Registrada" : "Sin ruta"}
                        </strong>
                        <span>Ruta autorizada</span>
                    </div>
                </div>

                <div className="detalle-padron__indicador">
                    <div className="detalle-padron__indicador-icono">
                        ✓
                    </div>

                    <div>
                        <strong>
                            {activo ? "Activo" : "Inactivo"}
                        </strong>
                        <span>Estado del padrón</span>
                    </div>
                </div>

            </section>


            {/* INFORMACIÓN GENERAL */}

            <section className="detalle-padron__seccion">

                <div className="detalle-padron__seccion-header">
                    <h3>INFORMACIÓN GENERAL</h3>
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
                        etiqueta="Razón social"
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


            {/* RUTA AUTORIZADA */}

            <section className="detalle-padron__seccion">

                <div className="detalle-padron__seccion-header">
                    <h3>RUTA AUTORIZADA</h3>
                </div>

                {padron.ruta ? (

                    <>

                        <div className="detalle-padron__region">

                            <div className="detalle-padron__region-icono">
                                ⌖
                            </div>

                            <div className="detalle-padron__region-contenido">
                                <strong>Ámbito de operación</strong>
                                <span>{REGION_SERVICIO}</span>
                            </div>

                        </div>


                        <div className="detalle-padron__ruta-bloques">

                            {/* ORIGEN */}

                            <div className="detalle-padron__ruta-bloque">

                                <div className="detalle-padron__ruta-bloque-header">
                                    <span className="detalle-padron__ruta-bloque-icono">
                                        A
                                    </span>

                                    <strong>ORIGEN</strong>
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
                                        valor={distritoOrigen}
                                    />

                                    <Dato
                                        etiqueta="Localidad"
                                        valor={localidadOrigen}
                                    />

                                </div>

                            </div>


                            {/* DESTINO */}

                            <div className="detalle-padron__ruta-bloque">

                                <div className="detalle-padron__ruta-bloque-header">
                                    <span className="detalle-padron__ruta-bloque-icono">
                                        B
                                    </span>

                                    <strong>DESTINO</strong>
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
                                        valor={distritoDestino}
                                    />

                                    <Dato
                                        etiqueta="Localidad"
                                        valor={localidadDestino}
                                    />

                                </div>

                            </div>

                        </div>


                        {/* RESUMEN DE RUTA */}

                        <div className="detalle-padron__ruta-resumen">

                            <strong>RECORRIDO AUTORIZADO</strong>

                            <p>
                                {mostrarValor(distritoOrigen)}
                                {" → "}
                                {mostrarValor(distritoDestino)}
                            </p>

                        </div>

                    </>

                ) : (

                    <div className="detalle-padron__rutas-sin-seleccion">
                        No se ha registrado una ruta para este padrón.
                    </div>

                )}

            </section>


            {/* VEHÍCULOS ASIGNADOS */}

            <section className="detalle-padron__seccion">

                <div className="detalle-padron__seccion-header">

                    <h3>VEHÍCULOS ASIGNADOS</h3>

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
                                    vehiculo.id_vehiculo ||
                                    vehiculo.placa ||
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
                                        {mostrarValor(
                                            vehiculo.estado_asignacion || "ACTIVO"
                                        )}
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
                                        valor={formatearFecha(vehiculo.fecha_expedicion)}
                                    />

                                    <Dato
                                        etiqueta="Fecha de vencimiento"
                                        valor={formatearFecha(vehiculo.fecha_vencimiento)}
                                    />

                                    <Dato
                                        etiqueta="Fecha de inicio"
                                        valor={formatearFecha(vehiculo.fecha_inicio)}
                                    />

                                </div>


                                {(vehiculo.observaciones_vehiculo ||
                                    vehiculo.observaciones ||
                                    vehiculo.observacion_asignacion) && (

                                        <div className="detalle-padron__observacion-vehiculo">

                                            <strong>Observaciones</strong>

                                            <p>
                                                {mostrarValor(
                                                    vehiculo.observaciones_vehiculo ||
                                                    vehiculo.observaciones ||
                                                    vehiculo.observacion_asignacion
                                                )}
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

                        <h4>No hay vehículos asignados</h4>

                        <p>
                            Este padrón todavía no cuenta con vehículos registrados.
                        </p>

                        {activo && gestionarVehiculos && (
                            <button
                                type="button"
                                className="detalle-padron__btn-vehiculos"
                                onClick={gestionarVehiculos}
                            >
                                <FaBus />
                                Agregar vehículos
                            </button>
                        )}

                    </div>

                )}

            </section>


            {/* INFORMACIÓN ADICIONAL */}

            <section className="detalle-padron__seccion">

                <div className="detalle-padron__seccion-header">
                    <h3>INFORMACIÓN ADICIONAL</h3>
                </div>

                {padron.observacion && (

                    <div className="detalle-padron__observacion-padron">
                        <strong>Observaciones del padrón</strong>
                        <p>{padron.observacion}</p>
                    </div>

                )}

                <div className="detalle-padron__auditoria">

                    <Dato
                        etiqueta="Fecha de registro"
                        valor={formatearFecha(
                            padron.fecha_creacion || padron.fecha_registro
                        )}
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


export default DetallePadronRegular;
