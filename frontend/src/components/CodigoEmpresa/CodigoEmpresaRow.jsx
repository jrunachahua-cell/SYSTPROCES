
import "../../styles/codigoEmpresa/codigoEmpresaRow.css";

import {
    FaEdit
} from "react-icons/fa";

function CodigoEmpresaRow({
    row,
    empresas = [],
    tiposServicio = [],
    condiciones = [],
    onEditar,
    puedeEditar = false
}) {
    const empresa = empresas.find(
        (item) => item.id_empresa === row.id_empresa
    );

    const tipoServicio = tiposServicio.find(
        (item) => item.id_tipo_servicio === row.id_tipo_servicio
    );

    const condicion = condiciones.find(
        (item) => item.id_condicion === row.id_condicion
    );

    return {
        nuevo_codigo: row.nuevo_codigo || "-",

        codigo_anterior: row.codigo_anterior || "-",

        empresa: empresa
            ? empresa.razon_social || "-"
            : "-",

        tipo_servicio: tipoServicio
            ? tipoServicio.nombre
            : "-",

        condicion: condicion
            ? condicion.nombre
            : "-",

        estado: row.estado ? (
            <span className="codigo-empresa-badge codigo-empresa-badge-success">
                Activo
            </span>
        ) : (
            <span className="codigo-empresa-badge codigo-empresa-badge-danger">
                Inactivo
            </span>
        ),

        ...(puedeEditar
            ? {
                acciones: (
                    <div className="codigo-empresa-table-actions">
                        <button
                            type="button"
                            className="codigo-empresa-table-btn codigo-empresa-btn-edit"
                            onClick={() => onEditar?.(row)}
                            title="Editar código"
                            aria-label={`Editar código ${row.nuevo_codigo || ""}`}
                        >
                            <FaEdit />
                        </button>
                    </div>
                )
            }
            : {})
    };
}

export default CodigoEmpresaRow;
