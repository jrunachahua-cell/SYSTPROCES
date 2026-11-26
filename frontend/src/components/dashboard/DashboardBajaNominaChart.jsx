
import { useEffect } from "react";
import { createPortal } from "react-dom";

import {
    PieChart,
    Pie,
    Cell,
    ResponsiveContainer,
    Tooltip
} from "recharts";

import {
    FaFileInvoice,
    FaCheckCircle,
    FaTimesCircle,
    FaClock,
    FaSyncAlt,
    FaTimes,
    FaListAlt
} from "react-icons/fa";

import useDashboardBajaNomina from "../../hooks/useDashboardBajaNomina";

import "../../styles/dashboard/DashboardBajaNominaChart.css";

function DashboardBajaNominaChart() {

    const {
        resumen,
        loading,
        error,
        detalle,
        categoriaSeleccionada,
        loadingDetalle,
        errorDetalle,
        anioSeleccionado,
        cargarResumen,
        cargarDetalle,
        cerrarDetalle,
        setAnioSeleccionado
    } = useDashboardBajaNomina();

    // =========================================
    // CATEGORÍAS
    // =========================================

    const categorias = [
        {
            id: "EJECUTADO",
            title: "EJECUTADOS EN EL SISTEMA",
            description: "Bajas completadas y ejecutadas correctamente",
            value: resumen.ejecutados,
            color: "#16A34A",
            background: "#F0FDF4",
            icon: <FaCheckCircle />
        },
        {
            id: "NO EJECUTADO",
            title: "NO EJECUTADOS EN EL SISTEMA",
            description: "Bajas completadas que no fueron ejecutadas",
            value: resumen.no_ejecutados,
            color: "#2563EB",
            background: "#EFF6FF",
            icon: <FaTimesCircle />
        },
        {
            id: "EN PROCESO",
            title: "EN PROCESO",
            description: "Solicitudes pendientes de completar",
            value: resumen.en_proceso,
            color: "#D97706",
            background: "#FFFBEB",
            icon: <FaClock />
        }
    ];

    // =========================================
    // DATOS PARA LA GRÁFICA
    // =========================================

    const datosGrafica = [
        {
            name: "Ejecutados",
            value: resumen.ejecutados,
            color: "#16A34A"
        },
        {
            name: "No ejecutados",
            value: resumen.no_ejecutados,
            color: "#2563EB"
        },
        {
            name: "En proceso",
            value: resumen.en_proceso,
            color: "#EAB308"
        }
    ].filter(item => item.value > 0);

    // =========================================
    // CERRAR MODAL CON ESCAPE
    // =========================================

    useEffect(() => {

        if (!categoriaSeleccionada) return;

        const manejarTecla = (event) => {
            if (event.key === "Escape") {
                cerrarDetalle();
            }
        };

        window.addEventListener("keydown", manejarTecla);

        return () => {
            window.removeEventListener("keydown", manejarTecla);
        };

    }, [categoriaSeleccionada, cerrarDetalle]);

    // =========================================
    // TÍTULO DEL MODAL
    // =========================================

    const tituloModal = {
        "EJECUTADO": "Bajas de nómina ejecutadas",
        "NO EJECUTADO": "Bajas de nómina no ejecutadas",
        "EN PROCESO": "Bajas de nómina en proceso"
    };

    const colorModal = {
        "EJECUTADO": "#16A34A",
        "NO EJECUTADO": "#2563EB",
        "EN PROCESO": "#D97706"
    };

    // =========================================
    // MODAL DE DETALLE
    // =========================================

    const modal = categoriaSeleccionada && createPortal(

        <div
            className="dashboard-bajas-modal-overlay"
            onMouseDown={(event) => {
                if (event.target === event.currentTarget) {
                    cerrarDetalle();
                }
            }}
        >

            <div className="dashboard-bajas-modal">

                {/* CABECERA */}

                <div className="dashboard-bajas-modal-header">

                    <div className="dashboard-bajas-modal-title-group">

                        <span
                            className="dashboard-bajas-modal-eyebrow"
                            style={{
                                color: colorModal[categoriaSeleccionada]
                            }}
                        >
                            <FaFileInvoice />
                            DETALLE DE BAJAS DE NÓMINA
                        </span>

                        <h2>
                            {tituloModal[categoriaSeleccionada]}
                        </h2>

                        <p>
                            Consulta los registros correspondientes a esta categoría.
                        </p>

                    </div>

                    <button
                        type="button"
                        className="dashboard-bajas-modal-close"
                        onClick={cerrarDetalle}
                        aria-label="Cerrar modal"
                    >
                        <FaTimes />
                    </button>

                </div>

                {/* RESUMEN */}

                {!loadingDetalle && !errorDetalle && (

                    <div className="dashboard-bajas-modal-summary">

                        <div>
                            <span>Categoría seleccionada</span>
                            <strong>{categoriaSeleccionada}</strong>
                        </div>

                        <div>
                            <span>Total de registros</span>
                            <strong
                                className="dashboard-bajas-modal-count"
                                style={{
                                    color: colorModal[categoriaSeleccionada]
                                }}
                            >
                                {detalle.length}
                            </strong>
                        </div>

                    </div>

                )}

                {/* CARGANDO */}

                {loadingDetalle && (

                    <div className="dashboard-bajas-modal-state">

                        <div className="dashboard-bajas-modal-spinner" />

                        <p>
                            Cargando registros...
                        </p>

                    </div>

                )}

                {/* ERROR */}

                {!loadingDetalle && errorDetalle && (

                    <div className="dashboard-bajas-modal-state dashboard-bajas-modal-error">
                        <p>{errorDetalle}</p>
                    </div>

                )}

                {/* TABLA */}

                {!loadingDetalle && !errorDetalle && detalle.length > 0 && (

                    <>

                        <div className="dashboard-bajas-modal-table-heading">

                            <h3>
                                <FaListAlt />
                                Registros encontrados
                            </h3>

                            <span>
                                {detalle.length} registros
                            </span>

                        </div>

                        <div className="dashboard-bajas-table-container">

                            <table className="dashboard-bajas-table">

                                <thead>
                                    <tr>
                                        <th>Número de recepción</th>
                                        <th>Expediente</th>
                                        <th>Empresa</th>
                                        <th>Conductor</th>
                                        <th>Usuario</th>
                                    </tr>
                                </thead>

                                <tbody>

                                    {detalle.map((item, index) => (

                                        <tr key={`${item.expediente || "baja"}-${index}`}>

                                            <td>
                                                {item.numero_recepcion || "PENDIENTE"}
                                            </td>

                                            <td>
                                                {item.expediente || "—"}
                                            </td>

                                            <td>
                                                {item.empresa || "—"}
                                            </td>

                                            <td>
                                                {item.conductor || "—"}
                                            </td>

                                            <td>
                                                {item.usuario || "—"}
                                            </td>

                                        </tr>

                                    ))}

                                </tbody>

                            </table>

                        </div>

                    </>

                )}

                {/* SIN DATOS */}

                {!loadingDetalle && !errorDetalle && detalle.length === 0 && (

                    <div className="dashboard-bajas-modal-empty">

                        <FaFileInvoice />

                        <strong>
                            No hay registros disponibles
                        </strong>

                        <p>
                            No se encontraron bajas de nómina en esta categoría.
                        </p>

                    </div>

                )}

                {/* PIE */}

                <div className="dashboard-bajas-modal-footer">

                    <button
                        type="button"
                        onClick={cerrarDetalle}
                    >
                        Cerrar
                    </button>

                </div>

            </div>

        </div>,

        document.body
    );

    // =========================================
    // RENDER
    // =========================================

    return (

        <section className="dashboard-bajas">

            {/* CABECERA */}

            <div className="dashboard-bajas-header">

                <div className="dashboard-bajas-heading">

                    <span className="dashboard-bajas-eyebrow">
                        <FaFileInvoice />
                        GESTIÓN DE NÓMINA
                    </span>

                    <h2>
                        Estado de bajas de nómina
                    </h2>

                    <p>
                        Distribución de las solicitudes de baja según su estado de ejecución.
                    </p>

                </div>

                <div className="dashboard-bajas-header-actions">
                    {/* FILTRO POR AÑO */}
                    <div className="dashboard-bajas-year-filter">
                        <label htmlFor="dashboard-bajas-anio">
                            <icon />
                            Consultar año
                        </label>

                        <select
                            id="dashboard-bajas-anio"
                            value={anioSeleccionado}
                            onChange={(e) => setAnioSeleccionado(Number(e.target.value))}
                        >
                            {Array.from(
                                { length: new Date().getFullYear() - 2000 + 1 },
                                (_, index) => new Date().getFullYear() - index
                            ).map((anio) => (
                                <option key={anio} value={anio}>
                                    {anio}
                                </option>
                            ))}
                        </select>
                    </div>
                    <div className="dashboard-bajas-total">

                        <div className="dashboard-bajas-total-icon">
                            <FaFileInvoice />
                        </div>

                        <div className="dashboard-bajas-total-content">

                            <span>Total de bajas registradas</span>

                            <strong>
                                {loading ? "—" : resumen.total.toLocaleString("es-PE")}
                            </strong>

                            <small>
                                Solicitudes de baja de nómina
                            </small>

                        </div>

                    </div>

                    <button
                        type="button"
                        className="dashboard-bajas-refresh"
                        onClick={cargarResumen}
                        disabled={loading}
                    >
                        <FaSyncAlt className={loading ? "dashboard-bajas-refresh-spin" : ""} />
                        Actualizar
                    </button>

                </div>

            </div>

            {/* ERROR GENERAL */}

            {error && (

                <div className="dashboard-bajas-error">
                    {error}
                </div>

            )}

            {/* CONTENIDO */}

            {loading ? (

                <div className="dashboard-bajas-loading">
                    Cargando estadísticas de bajas de nómina...
                </div>

            ) : (

                <div className="dashboard-bajas-content">

                    {/* GRÁFICA */}

                    <div className="dashboard-bajas-chart-card">

                        <h3>
                            Distribución de bajas
                        </h3>

                        {resumen.total > 0 && datosGrafica.length > 0 ? (

                            <>

                                <div className="dashboard-bajas-chart">

                                    <ResponsiveContainer width="100%" height="100%">

                                        <PieChart>

                                            <Pie
                                                data={datosGrafica}
                                                dataKey="value"
                                                nameKey="name"
                                                cx="50%"
                                                cy="50%"
                                                innerRadius={73}
                                                outerRadius={100}
                                                paddingAngle={3}
                                                stroke="none"
                                                isAnimationActive={true}
                                                onClick={(data) => {
                                                    const categoria = {
                                                        "Ejecutados": "EJECUTADO",
                                                        "No ejecutados": "NO EJECUTADO",
                                                        "En proceso": "EN PROCESO"
                                                    }[data.name];

                                                    if (categoria) {
                                                        cargarDetalle(categoria);
                                                    }
                                                }}
                                                style={{ cursor: "pointer" }}
                                            >

                                                {datosGrafica.map((item) => (

                                                    <Cell
                                                        key={item.name}
                                                        fill={item.color}
                                                    />

                                                ))}

                                            </Pie>

                                            <Tooltip
                                                formatter={(value) => [
                                                    value,
                                                    "Registros"
                                                ]}
                                            />

                                        </PieChart>

                                    </ResponsiveContainer>

                                    <div className="dashboard-bajas-chart-center">

                                        <span>Total</span>

                                        <strong>
                                            {resumen.total.toLocaleString("es-PE")}
                                        </strong>

                                        <small>
                                            Bajas
                                        </small>

                                    </div>

                                </div>

                                <div className="dashboard-bajas-chart-legend">

                                    {datosGrafica.map((item) => (

                                        <button
                                            key={item.name}
                                            type="button"
                                            onClick={() => {
                                                const categoria = {
                                                    "Ejecutados": "EJECUTADO",
                                                    "No ejecutados": "NO EJECUTADO",
                                                    "En proceso": "EN PROCESO"
                                                }[item.name];

                                                cargarDetalle(categoria);
                                            }}
                                        >

                                            <span
                                                style={{
                                                    backgroundColor: item.color
                                                }}
                                            />

                                            {item.name}

                                        </button>

                                    ))}

                                </div>

                            </>

                        ) : (

                            <div className="dashboard-bajas-chart-empty">
                                No hay bajas de nómina registradas.
                            </div>

                        )}

                        <div className="dashboard-bajas-chart-footer">
                            Selecciona una categoría para consultar sus registros.
                        </div>

                    </div>

                    {/* TARJETAS DE ESTADO */}

                    <div className="dashboard-bajas-categories">

                        <div className="dashboard-bajas-categories-title">

                            <div>
                                <h3>
                                    Clasificación de solicitudes
                                </h3>

                                <p>
                                    Selecciona una categoría para ver su detalle.
                                </p>
                            </div>

                            <span>
                                {resumen.total} registros
                            </span>

                        </div>

                        <div className="dashboard-bajas-cards">

                            {categorias.map((item) => (

                                <button
                                    key={item.id}
                                    type="button"
                                    className="dashboard-bajas-card"
                                    onClick={() => cargarDetalle(item.id)}
                                >

                                    <div
                                        className="dashboard-bajas-card-icon"
                                        style={{
                                            color: item.color,
                                            backgroundColor: item.background
                                        }}
                                    >
                                        {item.icon}
                                    </div>

                                    <div className="dashboard-bajas-card-info">

                                        <strong>
                                            {item.title}
                                        </strong>

                                        <span>
                                            {item.id === "EN PROCESO" && item.value === 0
                                                ? "No hay bajas de nómina en proceso"
                                                : item.description}
                                        </span>

                                    </div>

                                    <strong
                                        className="dashboard-bajas-card-total"
                                        style={{ color: item.color }}
                                    >
                                        {item.value.toLocaleString("es-PE")}
                                    </strong>

                                </button>

                            ))}

                        </div>

                    </div>

                </div>

            )}

            {modal}

        </section>

    );

}

export default DashboardBajaNominaChart;
