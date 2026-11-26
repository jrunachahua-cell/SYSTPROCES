import "../../styles/tarjetaTuc/tarjetaTucTable.css";

import DataTable from "../common/DataTable";

import TarjetaTucRow from "./TarjetaTucRow";


function TarjetaTucTable({

    tarjetas = [],

    loading,

    onEditar

}) {


    // =====================================================
    // COLUMNAS
    // =====================================================

    const columnas = [

        {
            key: "serie",
            title: "SERIE"
        },

        {
            key: "placa",
            title: "PLACA"
        },

        {
            key: "fecha",
            title: "FECHA"
        },

        {
            key: "empresa",
            title: "EMPRESA"
        },

        {
            key: "tipo_servicio",
            title: "Tipo de Servicio"
        },

        {
            key: "condicion_tarjeta",
            title: "Condición"
        },

        {
            key: "error_impresion",
            title: "Error de Impresión"
        },

        {
            key: "acciones",
            title: "Acciones"
        }

    ];


    // =====================================================
    // SEGURIDAD
    // =====================================================

    const listaTarjetas = Array.isArray(tarjetas)
        ? tarjetas
        : [];


    // =====================================================
    // PREPARAR DATOS
    // =====================================================

    const datos = listaTarjetas.map(
        (tarjeta) => ({

            ...tarjeta,

            ...TarjetaTucRow({

                row: tarjeta,

                onEditar

            })

        })
    );


    // =====================================================
    // RENDER
    // =====================================================

    return (

        <div className="tarjeta-tuc-table-wrapper">

            <DataTable

                columns={columnas}

                data={datos}

                loading={loading}

                emptyMessage="No existen tarjetas TUC."

                rowKey="id_tarjeta_tuc"

            />

        </div>

    );

}


export default TarjetaTucTable;