import {
    FaCheckCircle,
    FaExclamationTriangle,
    FaTimesCircle,
    FaFileExcel,
    FaInfoCircle,
    FaListAlt
} from "react-icons/fa";

import "../../styles/empresa/empresaCargaResultado.css";


function EmpresaCargaResultado({
    resultado,
    onClose
}) {

    if (!resultado) {
        return null;
    }


    // =====================================================
    // DATOS DEL RESULTADO
    // =====================================================

    const {
        total = 0,
        procesados = 0,
        insertados = 0,
        duplicados = 0,
        errores = 0,
        detalle = []
    } = resultado;


    // =====================================================
    // TOTAL NO INSERTADO
    // =====================================================

    const noInsertados =
        duplicados + errores;


    return (

        <div className="empresa-resultado-overlay">

            <div className="empresa-resultado-modal">


                {/* ================================================= */}
                {/* HEADER */}
                {/* ================================================= */}

                <div className="empresa-resultado-header">

                    <div className="empresa-resultado-titulo">

                        <div className="empresa-resultado-icono-exito">

                            <FaCheckCircle />

                        </div>

                        <div>

                            <h2>
                                Carga masiva completada
                            </h2>

                            <p>
                                El archivo fue procesado correctamente.
                            </p>

                        </div>

                    </div>


                    <button
                        type="button"
                        className="empresa-resultado-close"
                        onClick={onClose}
                    >
                        ×
                    </button>

                </div>


                {/* ================================================= */}
                {/* RESUMEN */}
                {/* ================================================= */}

                <div className="empresa-resultado-resumen">


                    {/* TOTAL */}

                    <div className="resultado-stat total">

                        <div className="resultado-stat-icon">

                            <FaFileExcel />

                        </div>

                        <div>

                            <strong>
                                {total}
                            </strong>

                            <span>
                                Total filas
                            </span>

                        </div>

                    </div>


                    {/* PROCESADOS */}

                    <div className="resultado-stat procesados">

                        <div className="resultado-stat-icon">

                            <FaListAlt />

                        </div>

                        <div>

                            <strong>
                                {procesados}
                            </strong>

                            <span>
                                Procesados
                            </span>

                        </div>

                    </div>


                    {/* INSERTADOS */}

                    <div className="resultado-stat insertados">

                        <div className="resultado-stat-icon">

                            <FaCheckCircle />

                        </div>

                        <div>

                            <strong>
                                {insertados}
                            </strong>

                            <span>
                                Insertados
                            </span>

                        </div>

                    </div>


                    {/* DUPLICADOS */}

                    <div className="resultado-stat duplicados">

                        <div className="resultado-stat-icon">

                            <FaExclamationTriangle />

                        </div>

                        <div>

                            <strong>
                                {duplicados}
                            </strong>

                            <span>
                                Duplicados
                            </span>

                        </div>

                    </div>


                    {/* ERRORES */}

                    <div className="resultado-stat errores">

                        <div className="resultado-stat-icon">

                            <FaTimesCircle />

                        </div>

                        <div>

                            <strong>
                                {errores}
                            </strong>

                            <span>
                                Errores
                            </span>

                        </div>

                    </div>

                </div>


                {/* ================================================= */}
                {/* RESUMEN INFORMATIVO */}
                {/* ================================================= */}

                <div className="empresa-resultado-detalle">

                    {

                        noInsertados > 0 && (

                            <div>

                                <strong>
                                    {noInsertados}
                                </strong>

                                <span>
                                    registros no fueron insertados.
                                </span>

                            </div>

                        )

                    }

                </div>


                {/* ================================================= */}
                {/* DETALLE */}
                {/* ================================================= */}

                {

                    detalle.length > 0 && (

                        <div className="empresa-resultado-detalle">

                            <div className="empresa-resultado-detalle-header">

                                <div>

                                    <h3>
                                        Detalle de registros no insertados
                                    </h3>

                                    <p>
                                        Revisa la fila, RUC, razón social y motivo.
                                    </p>

                                </div>

                                <span>
                                    {detalle.length}
                                </span>

                            </div>


                            <div className="empresa-resultado-lista">

                                {

                                    detalle.map(
                                        (item, index) => {

                                            const mensaje =
                                                item.mensaje ||
                                                "No se especificó el motivo.";

                                            const mensajeNormalizado =
                                                mensaje.toLowerCase();


                                            const esDuplicado =
                                                item.tipo === "duplicado" ||
                                                mensajeNormalizado.includes(
                                                    "duplicad"
                                                ) ||
                                                mensajeNormalizado.includes(
                                                    "ya existe"
                                                ) ||
                                                mensajeNormalizado.includes(
                                                    "ya está registrado"
                                                ) ||
                                                mensajeNormalizado.includes(
                                                    "unique"
                                                );


                                            return (

                                                <div
                                                    className="empresa-resultado-item"
                                                    key={
                                                        `${item.fila}-${item.ruc}-${index}`
                                                    }
                                                >

                                                    {/* ICONO */}

                                                    <div
                                                        className={
                                                            esDuplicado
                                                                ? "resultado-item-icon duplicado"
                                                                : "resultado-item-icon error"
                                                        }
                                                    >

                                                        {

                                                            esDuplicado

                                                                ?

                                                                <FaExclamationTriangle />

                                                                :

                                                                <FaTimesCircle />

                                                        }

                                                    </div>


                                                    {/* CONTENIDO */}

                                                    <div className="resultado-item-contenido">


                                                        {/* FILA */}

                                                        <div className="resultado-item-fila">

                                                            Fila {item.fila}

                                                            {

                                                                item.tipo && (

                                                                    <span
                                                                        className={
                                                                            esDuplicado
                                                                                ? "resultado-item-tipo duplicado"
                                                                                : "resultado-item-tipo error"
                                                                        }
                                                                    >
                                                                        {
                                                                            esDuplicado
                                                                                ? "Duplicado"
                                                                                : "Error"
                                                                        }
                                                                    </span>

                                                                )

                                                            }

                                                        </div>


                                                        {/* DATOS EMPRESA */}

                                                        <div className="resultado-item-datos">

                                                            <strong>
                                                                {
                                                                    item.razon_social
                                                                    ||
                                                                    "Sin razón social"
                                                                }
                                                            </strong>


                                                            {

                                                                item.ruc && (

                                                                    <span>
                                                                        RUC: {item.ruc}
                                                                    </span>

                                                                )

                                                            }

                                                        </div>


                                                        {/* MENSAJE */}

                                                        <div className="resultado-item-mensaje">

                                                            <FaInfoCircle />

                                                            <span>
                                                                {mensaje}
                                                            </span>

                                                        </div>

                                                    </div>

                                                </div>

                                            );

                                        }
                                    )

                                }

                            </div>

                        </div>

                    )

                }


                {/* ================================================= */}
                {/* SIN ERRORES */}
                {/* ================================================= */}

                {

                    detalle.length === 0 && (

                        <div className="empresa-resultado-sin-detalle">

                            <FaCheckCircle />

                            <div>

                                <strong>
                                    Todos los registros fueron procesados correctamente.
                                </strong>

                                <span>
                                    No se encontraron duplicados ni errores.
                                </span>

                            </div>

                        </div>

                    )

                }


                {/* ================================================= */}
                {/* FOOTER */}
                {/* ================================================= */}

                <div className="empresa-resultado-footer">

                    <button
                        type="button"
                        className="empresa-resultado-btn"
                        onClick={onClose}
                    >
                        Cerrar
                    </button>

                </div>


            </div>

        </div>

    );
}


export default EmpresaCargaResultado;