import "../../styles/tarjetaTuc/tarjetaTucHeader.css";

import {
    FaIdCard,
    FaCheckCircle,
    FaExclamationTriangle,
    FaPlus
} from "react-icons/fa";


function TarjetaTucHeader({
    total = 0,
    devueltas = 0,
    erroresImpresion = 0,
    onNuevo
}) {

    return (

        <section className="tarjeta-tuc-header">

            {/* =====================================================
               TÍTULO
            ===================================================== */}

            <div className="tarjeta-tuc-header-title">

                <div className="tarjeta-tuc-title-icon">
                    <FaIdCard />
                </div>

                <div>

                    <h1>
                        Gestión de Tarjetas TUC
                    </h1>

                    <p>
                        Administra las tarjetas TUC del Sistema Documental.
                    </p>

                </div>

            </div>


            {/* =====================================================
               PARTE DERECHA
            ===================================================== */}

            <div className="tarjeta-tuc-header-right">

                <div className="tarjeta-tuc-resumen">

                    {/* =================================================
                       TOTAL
                    ================================================= */}

                    <div className="tarjeta-tuc-stat">

                        <div className="tarjeta-tuc-stat-icon total">
                            <FaIdCard />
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


                    {/* =================================================
                       DEVUELTAS POR BAJA
                    ================================================= */}

                    <div className="tarjeta-tuc-stat">

                        <div className="tarjeta-tuc-stat-icon devuelta">
                            <FaCheckCircle />
                        </div>

                        <div>

                            <strong className="devuelta">
                                {devueltas}
                            </strong>

                            <span>
                                Devueltas por baja
                            </span>

                        </div>

                    </div>


                    {/* =================================================
                       ERRORES DE IMPRESIÓN
                    ================================================= */}

                    <div className="tarjeta-tuc-stat">

                        <div className="tarjeta-tuc-stat-icon error">
                            <FaExclamationTriangle />
                        </div>

                        <div>

                            <strong className="error">
                                {erroresImpresion}
                            </strong>

                            <span>
                                Errores de impresión
                            </span>

                        </div>

                    </div>

                </div>


                {/* =====================================================
                   BOTÓN NUEVA TARJETA
                ===================================================== */}

                <button
                    type="button"
                    className="tarjeta-tuc-btn-nuevo"
                    onClick={onNuevo}
                >

                    <FaPlus />

                    <span>
                        Nueva Tarjeta
                    </span>

                </button>

            </div>

        </section>

    );

}


export default TarjetaTucHeader;

