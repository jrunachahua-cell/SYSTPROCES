import "../../styles/empresa/empresaSearch.css";

import {
    FaSearch,
    FaSync
} from "react-icons/fa";


function EmpresaSearch({

    search,

    setSearch,

    estado,

    setEstado,

    onRefresh

}) {

    return (

        <div className="empresa-search">

            <div className="empresa-search-input">

                <FaSearch />

                <input

                    type="text"

                    placeholder="Buscar empresa, RUC o razón social..."

                    value={search}

                    onChange={(e) =>
                        setSearch(
                            e.target.value
                        )
                    }

                />

            </div>


            <select

                className="empresa-search-select"

                value={estado}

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
                    Activas
                </option>

                <option value="false">
                    Inactivas
                </option>

            </select>


            <button

                type="button"

                className="empresa-btn-refresh"

                onClick={onRefresh}

                title="Actualizar"

            >

                <FaSync />

            </button>

        </div>

    );

}


export default EmpresaSearch;