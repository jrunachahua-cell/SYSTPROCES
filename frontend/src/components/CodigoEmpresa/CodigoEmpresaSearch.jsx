import "../../styles/codigoEmpresa/codigoEmpresaSearch.css";

import {
    FaSearch,
    FaSync
} from "react-icons/fa";


function CodigoEmpresaSearch({

    search,
    setSearch,
    estado,
    setEstado,
    tiposServicio,
    tipoServicio,
    setTipoServicio,
    onRefresh

}) {

    return (

        <div className="codigo-empresa-search">


            {/* =================================================
                BUSCADOR
            ================================================= */}

            <div className="codigo-empresa-search-input">

                <FaSearch />

                <input

                    type="text"

                    placeholder="Buscar por nombre de la empresa..."

                    value={
                        search
                    }

                    onChange={(e) =>
                        setSearch(
                            e.target.value
                        )
                    }

                />

            </div>


            {/* =================================================
                ESTADO
            ================================================= */}

            <select

                className="codigo-empresa-search-select"

                value={
                    estado
                }

                onChange={(e) =>
                    setEstado(
                        e.target.value
                    )
                }

            >

                <option value="">

                    Todos los estados

                </option>


                <option value="true">

                    Activos

                </option>


                <option value="false">

                    Inactivos

                </option>

            </select>
            <select

                className="codigo-empresa-search-select"

                value={tipoServicio}

                onChange={(e) =>
                    setTipoServicio(e.target.value)
                }

            >

                <option value="">
                    Todos los tipos de servicio
                </option>

                {tiposServicio.map((tipo) => (

                    <option
                        key={tipo.id_tipo_servicio}
                        value={tipo.id_tipo_servicio}
                    >

                        {tipo.nombre}

                    </option>

                ))}

            </select>

            {/* =================================================
                ACTUALIZAR
            ================================================= */}

            <button

                className="codigo-empresa-btn-refresh"

                onClick={
                    onRefresh
                }

                title="Actualizar"

            >

                <FaSync />

            </button>

        </div>

    );

}


export default CodigoEmpresaSearch;