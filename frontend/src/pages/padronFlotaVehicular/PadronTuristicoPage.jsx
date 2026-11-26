import {
    useEffect,
    useMemo,
    useState
} from "react";
import PadronTuristicoHeader
    from "../../components/padronFlotaVehicular/PadronTuristicoHeader";

import PadronTuristicoSearch
    from "../../components/padronFlotaVehicular/PadronTuristicoSearch";

import PadronTuristicoCard
    from "../../components/padronFlotaVehicular/PadronTuristicoCard";

import PadronTuristicoModal
    from "../../components/padronFlotaVehicular/PadronTuristicoModal";

import usePadronTuristico
    from "../../hooks/usePadronTuristico";
import useVehiculo
    from "../../hooks/useVehiculo";

import "../../styles/padronFlotaVehicular/padronTuristico.css";


function PadronTuristicoPage() {

    // =====================================================
    // HOOK
    // =====================================================

    const {
        padrones,
        empresas,
        rutas,
        tiposServicio,

        loading,
        loadingDatos,

        error,

        cargarPadrones,

        crearPadron,
        actualizarPadron,

        crearVehiculo,
        actualizarVehiculo

    } = usePadronTuristico();
    // =====================================================
    // HOOK VEHÍCULO
    // =====================================================
    const {
        vehiculo,
        cargando: loadingVehiculo,
        procesandoBaja,
        procesandoAsignacion,
        buscarPorPlaca,
        darDeBaja,
        asignarVehiculo,
        limpiar: limpiarVehiculo
    } = useVehiculo();
    // =====================================================
    // ESTADOS DE LA PÁGINA
    // =====================================================

    const [busqueda, setBusqueda] =
        useState("");

    const [modalAbierto, setModalAbierto] =
        useState(false);

    const [modoModal, setModoModal] =
        useState("crear");

    const [padronSeleccionado, setPadronSeleccionado] =
        useState(null);
    // =====================================================
    // SINCRONIZAR PADRÓN SELECCIONADO
    // =====================================================

    useEffect(() => {

        if (!padronSeleccionado) {
            return;
        }

        const padronActualizado =
            padrones.find(
                (item) =>
                    item.id_padron_turistico ===
                    padronSeleccionado.id_padron_turistico
            );

        if (padronActualizado) {

            setPadronSeleccionado(
                padronActualizado
            );

        }

    }, [
        padrones,
        padronSeleccionado
    ]);
    // =====================================================
    // FILTRO
    // =====================================================

    const padronesFiltrados = useMemo(() => {

        const texto =
            busqueda
                .trim()
                .toLowerCase();


        if (!texto) {

            return padrones;

        }


        return padrones.filter(
            (padron) => {

                const codigo =
                    String(
                        padron.codigo || ""
                    ).toLowerCase();


                const autorizacion =
                    String(
                        padron.numero_autorizacion || ""
                    ).toLowerCase();


                const empresa =
                    String(
                        padron.empresa?.razon_social || ""
                    ).toLowerCase();


                const nombreComercial =
                    String(
                        padron.empresa?.nombre_comercial || ""
                    ).toLowerCase();


                const ruc =
                    String(
                        padron.empresa?.ruc || ""
                    ).toLowerCase();


                return (
                    codigo.includes(texto) ||
                    autorizacion.includes(texto) ||
                    empresa.includes(texto) ||
                    nombreComercial.includes(texto) ||
                    ruc.includes(texto)
                );

            }
        );

    }, [
        padrones,
        busqueda
    ]);


    // =====================================================
    // NUEVO
    // =====================================================

    const handleNuevo = () => {

        setPadronSeleccionado(null);

        setModoModal("crear");

        setModalAbierto(true);

    };


    // =====================================================
    // DETALLES
    // =====================================================

    const handleDetalles = (
        padron
    ) => {

        setPadronSeleccionado(padron);

        setModoModal("detalle");

        setModalAbierto(true);

    };


    // =====================================================
    // EDITAR
    // =====================================================

    const handleEditar = (
        padron
    ) => {

        setPadronSeleccionado(padron);

        setModoModal("editar");

        setModalAbierto(true);

    };


    // =====================================================
    // CERRAR MODAL PRINCIPAL
    // =====================================================

    const handleCerrarModal = () => {

        setModalAbierto(false);

        setPadronSeleccionado(null);

    };


    // =====================================================
    // PADRÓN GUARDADO
    // =====================================================

    const handleGuardado = () => {

        handleCerrarModal();

    };
    // =====================================================
    // VEHÍCULO GUARDADO / ACTUALIZADO / BAJA
    // =====================================================

    const handleVehiculoGuardado = async () => {

        // Actualizar la información de los padrones
        // para que la flota refleje el estado real de BD.
        await cargarPadrones();

    };

    // =====================================================
    // RENDER
    // =====================================================

    return (

        <>

            <div className="padron-turistico-contenedor">

                <PadronTuristicoHeader
                    total={padrones.length}
                    onNuevo={handleNuevo}
                />


                <PadronTuristicoSearch
                    valor={busqueda}
                    onChange={setBusqueda}
                    onActualizar={cargarPadrones}
                    loading={loading}
                />


                {error && (

                    <div className="padron-turistico-error">

                        {error}

                    </div>

                )}


                {loading ? (

                    <div className="padron-turistico-cargando">

                        Cargando padrones turísticos...

                    </div>

                ) : padronesFiltrados.length === 0 ? (

                    <div className="padron-turistico-vacio">

                        <div className="padron-turistico-vacio-icon">

                            📋

                        </div>


                        <h3>

                            No se encontraron padrones

                        </h3>


                        <p>

                            {busqueda

                                ? "No existen registros que coincidan con la búsqueda."

                                : "Todavía no existen padrones turísticos registrados."

                            }

                        </p>

                    </div>

                ) : (

                    <div className="padron-turistico-grid">

                        {padronesFiltrados.map(
                            (padron) => (

                                <PadronTuristicoCard
                                    key={
                                        padron.id_padron_turistico
                                    }
                                    padron={padron}
                                    onDetalles={
                                        handleDetalles
                                    }
                                    onEditar={
                                        handleEditar
                                    }
                                />

                            )
                        )}

                    </div>

                )}


                {modalAbierto && (
                    <PadronTuristicoModal

                        modo={modoModal}

                        padron={padronSeleccionado}

                        empresas={empresas}

                        rutas={rutas}

                        provincias={[]}

                        tiposServicio={tiposServicio}

                        loadingDatos={loadingDatos}

                        crearPadron={crearPadron}

                        actualizarPadron={
                            actualizarPadron
                        }

                        crearVehiculo={
                            crearVehiculo
                        }

                        actualizarVehiculo={
                            actualizarVehiculo
                        }

                        buscarVehiculoPorPlaca={
                            buscarPorPlaca
                        }

                        vehiculoBuscado={
                            vehiculo
                        }

                        buscandoVehiculo={
                            loadingVehiculo
                        }

                        limpiarVehiculoBuscado={
                            limpiarVehiculo
                        }

                        onClose={
                            handleCerrarModal
                        }

                        onGuardado={
                            handleGuardado
                        }
                        onVehiculoGuardado={
                            handleVehiculoGuardado
                        }
                    />

                )}

            </div>

        </>

    );

}


export default PadronTuristicoPage;