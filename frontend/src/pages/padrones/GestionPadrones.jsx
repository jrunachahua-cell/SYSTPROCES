
import React, { useState } from "react";

// =========================================
// COMPONENTES GENERALES
// =========================================

import SelectorPadrones from "../../components/padrones/SelectorPadrones";
import NavegacionPadron from "../../components/padrones/NavegacionPadron";
import GestionVehiculos from "../../components/padrones/vehiculos/GestionVehiculos";

// =========================================
// COMPONENTES TURÍSTICO
// =========================================

import ListaPadronesTuristicos from "../../components/padrones/turistico/ListaPadronesTuristicos";
import FormularioPadronTuristico from "../../components/padrones/turistico/FormularioPadronTuristico";
import DetallePadronTuristico from "../../components/padrones/turistico/DetallePadronTuristico";

// =========================================
// COMPONENTES PRIVADO
// =========================================

import ListaPadronesPrivados from "../../components/padrones/privado/ListaPadronesPrivados";
import FormularioPadronPrivado from "../../components/padrones/privado/FormularioPadronPrivado";
import DetallePadronPrivado from "../../components/padrones/privado/DetallePadronPrivado";

// =========================================
// COMPONENTES AUTO COLECTIVO
// =========================================

import ListaPadronesAutoColectivos from "../../components/padrones/auto-colectivo/ListaPadronesAutoColectivos";
import FormularioPadronAutoColectivo from "../../components/padrones/auto-colectivo/FormularioPadronAutoColectivo";
import DetallePadronAutoColectivo from "../../components/padrones/auto-colectivo/DetallePadronAutoColectivo";

// =========================================
// COMPONENTES REGULAR
// =========================================

import ListaPadronesRegulares from "../../components/padrones/regular/ListaPadronesRegulares";
import FormularioPadronRegular from "../../components/padrones/regular/FormularioPadronRegular";
import DetallePadronRegular from "../../components/padrones/regular/DetallePadronRegular";

// =========================================
// COMPONENTES TRABAJADORES
// =========================================

import ListaPadronesTrabajadores from "../../components/padrones/trabajadores/ListaPadronesTrabajadores";
import FormularioPadronTrabajadores from "../../components/padrones/trabajadores/FormularioPadronTrabajadores";
import DetallePadronTrabajadores from "../../components/padrones/trabajadores/DetallePadronTrabajadores";

// =========================================
// HOOKS
// =========================================

import usePadronTuristico from "../../hooks/usePadronTuristico";
import usePadronPrivado from "../../hooks/usePadronPrivado";
import usePadronAutoColectivo from "../../hooks/usePadronAutoColectivo";
import usePadronRegular from "../../hooks/usePadronRegular";
import usePadronTrabajadores from "../../hooks/usePadronTrabajadores";

import "../../styles/padrones/gestionPadrones.css";

// =========================================
// CONFIGURACIÓN DE MODALIDADES
// =========================================

const configuracionPadrones = {
    turistico: {
        Lista: ListaPadronesTuristicos,
        Formulario: FormularioPadronTuristico,
        Detalle: DetallePadronTuristico,
        idCampo: "id_padron",
        tieneRutas: true
    },

    "auto-colectivo": {
        Lista: ListaPadronesAutoColectivos,
        Formulario: FormularioPadronAutoColectivo,
        Detalle: DetallePadronAutoColectivo,
        idCampo: "id_padron",
        tieneRutas: false
    },

    privado: {
        Lista: ListaPadronesPrivados,
        Formulario: FormularioPadronPrivado,
        Detalle: DetallePadronPrivado,
        idCampo: "id_padron_privado",
        tieneRutas: false
    },

    regular: {
        Lista: ListaPadronesRegulares,
        Formulario: FormularioPadronRegular,
        Detalle: DetallePadronRegular,
        idCampo: "id_padron",
        tieneRutas: false
    },

    trabajadores: {
        Lista: ListaPadronesTrabajadores,
        Formulario: FormularioPadronTrabajadores,
        Detalle: DetallePadronTrabajadores,
        idCampo: "id_padron",
        tieneRutas: false
    }
};

// =========================================
// COMPONENTE PRINCIPAL
// =========================================

function GestionPadrones() {

    // =========================================
    // ESTADOS GENERALES
    // =========================================

    const [padronSeleccionado, setPadronSeleccionado] = useState(null);
    const [seccionActiva, setSeccionActiva] = useState("padrones");
    const [vistaPadron, setVistaPadron] = useState("lista");
    const [padronParaVehiculos, setPadronParaVehiculos] = useState(null);

    // =========================================
    // HOOKS DE LAS CINCO MODALIDADES
    // =========================================
    // IMPORTANTE:
    // Todos se ejecutan siempre para respetar las reglas de React.

    const hookTuristico = usePadronTuristico();
    const hookPrivado = usePadronPrivado();
    const hookAutoColectivo = usePadronAutoColectivo();
    const hookRegular = usePadronRegular();
    const hookTrabajadores = usePadronTrabajadores();

    // =========================================
    // SELECCIÓN DEL HOOK ACTIVO
    // =========================================

    const hooksPorTipo = {
        turistico: hookTuristico,
        privado: hookPrivado,
        "auto-colectivo": hookAutoColectivo,
        regular: hookRegular,
        trabajadores: hookTrabajadores
    };

    const hookActivo = padronSeleccionado
        ? hooksPorTipo[padronSeleccionado]
        : null;

    const configuracionActiva = padronSeleccionado
        ? configuracionPadrones[padronSeleccionado]
        : null;

    // =========================================
    // UTILIDADES
    // =========================================

    const obtenerIdPadron = (padron) => {
        if (!padron || !configuracionActiva) {
            return null;
        }

        return (
            padron[configuracionActiva.idCampo] ??
            padron.id_padron ??
            padron.id_padron_privado ??
            null
        );
    };

    const estaActivo = (padron) => {
        return (
            padron?.estado === true ||
            padron?.estado === 1 ||
            padron?.estado === "1"
        );
    };

    const limpiarTodosLosHooks = () => {
        const hooks = [
            hookTuristico,
            hookPrivado,
            hookAutoColectivo,
            hookRegular,
            hookTrabajadores
        ];

        hooks.forEach((hook) => {
            hook.limpiarSeleccion();
            hook.setError("");
            hook.setMensaje("");
        });
    };

    // =========================================
    // SELECCIÓN DEL TIPO DE PADRÓN
    // =========================================

    const seleccionarTipoPadron = (tipo) => {
        if (!configuracionPadrones[tipo]) {
            console.error("Tipo de padrón no reconocido:", tipo);
            return;
        }

        limpiarTodosLosHooks();

        setPadronSeleccionado(tipo);
        setSeccionActiva("padrones");
        setVistaPadron("lista");
        setPadronParaVehiculos(null);
    };

    const volverASeleccion = () => {
        limpiarTodosLosHooks();

        setPadronSeleccionado(null);
        setSeccionActiva("padrones");
        setVistaPadron("lista");
        setPadronParaVehiculos(null);
    };

    // =========================================
    // NAVEGACIÓN DE PADRONES
    // =========================================

    const irAListaPadrones = () => {
        if (!hookActivo) return;

        setVistaPadron("lista");
        setSeccionActiva("padrones");
        setPadronParaVehiculos(null);

        hookActivo.limpiarSeleccion();
        hookActivo.setError("");
        hookActivo.setMensaje("");

        hookActivo.cargarPadrones().catch(() => { });
    };

    const nuevoPadron = async () => {
        if (!hookActivo) return;

        setVistaPadron("formulario");

        try {
            await hookActivo.abrirCrear();
        } catch (error) {
            console.error("Error preparando formulario:", error);
        }
    };

    const verDetalle = async (padron) => {
        if (!hookActivo) return;

        hookActivo.setError("");
        hookActivo.setMensaje("");

        try {
            const id = obtenerIdPadron(padron);

            if (!id) {
                throw new Error("No se pudo identificar el padrón.");
            }

            await hookActivo.seleccionarPadron(id);

            setVistaPadron("detalle");
        } catch (error) {
            console.error("Error consultando padrón:", error);
        }
    };

    const editarPadron = async (padron) => {
        if (!hookActivo) return;

        hookActivo.setError("");
        hookActivo.setMensaje("");

        try {
            await hookActivo.abrirEditar(padron);

            setVistaPadron("formulario");
        } catch (error) {
            console.error("Error preparando edición:", error);
        }
    };

    // =========================================
    // GUARDAR PADRÓN
    // =========================================

    const guardarPadron = async (datos) => {
        if (!hookActivo) return;

        try {
            if (hookActivo.modoFormulario === "editar") {
                const id = obtenerIdPadron(
                    hookActivo.padronSeleccionado
                );

                if (!id) {
                    throw new Error(
                        "No se pudo identificar el padrón que desea actualizar."
                    );
                }

                await hookActivo.actualizarPadron(id, datos);

                setVistaPadron("detalle");
            } else {
                await hookActivo.crearPadron(datos);

                setVistaPadron("lista");
            }
        } catch (error) {
            console.error("Error guardando padrón:", error);
        }
    };

    const cancelarFormulario = () => {
        if (!hookActivo) return;

        const eraEdicion =
            hookActivo.modoFormulario === "editar";

        hookActivo.cerrarFormulario();

        setVistaPadron(eraEdicion ? "detalle" : "lista");
    };

    // =========================================
    // GESTIÓN DE VEHÍCULOS
    // =========================================

    const actualizarPadronVehiculos = async (idPadron) => {
        if (!hookActivo) return null;

        const detalle = await hookActivo.seleccionarPadron(idPadron);

        if (detalle) {
            setPadronParaVehiculos(detalle);
        }

        return detalle;
    };

    const abrirVehiculosPadron = async (padron) => {
        if (!hookActivo) return;

        if (!estaActivo(padron)) {
            return;
        }

        try {
            const id = obtenerIdPadron(padron);

            if (!id) {
                return;
            }

            const detalle = await hookActivo.seleccionarPadron(id);

            if (!detalle) {
                return;
            }

            setPadronParaVehiculos(detalle);
            setSeccionActiva("vehiculos");
        } catch (error) {
            console.error(
                "Error al cargar el detalle del padrón:",
                error
            );
        }
    };

    const volverDesdeVehiculos = () => {
        setSeccionActiva("padrones");
        setVistaPadron("detalle");
        setPadronParaVehiculos(null);
    };

    // =========================================
    // RENDERIZAR LISTA, FORMULARIO O DETALLE
    // =========================================

    const renderizarPadrones = () => {
        if (!hookActivo || !configuracionActiva) {
            return null;
        }

        const {
            Lista,
            Formulario,
            Detalle
        } = configuracionActiva;

        // -------------------------------------
        // FORMULARIO
        // -------------------------------------

        if (vistaPadron === "formulario") {
            return (
                <Formulario
                    modo={hookActivo.modoFormulario}
                    padron={hookActivo.padronSeleccionado}
                    empresas={hookActivo.empresas || []}
                    rutas={
                        configuracionActiva.tieneRutas
                            ? hookActivo.rutas || []
                            : []
                    }
                    loadingDatos={hookActivo.loadingDatos}
                    procesando={hookActivo.procesando}
                    cargando={
                        hookActivo.procesando ||
                        hookActivo.loadingDatos
                    }
                    error={hookActivo.error}
                    onGuardar={guardarPadron}
                    onCancelar={cancelarFormulario}
                />
            );
        }

        // -------------------------------------
        // DETALLE
        // -------------------------------------

        if (vistaPadron === "detalle") {
            return (
                <>
                    {hookActivo.mensaje && (
                        <div className="gestion-padrones__mensaje">
                            {hookActivo.mensaje}
                        </div>
                    )}

                    <Detalle
                        padron={hookActivo.padronSeleccionado}
                        loading={hookActivo.cargandoDetalle}
                        error={hookActivo.error}
                        onEditar={editarPadron}
                        onVolver={irAListaPadrones}
                        onVehiculos={abrirVehiculosPadron}
                    />
                </>
            );
        }

        // -------------------------------------
        // LISTA
        // -------------------------------------

        return (
            <>
                {hookActivo.mensaje && (
                    <div className="gestion-padrones__mensaje">
                        {hookActivo.mensaje}
                    </div>
                )}

                <Lista
                    padrones={hookActivo.padrones || []}
                    loading={hookActivo.loading}
                    error={hookActivo.error}

                    // Acciones generales
                    onCrear={nuevoPadron}
                    onRecargar={hookActivo.cargarPadrones}

                    // Nombres de callbacks utilizados
                    // por Turístico, Privado y otros componentes.
                    onDetalle={verDetalle}
                    onSeleccionar={verDetalle}
                    onVerDetalle={verDetalle}

                    onEditar={editarPadron}

                    onVehiculos={abrirVehiculosPadron}
                    onVerVehiculos={abrirVehiculosPadron}
                />
            </>
        );
    };

    // =========================================
    // CONTENIDO DE LAS PESTAÑAS
    // =========================================

    const renderizarContenido = () => {
        switch (seccionActiva) {
            case "padrones":
                return renderizarPadrones();

            case "vehiculos": {
                const idPadron = padronParaVehiculos
                    ? obtenerIdPadron(padronParaVehiculos)
                    : null;

                return idPadron ? (
                    <GestionVehiculos
                        key={`${padronSeleccionado}-${idPadron}`}
                        tipoPadron={padronSeleccionado}
                        idPadron={idPadron}
                        padron={padronParaVehiculos}
                        onVolver={volverDesdeVehiculos}
                        onPadronActualizado={actualizarPadronVehiculos}
                    />
                ) : (
                    <div className="gestion-padrones__mensaje">
                        <p>
                            Seleccione un padrón para administrar sus vehículos.
                        </p>

                        <button
                            type="button"
                            onClick={() => setSeccionActiva("padrones")}
                        >
                            Seleccionar padrón →
                        </button>
                    </div>
                );
            }

            default:
                return null;
        }
    };

    // =========================================
    // RENDER PRINCIPAL
    // =========================================

    return (
        <main className="gestion-padrones">
            <div className="gestion-padrones__contenedor">

                <header className="gestion-padrones__encabezado">
                    <div>
                        <h1>Gestión de Padrones</h1>

                        <p>
                            Administración de padrones y vehículos autorizados.
                        </p>
                    </div>
                </header>

                {!padronSeleccionado ? (
                    <SelectorPadrones
                        onSeleccionar={seleccionarTipoPadron}
                    />
                ) : (
                    <section className="gestion-padrones__modulo">

                        <NavegacionPadron
                            tipoPadron={padronSeleccionado}
                            seccionActiva={seccionActiva}
                            onCambiarSeccion={(seccion) => {
                                if (seccion === "padrones") {
                                    irAListaPadrones();
                                    return;
                                }

                                setSeccionActiva(seccion);

                                hookActivo?.setError("");
                                hookActivo?.setMensaje("");
                            }}
                            onVolver={volverASeleccion}
                        />

                        <div className="gestion-padrones__contenido">
                            {renderizarContenido()}
                        </div>

                    </section>
                )}

            </div>
        </main>
    );
}

export default GestionPadrones;
