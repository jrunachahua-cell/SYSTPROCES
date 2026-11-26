import "../../styles/bajaNomina/bajaNominaCard.css";

import {
    FaFolderOpen,
    FaUser,
    FaClock,
    FaEye,
    FaEdit
} from "react-icons/fa";


function BajaNominaCard({
    bajasNomina = [],
    loading = false,
    onVerDetalles,
    onEditar
}) {


    /* ========================================================= */
    /* CARGANDO */
    /* ========================================================= */

    if (loading) {

        return (

            <div className="baja-nomina-card-container">

                <div className="baja-nomina-loading">

                    Cargando bajas de nómina...

                </div>

            </div>

        );

    }


    /* ========================================================= */
    /* SIN RESULTADOS */
    /* ========================================================= */

    if (bajasNomina.length === 0) {

        return (

            <div className="baja-nomina-card-container">

                <div className="baja-nomina-empty">

                    <FaFolderOpen />

                    <h3>
                        No se encontraron registros
                    </h3>

                    <p>
                        No existen bajas de nómina que coincidan con la búsqueda.
                    </p>

                </div>

            </div>

        );

    }


    /* ========================================================= */
    /* LISTADO DE TARJETAS */
    /* ========================================================= */

    return (

        <div className="baja-nomina-card-container">

            {bajasNomina.map((baja) => (

                <article

                    className="baja-nomina-card"

                    key={
                        baja.id_baja_nomina
                    }

                >
                    {/* ============================================= */}
                    {/* CABECERA */}
                    {/* ============================================= */}

                    <div className="baja-nomina-card-header">

                        <div className="baja-nomina-card-icon">
                            <FaFolderOpen />
                        </div>

                        <div className="baja-nomina-card-expediente">

                            <span>
                                Expediente
                            </span>

                            <strong>
                                {baja.expediente}
                            </strong>

                        </div>

                    </div>


                    {/* ============================================= */}
                    {/* CONDUCTOR */}
                    {/* ============================================= */}

                    <div className="baja-nomina-card-conductor">

                        <div className="baja-nomina-conductor-icon">
                            <FaUser />
                        </div>

                        <div className="baja-nomina-conductor-content">

                            <span>
                                CONDUCTOR
                            </span>

                            <strong>
                                {baja.nombres}
                            </strong>

                        </div>

                    </div>


                    {/* ============================================= */}
                    {/* RESPONSABLE */}
                    {/* ============================================= */}

                    <div className="baja-nomina-card-responsable">

                        <div className="baja-nomina-responsable-icon">
                            <FaUser />
                        </div>

                        <div className="baja-nomina-responsable-content">

                            <span>
                                REALIZADO POR
                            </span>

                            <strong>
                                {baja.usuario_nombre || "No registrado"}
                            </strong>

                        </div>

                    </div>

                    {/* ============================================= */}
                    {/* PIE */}
                    {/* ============================================= */}

                    <div className="baja-nomina-card-footer">
                        <div className="baja-nomina-card-fecha">
                            <FaClock />
                            <span>
                                {baja.fecha_creacion &&
                                    !Number.isNaN(new Date(baja.fecha_creacion).getTime())
                                    ? new Date(baja.fecha_creacion).toLocaleDateString(
                                        "es-PE",
                                        {
                                            day: "2-digit",
                                            month: "2-digit",
                                            year: "numeric"
                                        }
                                    )
                                    : "-"}
                            </span>
                        </div>
                        <span

                            className={

                                baja.estado === "EN PROCESO"

                                    ? "baja-nomina-estado proceso"

                                    : "baja-nomina-estado completado"

                            }

                        >

                            <span className="baja-nomina-estado-dot"></span>

                            {baja.estado}

                        </span>

                    </div>


                    {/* ============================================= */}
                    {/* ACCIONES */}
                    {/* ============================================= */}

                    <div className="baja-nomina-card-actions">


                        {/* =========================================
                            VER DETALLES
                        ========================================= */}

                        <button

                            type="button"

                            className="baja-nomina-card-btn detalle"

                            onClick={() =>
                                onVerDetalles?.(baja)
                            }

                        >

                            <FaEye />

                            <span>
                                Ver detalles
                            </span>

                        </button>


                        {/* =========================================
                            EDITAR
                            Solo disponible mientras está EN PROCESO
                        ========================================= */}
                        {baja.estado === "EN PROCESO" && !baja.id_observado && (
                            <button
                                type="button"
                                className="baja-nomina-card-btn editar"
                                onClick={() => onEditar(baja)}
                            >
                                <FaEdit />
                                Editar
                            </button>
                        )}

                    </div>


                </article>

            ))}

        </div>

    );

}
export default BajaNominaCard;

