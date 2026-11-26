import "../../styles/usuario/usuarioHeader.css";

import { FaUserPlus } from "react-icons/fa";

function UsuarioHeader({

    total = 0,

    activos = 0,

    inactivos = 0,

    onNuevo

}) {

    return (

        <section className="usuario-header">

            <div>

                <h1>

                    Gestión de Usuarios

                </h1>

                <p>

                    Administra los usuarios del Sistema Documental.

                </p>

            </div>

            <div className="usuario-header-right">

                <div className="usuario-resumen">

                    <div>

                        <strong>

                            {total}

                        </strong>

                        <span>Total</span>

                    </div>

                    <div>

                        <strong className="activo">

                            {activos}

                        </strong>

                        <span>Activos</span>

                    </div>

                    <div>

                        <strong className="inactivo">

                            {inactivos}

                        </strong>

                        <span>Inactivos</span>

                    </div>

                </div>

                <button

                    className="btn-nuevo"

                    onClick={onNuevo}

                >

                    <FaUserPlus />

                    Nuevo Usuario

                </button>

            </div>

        </section>

    );

}

export default UsuarioHeader;