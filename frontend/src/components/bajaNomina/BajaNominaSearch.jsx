import "../../styles/bajaNomina/bajaNominaSearch.css";

import {
    FaSearch,
    FaSync
} from "react-icons/fa";


function BajaNominaSearch({
    search,
    setSearch,
    anio,
    setAnio,
    anios,
    onRefresh
}) {

    return (

        <div className="baja-nomina-search">


            {/* ===================================================== */}
            {/* BUSCADOR */}
            {/* ===================================================== */}

            <div className="baja-nomina-search-input">

                <FaSearch />

                <input
                    type="text"
                    placeholder="Buscar expediente o conductor..."
                    value={search}
                    onChange={(e) =>
                        setSearch(e.target.value)
                    }
                />

            </div>


            {/* ===================================================== */}
            {/* FILTRO POR AÑO */}
            {/* ===================================================== */}

            <div className="baja-nomina-search-year">

                <select
                    value={anio}
                    onChange={(e) =>
                        setAnio(Number(e.target.value))
                    }
                    title="Filtrar por año"
                >

                    {anios.map((item) => (

                        <option
                            key={item}
                            value={item}
                        >
                            {item}
                        </option>

                    ))}

                </select>

            </div>


            {/* ===================================================== */}
            {/* ACTUALIZAR */}
            {/* ===================================================== */}

            <button
                type="button"
                className="baja-nomina-btn-refresh"
                onClick={onRefresh}
                title="Actualizar"
            >

                <FaSync />

            </button>

        </div>

    );

}


export default BajaNominaSearch;