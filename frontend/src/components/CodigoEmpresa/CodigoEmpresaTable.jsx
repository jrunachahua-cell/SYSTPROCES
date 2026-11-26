
import "../../styles/codigoEmpresa/codigoEmpresaTable.css";

import DataTable from "../common/DataTable";
import CodigoEmpresaRow from "./CodigoEmpresaRow";

function CodigoEmpresaTable({
    codigosEmpresa,
    empresas,
    tiposServicio,
    condiciones,
    loading,
    onEditar,
    puedeEditar = false
}) {
    const columnas = [
        {
            key: "nuevo_codigo",
            title: "Nuevo Código"
        },
        {
            key: "codigo_anterior",
            title: "Código Anterior"
        },
        {
            key: "empresa",
            title: "Empresa"
        },
        {
            key: "tipo_servicio",
            title: "Tipo de Servicio"
        },
        {
            key: "condicion",
            title: "Condición"
        },
        {
            key: "estado",
            title: "Estado"
        },
        ...(puedeEditar
            ? [{
                key: "acciones",
                title: "Acciones"
            }]
            : [])
    ];

    const datos = codigosEmpresa.map((codigo) => ({
        ...codigo,
        ...CodigoEmpresaRow({
            row: codigo,
            empresas,
            tiposServicio,
            condiciones,
            onEditar,
            puedeEditar
        })
    }));

    return (
        <div className="codigo-empresa-table-wrapper">
            <DataTable
                columns={columnas}
                data={datos}
                loading={loading}
                emptyMessage="No existen códigos de empresa."
                rowKey="id_codigo_empresa"
            />
        </div>
    );
}

export default CodigoEmpresaTable;
