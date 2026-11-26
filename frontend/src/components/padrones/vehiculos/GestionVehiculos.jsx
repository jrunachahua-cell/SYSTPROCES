
import React, { useEffect, useState } from "react";

import useVehiculo from "../../../hooks/useVehiculo";
import useCatalogosVehiculo from "../../../hooks/useCatalogosVehiculo";

import BuscadorVehiculo from "./BuscadorVehiculo";
import ResultadoBusquedaVehiculo from "./ResultadoBusquedaVehiculo";
import FormularioVehiculo from "./FormularioVehiculo";
import FormularioAsignacion from "./FormularioAsignacion";
import ModalBajaVehiculo from "./ModalBajaVehiculo";

import "../../../styles/padrones/vehiculos/gestionVehiculos.css";

function GestionVehiculos({
    tipoPadron = "turistico",
    idPadron,
    padron,
    onVolver,
    onPadronActualizado
}) {
    const tipo = String(tipoPadron || "turistico")
        .trim()
        .toLowerCase()
        .replace(/_/g, "-");

    const TIPOS_PADRON = {
        turistico: {
            nombre: "Turístico",
            etiqueta: "TURÍSTICO"
        },
        "auto-colectivo": {
            nombre: "Auto Colectivo",
            etiqueta: "AUTO COLECTIVO"
        },
        privado: {
            nombre: "Privado",
            etiqueta: "PRIVADO"
        },
        regular: {
            nombre: "Regular",
            etiqueta: "REGULAR"
        },
        trabajadores: {
            nombre: "Trabajadores",
            etiqueta: "TRABAJADORES"
        }
    };

    const configuracionPadron =
        TIPOS_PADRON[tipo] || TIPOS_PADRON.turistico;

    const nombrePadron = configuracionPadron.nombre;
    const etiquetaPadron = configuracionPadron.etiqueta;
    const identificadorPadron = Number(
        idPadron ??
        padron?.id_padron ??
        padron?.id_padron_privado
    );

    const {
        vehiculo,
        historial,
        cargando,
        procesandoBaja,
        procesandoAsignacion,
        procesandoReasignacion,
        error,
        mensaje,
        buscarPorPlaca,
        consultarHistorial,
        darDeBaja,
        asignarVehiculo,
        asignarVehiculoExistente,
        limpiar,
        setError,
        setMensaje
    } = useVehiculo();

    const {
        tiposPropiedad,
        tiposDocumento,
        cargandoCatalogos,
        errorCatalogos
    } = useCatalogosVehiculo();

    const [placaBuscada, setPlacaBuscada] = useState("");

    const [vehiculosActivos, setVehiculosActivos] = useState(
        Array.isArray(padron?.vehiculos) ? padron.vehiculos : []
    );

    const [mostrarFormularioVehiculo, setMostrarFormularioVehiculo] =
        useState(false);

    const [mostrarFormularioAsignacion, setMostrarFormularioAsignacion] =
        useState(false);

    const [mostrarModalBaja, setMostrarModalBaja] = useState(false);
    const [mostrarHistorial, setMostrarHistorial] = useState(false);

    const [datosBusqueda, setDatosBusqueda] = useState(null);

    // =====================================================
    // SINCRONIZAR PADRÓN Y VEHÍCULOS
    // =====================================================

    useEffect(() => {
        setVehiculosActivos(
            Array.isArray(padron?.vehiculos) ? padron.vehiculos : []
        );
    }, [
        padron?.id_padron,
        padron?.id_padron_privado,
        padron?.vehiculos
    ]);

    useEffect(() => {
        limpiar();

        setDatosBusqueda(null);
        setPlacaBuscada("");
        setMostrarFormularioVehiculo(false);
        setMostrarFormularioAsignacion(false);
        setMostrarModalBaja(false);
        setMostrarHistorial(false);
    }, [identificadorPadron, tipo, limpiar]);

    // =====================================================
    // ACTUALIZAR DETALLE DEL PADRÓN
    // =====================================================

    const actualizarFlota = async () => {
        if (typeof onPadronActualizado !== "function") {
            return;
        }

        try {
            const detalleActualizado = await onPadronActualizado(
                identificadorPadron,
                tipo
            );

            if (Array.isArray(detalleActualizado?.vehiculos)) {
                setVehiculosActivos(detalleActualizado.vehiculos);
            }
        } catch {
            // No invalidar la operación principal por una actualización visual.
        }
    };

    // =====================================================
    // BUSCAR VEHÍCULO POR PLACA
    // =====================================================

    const ejecutarBusqueda = async (placa) => {
        setMostrarFormularioVehiculo(false);
        setMostrarFormularioAsignacion(false);
        setMostrarModalBaja(false);
        setMostrarHistorial(false);
        setDatosBusqueda(null);

        setError("");
        setMensaje("");

        const placaNormalizada = String(placa ?? "")
            .trim()
            .toUpperCase();

        if (!placaNormalizada) {
            setError("Ingrese una placa para realizar la búsqueda.");
            return;
        }

        setPlacaBuscada(placaNormalizada);

        try {
            const respuesta = await buscarPorPlaca(placaNormalizada);

            setDatosBusqueda(respuesta);

            if (respuesta?.resultado === "NUEVO_VEHICULO") {
                setMostrarFormularioVehiculo(true);
            }
        } catch {
            setDatosBusqueda(null);
        }
    };

    // =====================================================
    // REGISTRAR VEHÍCULO NUEVO
    // =====================================================

    const guardarVehiculoNuevo = async (datosVehiculo) => {
        if (
            !Number.isInteger(identificadorPadron) ||
            identificadorPadron <= 0
        ) {
            setError(`No se ha seleccionado un padrón ${nombrePadron} válido.`);
            return;
        }

        try {
            await asignarVehiculo(
                {
                    id_padron: identificadorPadron,
                    vehiculo: datosVehiculo
                },
                tipo
            );

            setMostrarFormularioVehiculo(false);

            await actualizarFlota();
            await ejecutarBusqueda(datosVehiculo.placa);
        } catch (error) {
            console.error("Error al registrar vehículo:", error);
        }
    };

    // =====================================================
    // ASIGNAR VEHÍCULO EXISTENTE
    // =====================================================

    const guardarAsignacionExistente = async (datos) => {
        if (
            !Number.isInteger(identificadorPadron) ||
            identificadorPadron <= 0
        ) {
            setError(`No se ha seleccionado un padrón ${nombrePadron} válido.`);
            return;
        }

        const idVehiculo = Number(datosBusqueda?.vehiculo?.id_vehiculo);

        if (!Number.isInteger(idVehiculo) || idVehiculo <= 0) {
            setError("No se encontró el identificador del vehículo.");
            return;
        }

        try {
            await asignarVehiculoExistente(
                {
                    id_padron: identificadorPadron,
                    id_vehiculo: idVehiculo,
                    ...datos
                },
                tipo
            );

            setMostrarFormularioAsignacion(false);

            await actualizarFlota();
            await ejecutarBusqueda(placaBuscada);
        } catch (error) {
            console.error("Error al asignar vehículo existente:", error);
        }
    };

    // =====================================================
    // DAR DE BAJA
    // =====================================================

    const ejecutarBaja = async (observacion) => {
        if (!placaBuscada) {
            setError("No se ha seleccionado una placa para dar de baja.");
            return;
        }

        try {
            await darDeBaja(placaBuscada, observacion);

            setMostrarModalBaja(false);

            await actualizarFlota();

            const respuesta = await buscarPorPlaca(placaBuscada);

            setDatosBusqueda(respuesta);
            setMostrarHistorial(false);
        } catch {
            // El hook administra el error.
        }
    };

    // =====================================================
    // CONSULTAR HISTORIAL
    // =====================================================

    const abrirHistorial = async () => {
        if (!placaBuscada) return;

        try {
            await consultarHistorial(placaBuscada);
            setMostrarHistorial(true);
        } catch {
            setMostrarHistorial(false);
        }
    };

    // =====================================================
    // ABRIR BAJA DESDE UNA TARJETA
    // =====================================================

    const abrirBajaDesdeTarjeta = (placa) => {
        setPlacaBuscada(placa);
        setDatosBusqueda(null);

        setMostrarFormularioVehiculo(false);
        setMostrarFormularioAsignacion(false);
        setMostrarHistorial(false);

        setError("");
        setMensaje("");

        setMostrarModalBaja(true);
    };

    // =====================================================
    // CANCELAR FORMULARIOS
    // =====================================================

    const cancelarFormulario = () => {
        setMostrarFormularioVehiculo(false);
        setMostrarFormularioAsignacion(false);
        setError("");
    };

    // =====================================================
    // LIMPIAR BUSCADOR
    // =====================================================

    const limpiarBusqueda = () => {
        limpiar();

        setDatosBusqueda(null);
        setPlacaBuscada("");

        setMostrarFormularioVehiculo(false);
        setMostrarFormularioAsignacion(false);
        setMostrarModalBaja(false);
        setMostrarHistorial(false);
    };

    return (
        <section className="gestion-vehiculos">

            {/* ENCABEZADO */}

            <header className="gestion-vehiculos__header">
                <div>
                    <span className="gestion-vehiculos__eyebrow">
                        ADMINISTRACIÓN DE FLOTA
                    </span>

                    <h2>Gestión de vehículos</h2>
                    <p>
                        Consulta, registra y administra los vehículos
                        asignados al padrón {nombrePadron}.
                    </p>
                </div>
            </header>

            {/* PADRÓN SELECCIONADO */}

            <div className="gestion-vehiculos__padron">

                <div className="gestion-vehiculos__padron-informacion">
                    <span className="gestion-vehiculos__padron-etiqueta">
                        {`PADRÓN ${etiquetaPadron} SELECCIONADO`}
                    </span>
                    <h3 className="gestion-vehiculos__padron-empresa">
                        {padron?.razon_social ||
                            padron?.empresa?.razon_social ||
                            "Empresa no identificada"}
                    </h3>

                    <div className="gestion-vehiculos__padron-datos">
                        <div>
                            <span>Código del padrón</span>
                            <strong>
                                {padron?.codigo_nuevo ||
                                    `#${identificadorPadron}`}
                            </strong>
                        </div>

                        <div>
                            <span>Número de autorización</span>
                            <strong>
                                {padron?.numero_autorizacion || "—"}
                            </strong>
                        </div>
                    </div>

                </div>

                {onVolver && (
                    <button
                        type="button"
                        className="gestion-vehiculos__volver"
                        onClick={onVolver}
                    >
                        ← Volver al padrón
                    </button>
                )}

            </div>

            {/* FLOTA ACTUAL */}

            <section className="gestion-vehiculos__lista">

                <div className="gestion-vehiculos__lista-header">
                    <div>
                        <span className="gestion-vehiculos__eyebrow">
                            FLOTA DEL PADRÓN
                        </span>

                        <h3>Vehículos actualmente asignados</h3>

                        <p>
                            Estas unidades mantienen una asignación activa
                            en este padrón.
                        </p>
                    </div>

                    <span className="gestion-vehiculos__contador">
                        {vehiculosActivos.length} activos
                    </span>
                </div>

                {vehiculosActivos.length > 0 ? (
                    <div className="gestion-vehiculos__lista-grid">

                        {vehiculosActivos.map((item) => (
                            <article
                                className="gestion-vehiculos__tarjeta"
                                key={item.id_padron_vehiculo}
                            >
                                <div className="gestion-vehiculos__tarjeta-header">
                                    <div>
                                        <span>PLACA DEL VEHÍCULO</span>
                                        <h4>{item.placa}</h4>
                                    </div>

                                    <span className="gestion-vehiculos__estado-activo">
                                        <i />
                                        ACTIVO
                                    </span>
                                </div>

                                <div className="gestion-vehiculos__tarjeta-datos">

                                    <div>
                                        <span>Fabricación</span>
                                        <strong>
                                            {item.anio_fabricacion ?? "—"}
                                        </strong>
                                    </div>

                                    <div>
                                        <span>Modificación</span>
                                        <strong>
                                            {item.anio_modificacion ?? "—"}
                                        </strong>
                                    </div>

                                    <div>
                                        <span>Asientos</span>
                                        <strong>
                                            {item.numero_asientos ?? "—"}
                                        </strong>
                                    </div>

                                    <div>
                                        <span>Pasajeros</span>
                                        <strong>
                                            {item.numero_pasajeros ?? "—"}
                                        </strong>
                                    </div>

                                    <div>
                                        <span>Propiedad</span>
                                        <strong>
                                            {item.tipo_propiedad || "—"}
                                        </strong>
                                    </div>

                                    <div>
                                        <span>Autorización</span>
                                        <strong>
                                            {item.numero_autorizacion || "—"}
                                        </strong>
                                    </div>

                                </div>

                                <div className="gestion-vehiculos__tarjeta-acciones">
                                    <button
                                        type="button"
                                        className="gestion-vehiculos__accion-consultar"
                                        onClick={() => ejecutarBusqueda(item.placa)}
                                    >
                                        Consultar / historial
                                    </button>

                                    <button
                                        type="button"
                                        className="gestion-vehiculos__accion-baja"
                                        onClick={() =>
                                            abrirBajaDesdeTarjeta(item.placa)
                                        }
                                    >
                                        Dar de baja
                                    </button>
                                </div>
                            </article>
                        ))}

                    </div>
                ) : (
                    <div className="gestion-vehiculos__lista-vacia">
                        <span>🚐</span>

                        <strong>No hay vehículos asignados</strong>

                        <p>
                            Puedes buscar una placa para registrar un vehículo
                            nuevo o recuperar uno que tenga historial.
                        </p>
                    </div>
                )}

            </section>

            {/* BUSCADOR */}

            <BuscadorVehiculo
                placa={placaBuscada}
                cargando={cargando}
                onBuscar={ejecutarBusqueda}
                onLimpiar={limpiarBusqueda}
            />

            {/* MENSAJES */}

            {mensaje && (
                <div className="gestion-vehiculos__mensaje">
                    {mensaje}
                </div>
            )}

            {error && (
                <div className="gestion-vehiculos__error">
                    {error}
                </div>
            )}

            {errorCatalogos && (
                <div className="gestion-vehiculos__error">
                    {errorCatalogos}
                </div>
            )}

            {/* RESULTADO DE BÚSQUEDA */}

            {datosBusqueda &&
                !mostrarFormularioVehiculo &&
                !mostrarFormularioAsignacion && (
                    <ResultadoBusquedaVehiculo
                        respuesta={datosBusqueda}
                        placa={placaBuscada}
                        mostrarHistorial={mostrarHistorial}
                        historial={historial}
                        onAsignar={() =>
                            setMostrarFormularioAsignacion(true)
                        }
                        onBaja={() => setMostrarModalBaja(true)}
                        onHistorial={abrirHistorial}
                    />
                )}

            {/* FORMULARIO VEHÍCULO NUEVO */}

            {mostrarFormularioVehiculo && (
                <FormularioVehiculo
                    placa={placaBuscada}
                    procesando={procesandoAsignacion}
                    tiposPropiedad={tiposPropiedad}
                    tiposDocumento={tiposDocumento}
                    cargandoCatalogos={cargandoCatalogos}
                    onGuardar={guardarVehiculoNuevo}
                    onCancelar={cancelarFormulario}
                />
            )}

            {/* FORMULARIO ASIGNACIÓN */}

            {mostrarFormularioAsignacion && (
                <FormularioAsignacion
                    vehiculo={datosBusqueda?.vehiculo}
                    padron={datosBusqueda?.padron}
                    tiposPropiedad={tiposPropiedad}
                    tiposDocumento={tiposDocumento}
                    cargandoCatalogos={cargandoCatalogos}
                    procesando={procesandoReasignacion}
                    onGuardar={guardarAsignacionExistente}
                    onCancelar={cancelarFormulario}
                />
            )}

            {/* MODAL DE BAJA */}

            {mostrarModalBaja && (
                <ModalBajaVehiculo
                    placa={placaBuscada}
                    procesando={procesandoBaja}
                    onConfirmar={ejecutarBaja}
                    onCancelar={() => setMostrarModalBaja(false)}
                />
            )}

        </section>
    );
}

export default GestionVehiculos;
