import { useState } from "react";
import { FaTrash, FaTimes } from "react-icons/fa";

import usuarioService from "../../services/usuarioService";
import "../../styles/usuario/usuarioDeleteDialog.css";


function UsuarioDeleteDialog({
    usuario,
    onClose,
    onSuccess
}) {

    const [loading, setLoading] = useState(false);


    // =====================================================
    // SI NO HAY USUARIO, NO MOSTRAR
    // =====================================================

    if (!usuario) {
        return null;
    }


    // =====================================================
    // ELIMINAR USUARIO
    // =====================================================

    const handleEliminar = async () => {

        try {

            setLoading(true);


            await usuarioService.eliminar(
                usuario.id_usuario
            );


            // Recargar usuarios
            if (onSuccess) {
                await onSuccess();
            }


            // Cerrar diálogo
            onClose();

        }

        catch (error) {

            console.error(
                "Error al eliminar usuario:",
                error
            );

            alert(
                error.response?.data?.detail ||
                "No se pudo eliminar el usuario."
            );

        }

        finally {

            setLoading(false);

        }

    };


    return (

        <div className="delete-dialog-overlay">

            <div className="delete-dialog">


                {/* =================================================
                    ICONO
                ================================================= */}

                <div className="delete-dialog-icon">

                    <FaTrash />

                </div>


                {/* =================================================
                    TITULO
                ================================================= */}

                <h3>
                    ¿Eliminar usuario?
                </h3>


                {/* =================================================
                    MENSAJE
                ================================================= */}

                <p>

                    ¿Está seguro de eliminar al usuario{" "}

                    <strong>
                        {usuario.usuario}
                    </strong>

                    ?

                </p>


                <p className="delete-dialog-warning">

                    El usuario será eliminado de forma lógica
                    y ya no estará disponible como usuario activo.

                </p>


                {/* =================================================
                    BOTONES
                ================================================= */}

                <div className="delete-dialog-buttons">

                    <button
                        type="button"
                        className="delete-dialog-cancel"
                        onClick={onClose}
                        disabled={loading}
                    >

                        <FaTimes />

                        Cancelar

                    </button>


                    <button
                        type="button"
                        className="delete-dialog-confirm"
                        onClick={handleEliminar}
                        disabled={loading}
                    >

                        <FaTrash />

                        {loading
                            ? "Eliminando..."
                            : "Eliminar"
                        }

                    </button>

                </div>


            </div>

        </div>

    );

}


export default UsuarioDeleteDialog;