import {
    FaServer,
    FaDatabase,
    FaKey,
    FaUsers,
    FaClock
} from "react-icons/fa";

import useDashboard from "../../hooks/useDashboard";

import "../../styles/dashboard/dashboardServer.css";


function ServerStatus() {

    const {

        estado,

        loading

    } = useDashboard();


    const status = [

        {
            titulo: "API FastAPI",
            valor: estado.api,
            icono: <FaServer />,
            color:
                estado.api === "En línea"
                    ? "#a8a8a8"
                    : "#EF4444"
        },

        {
            titulo: "SQL Server",
            valor: estado.sql_server,
            icono: <FaDatabase />,
            color:
                estado.sql_server === "Conectado"
                    ? "#2563EB"
                    : "#EF4444"
        },

        {
            titulo: "JWT",
            valor: estado.jwt,
            icono: <FaKey />,
            color:
                estado.jwt === "Activo"
                    ? "#F59E0B"
                    : "#EF4444"
        },

        {
            titulo: "Usuarios",
            valor: estado.usuarios,
            icono: <FaUsers />,
            color: "#7C3AED"
        },

        {
            titulo: "Respuesta",
            valor: `${estado.respuesta_ms} ms`,
            icono: <FaClock />,
            color:
                estado.respuesta_ms <= 50
                    ? "#16A34A"
                    : estado.respuesta_ms <= 150
                        ? "#F59E0B"
                        : "#EF4444"
        }

    ];


    return (

        <section className="server-status">

            <div className="server-header">

                <h2>

                    Estado del Sistema

                </h2>

                <p>

                    Monitoreo en tiempo real de los servicios principales.

                </p>

            </div>

            <div className="server-grid">

                {status.map((item, index) => (

                    <div
                        key={index}
                        className="server-card"
                    >

                        <div
                            className="server-icon"
                            style={{
                                background: item.color
                            }}
                        >

                            {item.icono}

                        </div>

                        <div>

                            <h3>

                                {item.titulo}

                            </h3>

                            <span>

                                {loading
                                    ? "Cargando..."
                                    : item.valor}

                            </span>

                        </div>

                    </div>

                ))}

            </div>

        </section>

    );

}

export default ServerStatus;