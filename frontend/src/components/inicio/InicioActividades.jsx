import {
    FaFileAlt,
    FaBusAlt,
    FaIdCard,
    FaClipboardCheck,
    FaFolderOpen,
    FaExclamationTriangle
} from "react-icons/fa";

function InicioActividades() {

    const actividades = [

        {
            titulo: "Autorizaciones",
            descripcion:
                "Gestión y seguimiento de autorizaciones de servicios de transporte.",
            icono: <FaFileAlt />
        },

        {
            titulo: "Incremento Vehicular",
            descripcion:
                "Gestión de procedimientos relacionados con el incremento de vehículos.",
            icono: <FaBusAlt />
        },

        {
            titulo: "Baja de Nómina",
            descripcion:
                "Gestión de solicitudes de baja de vehículos de la nómina.",
            icono: <FaClipboardCheck />
        },

        {
            titulo: "Tarjetas",
            descripcion:
                "Gestión y control de tarjetas relacionadas con los servicios de transporte.",
            icono: <FaIdCard />
        },

        {
            titulo: "Documentación",
            descripcion:
                "Organización y seguimiento de la documentación de los procedimientos.",
            icono: <FaFolderOpen />
        },

        {
            titulo: "Incidencias",
            descripcion:
                "Registro y seguimiento de incidencias relacionadas con los procedimientos.",
            icono: <FaExclamationTriangle />
        }

    ];

    return (

        <section className="inicio-section">

            <div className="inicio-section-header">

                <div>

                    <span className="inicio-section-label">
                        ACTIVIDADES
                    </span>

                    <h2>
                        ¿Qué hacemos?
                    </h2>

                    <p>
                        Principales actividades y procedimientos gestionados
                        por el ATFSTT.
                    </p>

                </div>

            </div>

            <div className="inicio-actividades-grid">

                {actividades.map((actividad, index) => (

                    <div
                        className="inicio-actividad-card"
                        key={index}
                    >

                        <div className="inicio-actividad-icon">

                            {actividad.icono}

                        </div>

                        <div>

                            <h3>
                                {actividad.titulo}
                            </h3>

                            <p>
                                {actividad.descripcion}
                            </p>

                        </div>

                    </div>

                ))}

            </div>

        </section>

    );

}

export default InicioActividades;