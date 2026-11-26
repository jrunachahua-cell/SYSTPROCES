
import {
    ResponsiveContainer,
    PieChart,
    Pie,
    Cell,
    Tooltip,
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid
} from "recharts";

import { useDashboardTarjetasTUC } from "../../hooks/useDashboardTarjetasTUC";

import "../../styles/dashboard/dashboardTarjetasTUCChart.css";

const COLORES_DONA = ["#2563EB", "#F59E0B"];

const COLORES_BARRAS = [
    "#2563EB",
    "#3B82F6",
    "#60A5FA",
    "#1D4ED8",
    "#0EA5E9",
    "#64748B"
];

const DashboardTarjetasTUCChart = () => {
    const {
        resumen,
        errores,
        detalle,
        loading,
        loadingDetalle,
        error,
        errorDetalle,
        cargarDatos,
        cargarDetalle,
        cerrarDetalle
    } = useDashboardTarjetasTUC();

    const datosDona = resumen
        ? [
            {
                nombre: "Devueltas por baja",
                cantidad: resumen.tarjetas_devuelta_baja
            },
            {
                nombre: "Errores de impresión",
                cantidad: resumen.tarjetas_error_impresion
            }
        ]
        : [];

    const seleccionarError = (dato) => {
        if (!dato || !dato.id_tipo_error_impresion) return;

        cargarDetalle(dato.id_tipo_error_impresion);
    };

    return (
        <section className="dashboard-tuc-card">
            <div className="dashboard-tuc-header">
                <div>
                    <span className="dashboard-tuc-eyebrow">
                        CONTROL DE TARJETAS
                    </span>

                    <h2>Tarjetas TUC</h2>

                    <p>
                        Distribución de tarjetas devueltas y errores de impresión.
                    </p>
                </div>

                <button
                    className="dashboard-tuc-refresh"
                    onClick={cargarDatos}
                    disabled={loading}
                    type="button"
                >
                    <span className={loading ? "tuc-spin" : ""}>↻</span>
                    Actualizar
                </button>
            </div>

            {loading ? (
                <div className="dashboard-tuc-message">
                    Cargando información de tarjetas...
                </div>
            ) : error ? (
                <div className="dashboard-tuc-error">
                    {error}
                </div>
            ) : (
                <>
                    <div className="dashboard-tuc-total">
                        <span>Total de tarjetas registradas</span>
                        <strong>
                            {(resumen?.total_tarjetas || 0).toLocaleString("es-PE")}
                        </strong>
                    </div>

                    <div className="dashboard-tuc-grid">

                        {/* GRÁFICA DE DONA */}
                        <div className="dashboard-tuc-panel">
                            <div className="dashboard-tuc-panel-header">
                                <div>
                                    <h3>Estado de tarjetas</h3>
                                    <p>Distribución según condición</p>
                                </div>
                            </div>

                            <div className="dashboard-tuc-donut">
                                <ResponsiveContainer width="100%" height="100%">
                                    <PieChart>
                                        <Pie
                                            data={datosDona}
                                            dataKey="cantidad"
                                            nameKey="nombre"
                                            cx="50%"
                                            cy="50%"
                                            innerRadius="62%"
                                            outerRadius="82%"
                                            paddingAngle={3}
                                            stroke="none"
                                        >
                                            {datosDona.map((item, index) => (
                                                <Cell
                                                    key={item.nombre}
                                                    fill={COLORES_DONA[index]}
                                                />
                                            ))}
                                        </Pie>

                                        <Tooltip
                                            formatter={(value) => [
                                                value,
                                                "Tarjetas"
                                            ]}
                                        />
                                    </PieChart>
                                </ResponsiveContainer>

                                <div className="dashboard-tuc-donut-center">
                                    <strong>
                                        {(resumen?.total_tarjetas || 0).toLocaleString("es-PE")}
                                    </strong>
                                    <span>Total</span>
                                </div>
                            </div>

                            <div className="dashboard-tuc-legend">
                                {datosDona.map((item, index) => (
                                    <div
                                        className="dashboard-tuc-legend-item"
                                        key={item.nombre}
                                    >
                                        <div className="dashboard-tuc-legend-label">
                                            <span
                                                className="dashboard-tuc-dot"
                                                style={{
                                                    backgroundColor: COLORES_DONA[index]
                                                }}
                                            />
                                            <span>{item.nombre}</span>
                                        </div>

                                        <strong>
                                            {item.cantidad.toLocaleString("es-PE")}
                                        </strong>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* GRÁFICA DE BARRAS */}
                        <div className="dashboard-tuc-panel">
                            <div className="dashboard-tuc-panel-header">
                                <div>
                                    <h3>Errores de impresión</h3>
                                    <p>
                                        Selecciona una barra para consultar sus tarjetas
                                    </p>
                                </div>
                            </div>

                            <div className="dashboard-tuc-bars">
                                {errores.length > 0 ? (
                                    <ResponsiveContainer width="100%" height="100%">
                                        <BarChart
                                            data={errores}
                                            margin={{
                                                top: 15,
                                                right: 12,
                                                left: -12,
                                                bottom: 55
                                            }}
                                        >
                                            <CartesianGrid
                                                strokeDasharray="3 3"
                                                vertical={false}
                                                stroke="#E8EDF4"
                                            />

                                            <XAxis
                                                dataKey="tipo_error"
                                                interval={0}
                                                angle={-28}
                                                textAnchor="end"
                                                height={75}
                                                tick={{
                                                    fontSize: 10,
                                                    fill: "#64748B"
                                                }}
                                                axisLine={false}
                                                tickLine={false}
                                            />

                                            <YAxis
                                                allowDecimals={false}
                                                tick={{
                                                    fontSize: 11,
                                                    fill: "#64748B"
                                                }}
                                                axisLine={false}
                                                tickLine={false}
                                            />

                                            <Tooltip
                                                formatter={(value) => [
                                                    value,
                                                    "Tarjetas"
                                                ]}
                                            />

                                            <Bar
                                                dataKey="total_tarjetas"
                                                radius={[7, 7, 0, 0]}
                                                maxBarSize={48}
                                                cursor="pointer"
                                                onClick={seleccionarError}
                                            >
                                                {errores.map((item, index) => (
                                                    <Cell
                                                        key={item.id_tipo_error_impresion}
                                                        fill={
                                                            COLORES_BARRAS[
                                                            index % COLORES_BARRAS.length
                                                            ]
                                                        }
                                                    />
                                                ))}
                                            </Bar>
                                        </BarChart>
                                    </ResponsiveContainer>
                                ) : (
                                    <div className="dashboard-tuc-empty">
                                        No hay tipos de error registrados.
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </>
            )}

            {/* MODAL DE DETALLE */}
            {(detalle || loadingDetalle || errorDetalle) && (
                <div
                    className="dashboard-tuc-modal-overlay"
                    onClick={cerrarDetalle}
                >
                    <div
                        className="dashboard-tuc-modal"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="dashboard-tuc-modal-header">
                            <div>
                                <span className="dashboard-tuc-eyebrow">
                                    DETALLE DE TARJETAS
                                </span>

                                <h3>
                                    {detalle?.tipo_error || "Cargando detalle..."}
                                </h3>

                                {detalle && (
                                    <p>
                                        {detalle.total_tarjetas} tarjetas encontradas
                                    </p>
                                )}
                            </div>

                            <button
                                type="button"
                                className="dashboard-tuc-modal-close"
                                onClick={cerrarDetalle}
                                aria-label="Cerrar"
                            >
                                ×
                            </button>
                        </div>

                        {loadingDetalle ? (
                            <div className="dashboard-tuc-message">
                                Cargando tarjetas...
                            </div>
                        ) : errorDetalle ? (
                            <div className="dashboard-tuc-error">
                                {errorDetalle}
                            </div>
                        ) : (
                            <div className="dashboard-tuc-table-container">
                                <table className="dashboard-tuc-table">
                                    <thead>
                                        <tr>
                                            <th>Serie</th>
                                            <th>Placa</th>
                                            <th>Empresa</th>
                                            <th>Tipo de servicio</th>
                                        </tr>
                                    </thead>

                                    <tbody>
                                        {detalle?.tarjetas?.length > 0 ? (
                                            detalle.tarjetas.map((tarjeta, index) => (
                                                <tr key={`${tarjeta.serie}-${index}`}>
                                                    <td>
                                                        <strong>{tarjeta.serie}</strong>
                                                    </td>
                                                    <td>{tarjeta.placa}</td>
                                                    <td>{tarjeta.razon_social}</td>
                                                    <td>{tarjeta.tipo_servicio}</td>
                                                </tr>
                                            ))
                                        ) : (
                                            <tr>
                                                <td colSpan="4" className="dashboard-tuc-no-data">
                                                    No hay tarjetas registradas para este tipo de error.
                                                </td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        )}

                        <div className="dashboard-tuc-modal-footer">
                            <button
                                type="button"
                                onClick={cerrarDetalle}
                            >
                                Cerrar
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </section>
    );
};

export default DashboardTarjetasTUCChart;
