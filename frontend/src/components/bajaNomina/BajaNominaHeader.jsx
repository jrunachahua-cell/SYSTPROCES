import "../../styles/bajaNomina/bajaNominaHeader.css";

import {
    FaUserSlash,
    FaClipboardList,
    FaPlus
} from "react-icons/fa";


function BajaNominaHeader({
    total = 0,
    onNuevo
}) {

    return (

        <section className="baja-nomina-header">

            {/* ===================================================== */}
            {/* TÍTULO */}
            {/* ===================================================== */}

            <div className="baja-nomina-header-title">

                <div className="baja-nomina-title-icon">

                    <FaUserSlash />

                </div>


                <div>

                    <h1>
                        Baja de Nómina de Conductores
                    </h1>

                    <p>
                        Gestiona las solicitudes de baja de nómina de conductores.
                    </p>

                </div>

            </div>


            {/* ===================================================== */}
            {/* PARTE DERECHA */}
            {/* ===================================================== */}

            <div className="baja-nomina-header-right">


                {/* ================================================= */}
                {/* RESUMEN */}
                {/* ================================================= */}

                <div className="baja-nomina-resumen">

                    <div className="baja-nomina-stat">

                        <div className="baja-nomina-stat-icon">

                            <FaClipboardList />

                        </div>


                        <div>

                            <strong>
                                {total}
                            </strong>

                            <span>
                                Total
                            </span>

                        </div>

                    </div>

                </div>


                {/* ================================================= */}
                {/* NUEVO */}
                {/* ================================================= */}

                <button

                    className="baja-nomina-btn-nuevo"

                    onClick={onNuevo}

                >

                    <FaPlus />

                    <span>
                        Nueva Baja de Nómina
                    </span>

                </button>

            </div>

        </section>

    );

}


export default BajaNominaHeader;