import {
    useMemo,
    useState
} from "react";
import BajaNominaHeader
    from "../../components/bajaNomina/BajaNominaHeader";

import BajaNominaSearch
    from "../../components/bajaNomina/BajaNominaSearch";

import BajaNominaCard
    from "../../components/bajaNomina/BajaNominaCard";

import BajaNominaModal
    from "../../components/bajaNomina/BajaNominaModal";

import useBajaNomina
    from "../../hooks/useBajaNomina";


function BajaNominaPage() {

    // =====================================================
    // HOOK
    // =====================================================

    const {

        bajasNomina,

        empresas,

        observados,

        loading,

        loadingDatos,

        loadingObservados,

        completando,
        procesando,

        cargarBajasNomina,

        cargarDatosFormulario,

        procesarBajaNomina,

        completarBajaNomina

    } = useBajaNomina();


    // =====================================================
    // MODAL
    // =====================================================

    const [
        openModal,
        setOpenModal
    ] = useState(false);


    // =====================================================
    // MODO DEL MODAL
    //
    // crear
    // editar
    // detalle
    // =====================================================

    const [
        modoModal,
        setModoModal
    ] = useState("crear");


    // =====================================================
    // REGISTRO SELECCIONADO
    // =====================================================

    const [
        bajaNominaSeleccionada,
        setBajaNominaSeleccionada
    ] = useState(null);


    // =====================================================
    // BÚSQUEDA
    // =====================================================

    const [
        search,
        setSearch
    ] = useState("");
    // =====================================================
    // FILTRO POR AÑO
    // =====================================================

    const anioActual =
        new Date().getFullYear();

    const [
        anio,
        setAnio
    ] = useState(
        anioActual
    );

    const anios =
        Array.from(
            {
                length: 10
            },
            (_, index) =>
                anioActual - index
        );

    // =================================================
    // FILTRO
    // =================================================
    const bajasNominaFiltradas =
        useMemo(() => {

            return bajasNomina.filter(
                (baja) => {

                    // =================================================
                    // FILTRO POR AÑO
                    // =================================================

                    const fechaCreacion =
                        baja.fecha_creacion
                            ? String(baja.fecha_creacion)
                            : "";

                    const anioBaja =
                        Number(
                            fechaCreacion.substring(
                                0,
                                4
                            )
                        );

                    const coincideAnio =
                        anioBaja === anio;


                    // =================================================
                    // FILTRO DE BÚSQUEDA
                    // =================================================

                    const texto = (

                        `${baja.expediente || ""} ` +
                        `${baja.nombres || ""} ` +
                        `${baja.dni || ""} ` +
                        `${baja.numero_recepcion || ""}`

                    ).toLowerCase();


                    const coincideBusqueda =
                        texto.includes(
                            search
                                .toLowerCase()
                                .trim()
                        );


                    return (
                        coincideAnio &&
                        coincideBusqueda
                    );

                }
            );

        }, [
            bajasNomina,
            search,
            anio
        ]);

    // =====================================================
    // ABRIR NUEVO
    // =====================================================

    const abrirNuevaBaja = async () => {

        setBajaNominaSeleccionada(
            null
        );


        setModoModal(
            "crear"
        );


        // =================================================
        // CARGAR EMPRESAS PARA EL FORMULARIO
        // =================================================

        await cargarDatosFormulario();


        setOpenModal(
            true
        );

    };


    // =====================================================
    // ABRIR EDITAR
    // =====================================================
    const abrirEditar = async (baja) => {
        if (
            baja.estado !== "EN PROCESO" ||
            baja.id_observado
        ) {
            return;
        }

        setBajaNominaSeleccionada(baja);
        setModoModal("editar");

        await cargarDatosFormulario();

        setOpenModal(true);
    };
    // =====================================================
    // VER DETALLES
    // =====================================================

    const abrirDetalles = (
        baja
    ) => {

        setBajaNominaSeleccionada(
            baja
        );


        setModoModal(
            "detalle"
        );


        setOpenModal(
            true
        );

    };

    // =====================================================
    // PROCESAR BAJA
    // =====================================================

    const handleProcesar = async (
        idBajaNomina,
        idObservado
    ) => {

        const resultado =
            await procesarBajaNomina(

                idBajaNomina,

                idObservado

            );


        // =================================================
        // ACTUALIZAR REGISTRO SELECCIONADO
        //
        // Esto permite que el detalle muestre inmediatamente
        // Estado Operativo, Observación, Respuesta y Detalles.
        // =================================================

        setBajaNominaSeleccionada(
            resultado
        );


        return resultado;

    };
    // =====================================================
    // COMPLETAR BAJA
    // =====================================================

    const handleCompletar = async (
        idBajaNomina,
        numeroRecepcion
    ) => {
        const resultado = await completarBajaNomina(
            idBajaNomina,
            numeroRecepcion
        );

        setBajaNominaSeleccionada(resultado);

        return resultado;
    };
    // =====================================================
    // CERRAR MODAL
    // =====================================================

    const cerrarModal = () => {

        setOpenModal(
            false
        );


        setBajaNominaSeleccionada(
            null
        );


        setModoModal(
            "crear"
        );

    };


    // =====================================================
    // DESPUÉS DE GUARDAR
    // =====================================================

    const handleSuccess = async () => {

        await cargarBajasNomina();

    };


    // =====================================================
    // RENDER
    // =====================================================

    return (

        <>

            {/* =================================================
                HEADER
            ================================================= */}

            <BajaNominaHeader

                total={
                    bajasNomina.length
                }

                onNuevo={
                    abrirNuevaBaja
                }

            />


            {/* =================================================
                BUSCADOR
            ================================================= */}
            <BajaNominaSearch

                search={
                    search
                }

                setSearch={
                    setSearch
                }

                anio={
                    anio
                }

                setAnio={
                    setAnio
                }

                anios={
                    anios
                }

                onRefresh={
                    cargarBajasNomina
                }

            />
            {/* =================================================
                TARJETAS
            ================================================= */}

            <BajaNominaCard

                bajasNomina={
                    bajasNominaFiltradas
                }

                loading={
                    loading
                }

                onVerDetalles={
                    abrirDetalles
                }

                onEditar={
                    abrirEditar
                }

            />


            {/* =================================================
                MODAL
            ================================================= */}

            <BajaNominaModal

                open={
                    openModal
                }

                onClose={
                    cerrarModal
                }

                onSuccess={
                    handleSuccess
                }

                modo={
                    modoModal
                }

                bajaNomina={
                    bajaNominaSeleccionada
                }

                empresas={
                    empresas
                }

                loadingDatos={
                    loadingDatos
                }

                // =================================================
                // OBSERVACIONES
                // =================================================

                observados={
                    observados
                }

                loadingObservados={
                    loadingObservados
                }

                // =================================================
                // PROCESAMIENTO
                // =================================================

                onProcesar={
                    handleProcesar
                }

                procesando={
                    procesando
                }
                onCompletar={handleCompletar}
                completando={completando}

            />

        </>

    );

}


export default BajaNominaPage;