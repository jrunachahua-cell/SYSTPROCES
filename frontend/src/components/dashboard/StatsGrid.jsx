
import {
    FaUsers,
    FaBuilding,
    FaFileInvoice,
    FaBarcode,
    FaBus,
    FaIdCard
} from "react-icons/fa";

import StatCard from "./StatCard";

function StatsGrid({
    resumen,
    loading,
    onSelect
}) {

    const estadisticas = [

        {
            id: "usuarios",
            title: "Usuarios activos",
            value: resumen.usuarios_activos,
            description: "Usuarios registrados y no eliminados",
            color: "#2563EB",
            icon: <FaUsers />
        },

        {
            id: "empresas",
            title: "Empresas activas",
            value: resumen.empresas_activas,
            description: "Empresas con estado activo",
            color: "#16A34A",
            icon: <FaBuilding />
        },

        {
            id: "bajas",
            title: "Bajas de nómina",
            value: resumen.bajas_nomina,
            description: "Total de bajas registradas",
            color: "#F59E0B",
            icon: <FaFileInvoice />
        },

        {
            id: "codigos",
            title: "Códigos de empresa",
            value: resumen.codigos_empresa_activos,
            description: "Códigos activos y vigentes",
            color: "#7C3AED",
            icon: <FaBarcode />
        },

        {
            id: "padrones",
            title: "Padrones vehiculares",
            value: resumen.padrones_vehiculares_activos,
            description: "Total de padrones activos",
            color: "#0891B2",
            icon: <FaBus />
        },

        {
            id: "tuc",
            title: "Tarjetas TUC",
            value: resumen.tarjetas_tuc_registradas,
            description: "Total de tarjetas registradas",
            color: "#DB2777",
            icon: <FaIdCard />
        }

    ];

    return (

        <section className="stats-grid">

            {estadisticas.map((item) => (

                <button
                    key={item.id}
                    type="button"
                    className="stats-grid-button"
                    onClick={() => onSelect?.(item.id)}
                    disabled={loading}
                    aria-label={`Ver detalles de ${item.title}`}
                >

                    <StatCard
                        title={item.title}
                        value={item.value}
                        description={item.description}
                        color={item.color}
                        icon={item.icon}
                        loading={loading}
                    />

                </button>

            ))}

        </section>

    );

}

export default StatsGrid;

