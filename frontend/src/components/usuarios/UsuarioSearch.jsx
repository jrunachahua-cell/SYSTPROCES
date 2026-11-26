import "../../styles/usuario/usuarioSearch.css";

import {

    FaSearch,
    FaSyncAlt,
    FaPlus

} from "react-icons/fa";

function UsuarioSearch({

    search,

    setSearch,

    estado,

    setEstado,

    onRefresh,

    onNuevo

}) {

    return (

        <div className="usuario-search">

            {/* BUSCADOR */}

            <div className="search-input">

                <FaSearch />

                <input

                    type="text"

                    placeholder="Buscar usuario, nombres o apellidos..."

                    value={search}

                    onChange={(e) =>

                        setSearch(e.target.value)

                    }

                />

            </div>

            {/* FILTRO */}

            <select

                value={estado}

                onChange={(e) =>

                    setEstado(e.target.value)

                }

            >

                <option value="">

                    Todos

                </option>

                <option value="true">

                    Activos

                </option>

                <option value="false">

                    Inactivos

                </option>

            </select>

            {/* BOTÓN RECARGAR */}

            <button

                className="btn-refresh"

                onClick={onRefresh}

            >

                <FaSyncAlt />

                Actualizar

            </button>

            {/* BOTÓN NUEVO */}

        </div>

    );

}

export default UsuarioSearch;