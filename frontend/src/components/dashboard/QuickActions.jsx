import {

    FaUsers,
    FaBuilding,
    FaFolderOpen,
    FaChartBar,
    FaCog,
    FaPlus

} from "react-icons/fa";

import { motion } from "framer-motion";
import "../../styles/dashboard/dashboardQuick.css";

function QuickActions() {

    const acciones = [

        {
            titulo: "Usuarios",
            descripcion: "Administrar usuarios",
            icono: <FaUsers />,
            color: "#2563EB"
        },

        {
            titulo: "Empresas",
            descripcion: "Gestionar empresas",
            icono: <FaBuilding />,
            color: "#16A34A"
        },

        {
            titulo: "Documentos",
            descripcion: "Consultar documentos",
            icono: <FaFolderOpen />,
            color: "#F59E0B"
        },

        {
            titulo: "Reportes",
            descripcion: "Visualizar reportes",
            icono: <FaChartBar />,
            color: "#7C3AED"
        },

        {
            titulo: "Configuración",
            descripcion: "Opciones del sistema",
            icono: <FaCog />,
            color: "#EF4444"
        },

        {
            titulo: "Nuevo Registro",
            descripcion: "Crear un nuevo proceso",
            icono: <FaPlus />,
            color: "#0EA5E9"
        }

    ];

    return (

        <section className="quick-actions">

            <h2>

                Accesos rápidos

            </h2>

            <div className="quick-grid">

                {

                    acciones.map((item, index) => (

                        <motion.div

                            key={index}

                            className="quick-card"

                            whileHover={{

                                y: -8,

                                scale: 1.03

                            }}

                            transition={{

                                duration: .25

                            }}

                        >

                            <div

                                className="quick-icon"

                                style={{

                                    background: item.color

                                }}

                            >

                                {item.icono}

                            </div>

                            <h3>

                                {item.titulo}

                            </h3>

                            <p>

                                {item.descripcion}

                            </p>

                        </motion.div>

                    ))

                }

            </div>

        </section>

    );

}

export default QuickActions;