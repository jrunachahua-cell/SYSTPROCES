import "../../styles/empresa/empresaTable.css";

import DataTable
    from "../common/DataTable";

import EmpresaRow
    from "./EmpresaRow";


function EmpresaTable({
    empresas = [],
    loading = false,
    puedeEditar = false,
    onVer,
    onEditar
}) {

    const columnas = [
        {
            key: "ruc",
            title: "RUC"
        },
        {
            key: "razon_social",
            title: "Razón Social"
        },
        {
            key: "nombre_comercial",
            title: "Nombre Comercial"
        },
        {
            key: "representante_legal",
            title: "Representante Legal"
        },
        {
            key: "estado",
            title: "Estado"
        },
        {
            key: "acciones",
            title: "Acciones"
        }
    ];

    const datos = empresas.map(empresa => ({
        ...empresa,

        ...EmpresaRow({
            row: empresa,
            puedeEditar,
            onVer,
            onEditar
        })
    }));

    return (
        <div className="empresa-table-wrapper">

            <DataTable
                columns={columnas}
                data={datos}
                loading={loading}
                emptyMessage="No existen empresas."
                rowKey="id_empresa"
                pageSize={4}
            />

        </div>
    );
}

export default EmpresaTable;