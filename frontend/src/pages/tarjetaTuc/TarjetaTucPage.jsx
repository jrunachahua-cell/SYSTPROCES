import {
    useEffect,
    useMemo,
    useState
} from "react";

import useTarjetasTuc
    from "../../hooks/useTarjetasTuc";


import TarjetaTucHeader
    from "../../components/tarjetaTuc/TarjetaTucHeader";


import TarjetaTucSearch
    from "../../components/tarjetaTuc/TarjetaTucSearch";


import TarjetaTucTable
    from "../../components/tarjetaTuc/TarjetaTucTable";


import TarjetaTucModal
    from "../../components/tarjetaTuc/TarjetaTucModal";
import tipoServicioService from "../../services/tipoServicioService";
import condicionTarjetaService
    from "../../services/condicionTarjetaService";


function TarjetaTucPage() {


    // =====================================================
    // TARJETAS TUC
    // =====================================================

    const {

        tarjetas = [],

        loading,

        error,

        total,

        devueltas,

        erroresImpresion,

        cargarTarjetas

    } = useTarjetasTuc();


    // =====================================================
    // LISTAS AUXILIARES
    // =====================================================

    const [
        tiposServicio,
        setTiposServicio
    ] = useState([]);


    const [
        condiciones,
        setCondiciones
    ] = useState([]);


    // =====================================================
    // MODAL
    // =====================================================

    const [
        openModal,
        setOpenModal
    ] = useState(false);


    // =====================================================
    // TARJETA A EDITAR
    // =====================================================

    const [
        tarjetaEditar,
        setTarjetaEditar
    ] = useState(null);


    // =====================================================
    // BÚSQUEDA
    // =====================================================

    const [
        search,
        setSearch
    ] = useState("");


    // =====================================================
    // FILTRO CONDICIÓN
    // =====================================================

    const [
        condicionFiltro,
        setCondicionFiltro
    ] = useState("");


    // =====================================================
    // FILTRO TIPO DE SERVICIO
    // =====================================================

    const [
        tipoServicioFiltro,
        setTipoServicioFiltro
    ] = useState("");


    // =====================================================
    // CARGAR LISTAS AUXILIARES
    // =====================================================

    useEffect(() => {

        const cargarDatosAuxiliares = async () => {

            try {

                const [
                    tipos,
                    condicionesData
                ] = await Promise.all([

                    tipoServicioService.listar(),

                    condicionTarjetaService.listar()

                ]);


                setTiposServicio(

                    Array.isArray(tipos)
                        ? tipos
                        : []

                );


                setCondiciones(

                    Array.isArray(
                        condicionesData
                    )
                        ? condicionesData
                        : []

                );

            }

            catch (error) {

                console.error(
                    "Error al cargar datos de Tarjeta TUC:",
                    error
                );

                setTiposServicio([]);

                setCondiciones([]);

            }

        };


        cargarDatosAuxiliares();

    }, []);


    // =====================================================
    // NUEVA TARJETA
    // =====================================================

    const handleNuevo = () => {

        setTarjetaEditar(null);

        setOpenModal(true);

    };


    // =====================================================
    // EDITAR TARJETA
    // =====================================================

    const handleEditar = (tarjeta) => {

        setTarjetaEditar(tarjeta);

        setOpenModal(true);

    };


    // =====================================================
    // CERRAR MODAL
    // =====================================================

    const handleCerrarModal = () => {

        setOpenModal(false);

        setTarjetaEditar(null);

    };


    // =====================================================
    // FILTRAR TARJETAS
    // =====================================================

    const tarjetasFiltradas = useMemo(() => {

        const texto =
            search
                .trim()
                .toLowerCase();


        return tarjetas.filter(
            (tarjeta) => {


                // =========================================
                // BÚSQUEDA
                // =========================================

                const textoTarjeta = (

                    `${tarjeta.serie || ""} ` +

                    `${tarjeta.placa || ""} ` +

                    `${tarjeta.empresa || ""} ` +

                    `${tarjeta.tipo_servicio || ""} ` +

                    `${tarjeta.condicion_tarjeta || ""} ` +

                    `${tarjeta.error_impresion || ""}`

                ).toLowerCase();


                const coincideBusqueda =

                    !texto

                    ||

                    textoTarjeta.includes(texto);


                // =========================================
                // CONDICIÓN
                // =========================================

                const coincideCondicion =

                    !condicionFiltro

                    ||

                    String(
                        tarjeta.id_condicion_tarjeta
                    )

                    ===

                    String(
                        condicionFiltro
                    );


                // =========================================
                // TIPO DE SERVICIO
                // =========================================

                const coincideTipoServicio =

                    !tipoServicioFiltro

                    ||

                    String(
                        tarjeta.id_tipo_servicio
                    )

                    ===

                    String(
                        tipoServicioFiltro
                    );


                return (

                    coincideBusqueda

                    &&

                    coincideCondicion

                    &&

                    coincideTipoServicio

                );

            }
        );

    }, [

        tarjetas,

        search,

        condicionFiltro,

        tipoServicioFiltro

    ]);


    // =====================================================
    // RENDER
    // =====================================================

    return (

        <>


            {/* =================================================
                HEADER
            ================================================= */}

            <TarjetaTucHeader

                total={
                    total
                }

                devueltas={
                    devueltas
                }

                erroresImpresion={
                    erroresImpresion
                }

                onNuevo={
                    handleNuevo
                }

            />


            {/* =================================================
                BÚSQUEDA Y FILTROS
            ================================================= */}

            <TarjetaTucSearch

                search={
                    search
                }

                setSearch={
                    setSearch
                }

                condicionFiltro={
                    condicionFiltro
                }

                setCondicionFiltro={
                    setCondicionFiltro
                }

                tipoServicioFiltro={
                    tipoServicioFiltro
                }

                setTipoServicioFiltro={
                    setTipoServicioFiltro
                }

                condiciones={
                    condiciones
                }

                tiposServicio={
                    tiposServicio
                }

                onRefresh={
                    cargarTarjetas
                }

            />


            {/* =================================================
                ERROR
            ================================================= */}

            {error && (

                <div className="tarjeta-tuc-error">

                    {error}

                </div>

            )}


            {/* =================================================
                TABLA
            ================================================= */}

            <TarjetaTucTable

                tarjetas={
                    tarjetasFiltradas
                }

                loading={
                    loading
                }

                onEditar={
                    handleEditar
                }

            />


            {/* =================================================
                MODAL
            ================================================= */}

            <TarjetaTucModal

                open={
                    openModal
                }

                tarjeta={
                    tarjetaEditar
                }

                onClose={
                    handleCerrarModal
                }

                onSuccess={
                    cargarTarjetas
                }

            />

        </>

    );

}


export default TarjetaTucPage;