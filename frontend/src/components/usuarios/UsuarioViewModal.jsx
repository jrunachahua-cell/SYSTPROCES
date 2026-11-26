import {
    FaUser
} from "react-icons/fa";

import ViewDetailModal
    from "../common/ViewDetailModal";

import "../../styles/usuario/usuarioViewModal.css";


function UsuarioViewModal({

    open,

    onClose,

    usuario = null

}) {

    if (!usuario) {

        return null;

    }


    const estado = usuario.estado
        ?

        <span className="usuario-view-status activo">
            Activo
        </span>

        :

        <span className="usuario-view-status inactivo">
            Inactivo
        </span>;


    const sections = [

        // =====================================================
        // INFORMACIÓN DEL USUARIO
        // =====================================================

        {

            title: "Información del usuario",

            fields: [

                {
                    key: "usuario",
                    label: "Usuario",
                    value: usuario.usuario
                },

                {
                    key: "rol",
                    label: "Rol",
                    value: usuario.rol || "-"
                },

                {
                    key: "estado",
                    label: "Estado",
                    value: estado
                }

            ]

        },


        // =====================================================
        // DATOS PERSONALES
        // =====================================================

        {

            title: "Datos personales",

            fields: [

                {
                    key: "nombres",
                    label: "Nombres",
                    value: usuario.nombres || "-"
                },

                {
                    key: "apellidos",
                    label: "Apellidos",
                    value: usuario.apellidos || "-"
                },

                {
                    key: "dni",
                    label: "DNI",
                    value: usuario.dni || "-"
                },

                {
                    key: "correo",
                    label: "Correo electrónico",
                    value: usuario.correo || "-",
                    full: true
                }

            ]

        },


        // =====================================================
        // INFORMACIÓN DE ACCESO
        // =====================================================

        {

            title: "Información de acceso",

            fields: [

                {
                    key: "ultimo_acceso",
                    label: "Último acceso",
                    value:
                        usuario.ultimo_acceso
                            ?
                            new Date(
                                usuario.ultimo_acceso
                            ).toLocaleString()
                            :
                            "-"
                }

            ]

        }

    ];


    return (

        <ViewDetailModal

            open={open}

            onClose={onClose}

            title="Detalle de Usuario"

            subtitle="Información registrada del usuario"

            icon={<FaUser />}

            sections={sections}

        />

    );

}


export default UsuarioViewModal;