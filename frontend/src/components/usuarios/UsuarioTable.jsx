import "../../styles/usuario/usuarioTable.css";

import DataTable from "../common/DataTable";

import UsuarioRow from "./UsuarioRow";

function UsuarioTable({

    usuarios,
    loading,
    onVer,
    onEditar,
    onEstado,
    onEliminar

}) {

    const columnas = [

        {
            key: "usuario",
            title: "Usuario"
        },

        {
            key: "nombres",
            title: "Nombres"
        },

        {
            key: "apellidos",
            title: "Apellidos"
        },

        {
            key: "rol",
            title: "Rol"
        },

        {
            key: "estado",
            title: "Estado"
        },

        {
            key: "ultimo_acceso",
            title: "Último acceso"
        },

        {
            key: "acciones",
            title: "Acciones"
        }

    ];


    const datos = usuarios.map((usuario) => ({

        ...usuario,

        ...UsuarioRow({

            row: usuario,

            onVer,

            onEditar,

            onEstado,

            onEliminar

        })

    }));


    return (
        <DataTable

            columns={columnas}

            data={datos}

            loading={loading}

            emptyMessage="No existen usuarios."

            rowKey="id_usuario"

        />

    );

}

export default UsuarioTable;