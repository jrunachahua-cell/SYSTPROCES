import "../../styles/reportes/reporteHeader.css";

import {
    FaChartBar,
    FaFileAlt,
    FaCheckCircle,
    FaClock
} from "react-icons/fa";


function ReporteHeader({

    total = 0,

    completados = 0,

    enProceso = 0

}) {

    return (

        <section className="reporte-header">


            {/* =================================================
                PARTE IZQUIERDA
            ================================================= */}

            <div className="reporte-header-title">


                {/* ÍCONO */}

                <div className="reporte-title-icon">

                    <FaChartBar />

                </div>


                {/* TÍTULO */}

                <div>

                    <h1>

                        Reportes

                    </h1>


                    <p>

                        Consulta, filtra y analiza la información de los procesos de ATFSTT.

                    </p>

                </div>

            </div>


            {/* =================================================
                PARTE DERECHA
            ================================================= */}

            <div className="reporte-header-right">


                {/* =================================================
                    TOTAL
                ================================================= */}

                <div className="reporte-stat">


                    <div className="reporte-stat-icon total">

                        <FaFileAlt />

                    </div>


                    <div>

                        <strong>

                            {total}

                        </strong>


                        <span>

                            Registros

                        </span>

                    </div>


                </div>


                {/* =================================================
                    COMPLETADOS
                ================================================= */}

                <div className="reporte-stat">


                    <div className="reporte-stat-icon completado">

                        <FaCheckCircle />

                    </div>


                    <div>

                        <strong className="completado">

                            {completados}

                        </strong>


                        <span>

                            Completados

                        </span>

                    </div>


                </div>


                {/* =================================================
                    EN PROCESO
                ================================================= */}

                <div className="reporte-stat">


                    <div className="reporte-stat-icon proceso">

                        <FaClock />

                    </div>


                    <div>

                        <strong className="proceso">

                            {enProceso}

                        </strong>


                        <span>

                            En proceso

                        </span>

                    </div>


                </div>


            </div>


        </section>

    );

}


export default ReporteHeader;