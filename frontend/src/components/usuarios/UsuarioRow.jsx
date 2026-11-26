import {
    FaEye,
    FaEdit,
    FaUserSlash,
    FaUserCheck,
    FaTrash
} from "react-icons/fa";


function UsuarioRow({
    row,
    onVer,
    onEditar,
    onEstado,
    onEliminar
}) {

    return {

        // =====================================================
        // ESTADO
        // =====================================================

        estado: (

            row.estado

                ?

                <span className="usuario-badge usuario-badge-success">
                    Activo
                </span>

                :

                <span className="usuario-badge usuario-badge-danger">
                    Inactivo
                </span>

        ),


        // =====================================================
        // ÚLTIMO ACCESO
        // =====================================================

        ultimo_acceso:

            row.ultimo_acceso

                ?

                new Date(
                    row.ultimo_acceso
                ).toLocaleString()

                :

                "-",


        // =====================================================
        // ACCIONES
        // =====================================================

        acciones: (

            <div className="table-actions">

                {/* VER */}

                <button
                    type="button"
                    className="table-btn btn-view"
                    onClick={() => onVer(row)}
                    title="Ver usuario"
                >

                    <FaEye />

                </button>


                {/* EDITAR */}

                <button
                    type="button"
                    className="table-btn btn-edit"
                    onClick={() => onEditar(row)}
                    title="Editar usuario"
                >

                    <FaEdit />

                </button>


                {/* ACTIVAR / DESACTIVAR */}

                <button
                    type="button"
                    className={
                        row.estado
                            ?
                            "table-btn btn-delete"
                            :
                            "table-btn btn-enable"
                    }
                    onClick={() => onEstado(row)}
                    title={
                        row.estado
                            ?
                            "Desactivar usuario"
                            :
                            "Activar usuario"
                    }
                >

                    {
                        row.estado
                            ?
                            <FaUserSlash />
                            :
                            <FaUserCheck />
                    }

                </button>


                {/* ELIMINAR */}

                <button
                    type="button"
                    className="table-btn btn-delete"
                    onClick={() => onEliminar(row)}
                    title="Eliminar usuario"
                >

                    <FaTrash />

                </button>

            </div>

        )

    };

}


export default UsuarioRow;