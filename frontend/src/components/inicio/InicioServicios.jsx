import {
    FaBus,
    FaCar,
    FaUsers,
    FaUmbrellaBeach,
    FaTruck
} from "react-icons/fa";

function InicioServicios() {

    const servicios = [

        {
            titulo: "Regular",
            descripcion: "Servicio de transporte público regular.",
            icono: <FaBus />,
            clase: "inicio-blue"
        },

        {
            titulo: "Auto Colectivo",
            descripcion: "Servicio de transporte mediante auto colectivo.",
            icono: <FaCar />,
            clase: "inicio-green"
        },

        {
            titulo: "Trabajadores",
            descripcion: "Transporte destinado al traslado de trabajadores.",
            icono: <FaUsers />,
            clase: "inicio-orange"
        },

        {
            titulo: "Turístico",
            descripcion: "Servicio destinado al transporte turístico.",
            icono: <FaUmbrellaBeach />,
            clase: "inicio-purple"
        },

        {
            titulo: "Privado",
            descripcion: "Servicio de transporte privado.",
            icono: <FaTruck />,
            clase: "inicio-red"
        }

    ];

    return (

        <section className="inicio-section">

            <div className="inicio-section-header">

                <div>

                    <span className="inicio-section-label">
                        SERVICIOS
                    </span>

                    <h2>
                        Tipos de servicios de transporte
                    </h2>

                    <p>
                        Servicios de transporte terrestre gestionados y controlados
                        por el área.
                    </p>

                </div>

            </div>

            <div className="inicio-servicios-grid">

                {servicios.map((servicio, index) => (

                    <div
                        className="inicio-servicio-card"
                        key={index}
                    >

                        <div className={`inicio-service-icon ${servicio.clase}`}>

                            {servicio.icono}

                        </div>

                        <h3>
                            {servicio.titulo}
                        </h3>

                        <p>
                            {servicio.descripcion}
                        </p>

                    </div>

                ))}

            </div>

        </section>

    );

}

export default InicioServicios;