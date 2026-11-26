import "../../styles/empresa/empresaRow.css";

import {
    FaEye,
    FaEdit
} from "react-icons/fa";


function EmpresaRow({
    row,
    puedeEditar = false,
    onVer,
    onEditar
}) {

    return {
        ruc: row.ruc,

        razon_social: row.razon_social,

        nombre_comercial:
            row.nombre_comercial || "-",

        representante_legal:
            row.representante_legal || "-",

        estado: (
            row.estado
                ? (
                    <span className="empresa-badge empresa-badge-success">
                        Activa
                    </span>
                )
                : (
                    <span className="empresa-badge empresa-badge-danger">
                        Inactiva
                    </span>
                )
        ),

        acciones: (
            <div className="empresa-table-actions">

                {/* Consultar detalles */}

                <button
                    type="button"
                    className="empresa-table-btn empresa-btn-view"
                    onClick={() => onVer?.(row)}
                    title="Ver empresa"
                    aria-label="Ver empresa"
                >
                    <FaEye />
                </button>

                {/* Editar: requiere permiso */}

                {puedeEditar && (
                    <button
                        type="button"
                        className="empresa-table-btn empresa-btn-edit"
                        onClick={() => onEditar?.(row)}
                        title="Editar empresa"
                        aria-label="Editar empresa"
                    >
                        <FaEdit />
                    </button>
                )}

            </div>
        )
    };
}

export default EmpresaRow;