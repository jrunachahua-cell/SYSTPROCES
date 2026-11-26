import "../../styles/tarjetaTuc/tarjetaTucRow.css";

import {
    FaEye,
    FaEdit
} from "react-icons/fa";


function TarjetaTucRow({
    row,
    onEditar
}) {

    return {

        // =====================================================
        // SERIE
        // =====================================================

        serie:
            row?.serie ?? "-",


        // =====================================================
        // PLACA
        // =====================================================

        placa:
            row?.placa || "-",


        // =====================================================
        // FECHA
        // =====================================================
        fecha: row?.fecha
            ? row.fecha.split("-").reverse().join("/")
            : "-",
        // =====================================================
        // EMPRESA
        // =====================================================

        empresa:
            row?.empresa || "-",


        // =====================================================
        // TIPO DE SERVICIO
        // =====================================================

        tipo_servicio:
            row?.tipo_servicio || "-",


        // =====================================================
        // CONDICIÓN
        // =====================================================

        condicion_tarjeta:
            row?.condicion_tarjeta || "-",


        // =====================================================
        // ERROR DE IMPRESIÓN
        // =====================================================

        error_impresion:
            row?.error_impresion || "-",


        // =====================================================
        // ACCIONES
        // =====================================================

        acciones: (

            <div className="tarjeta-tuc-table-actions">

                {onEditar && (

                    <button
                        type="button"
                        className="tarjeta-tuc-table-btn tarjeta-tuc-btn-edit"
                        onClick={() => onEditar(row)}
                        title="Editar tarjeta TUC"
                    >
                        <FaEdit />
                    </button>

                )}

            </div>

        )

    };

}


export default TarjetaTucRow;