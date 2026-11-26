import "../../styles/dashboard/dashboardTable.css";

const actividades = [

    {
        id: 1,
        usuario: "Juan Pérez",
        modulo: "Usuarios",
        accion: "Creó un usuario",
        fecha: "02/08/2026 08:30",
        estado: "Completado"
    },

    {
        id: 2,
        usuario: "María Torres",
        modulo: "Empresas",
        accion: "Actualizó empresa",
        fecha: "02/08/2026 09:10",
        estado: "Completado"
    },

    {
        id: 3,
        usuario: "Carlos Ruiz",
        modulo: "Documentos",
        accion: "Registró expediente",
        fecha: "02/08/2026 09:45",
        estado: "Pendiente"
    },

    {
        id: 4,
        usuario: "Ana López",
        modulo: "Reportes",
        accion: "Generó reporte",
        fecha: "02/08/2026 10:15",
        estado: "Completado"
    }

];

function ActivityTable() {

    return (

        <section className="activity-card">

            <div className="activity-header">

                <div>

                    <h2>

                        Actividad reciente

                    </h2>

                    <p>

                        Últimos movimientos del sistema

                    </p>

                </div>

            </div>

            <table className="activity-table">

                <thead>

                    <tr>

                        <th>Usuario</th>

                        <th>Módulo</th>

                        <th>Acción</th>

                        <th>Fecha</th>

                        <th>Estado</th>

                    </tr>

                </thead>

                <tbody>

                    {

                        actividades.map((item) => (

                            <tr key={item.id}>

                                <td>{item.usuario}</td>

                                <td>{item.modulo}</td>

                                <td>{item.accion}</td>

                                <td>{item.fecha}</td>

                                <td>

                                    <span

                                        className={
                                            item.estado === "Completado"
                                                ? "status success"
                                                : "status warning"
                                        }

                                    >

                                        {item.estado}

                                    </span>

                                </td>

                            </tr>

                        ))

                    }

                </tbody>

            </table>

        </section>

    );

}

export default ActivityTable;