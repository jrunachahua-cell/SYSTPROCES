import "../../styles/tarjetaTuc/tarjetaTucSearch.css";

import {
    FaSearch,
    FaSync
} from "react-icons/fa";


function TarjetaTucSearch({

    search,

    setSearch,

    condicionFiltro,

    setCondicionFiltro,

    tipoServicioFiltro,

    setTipoServicioFiltro,

    condiciones = [],

    tiposServicio = [],

    onRefresh

}) {

    return (

        <div className="tarjeta-tuc-search">


            {/* =====================================================
                BUSCADOR
            ===================================================== */}

            <div className="tarjeta-tuc-search-input">

                <FaSearch />

                <input

                    type="text"

                    placeholder="Buscar serie, placa o empresa..."

                    value={search}

                    onChange={(e) =>
                        setSearch(e.target.value)
                    }

                />

            </div>


            {/* =====================================================
                FILTRO CONDICIÓN
            ===================================================== */}

            <select

                className="tarjeta-tuc-search-select"

                value={condicionFiltro}

                onChange={(e) =>
                    setCondicionFiltro(e.target.value)
                }

            >

                <option value="">
                    Todas las condiciones
                </option>


                {Array.isArray(condiciones) &&

                    condiciones.map((condicion) => (

                        <option

                            key={
                                condicion.id_condicion_tarjeta
                            }

                            value={
                                condicion.id_condicion_tarjeta
                            }

                        >

                            {condicion.nombre}

                        </option>

                    ))

                }

            </select>


            {/* =====================================================
                FILTRO TIPO DE SERVICIO
            ===================================================== */}

            <select

                className="tarjeta-tuc-search-select"

                value={tipoServicioFiltro}

                onChange={(e) =>
                    setTipoServicioFiltro(e.target.value)
                }

            >

                <option value="">
                    Todos los tipos de servicio
                </option>


                {Array.isArray(tiposServicio) &&

                    tiposServicio.map((tipo) => (

                        <option

                            key={
                                tipo.id_tipo_servicio
                            }

                            value={
                                tipo.id_tipo_servicio
                            }

                        >

                            {tipo.nombre}

                        </option>

                    ))

                }

            </select>


            {/* =====================================================
                ACTUALIZAR
            ===================================================== */}

            {onRefresh && (

                <button

                    type="button"

                    className="tarjeta-tuc-btn-refresh"

                    onClick={onRefresh}

                    title="Actualizar"

                >

                    <FaSync />

                </button>

            )}

        </div>

    );

}


export default TarjetaTucSearch;