
import {
    PieChart,
    Pie,
    Cell,
    Tooltip,
    ResponsiveContainer
} from "recharts";

import {
    FaBarcode,
    FaChartBar,
    FaTimes,
    FaSyncAlt
} from "react-icons/fa";

import useDashboardCodigoEmpresa
    from "../../hooks/useDashboardCodigoEmpresa";

import "../../styles/dashboard/dashboardCodigoEmpresaChart.css";

const COLORES = [
    "#2563eb",
    "#16a34a",
    "#f59e0b",
    "#8b5cf6",
    "#ec4899"
];

const formatoNumero = (valor) => {
    return new Intl.NumberFormat("es-PE").format(
        Number(valor) || 0
    );
};

function DashboardCodigoEmpresaChart() {

    const {
        resumen,
        detalle,
        tipoSeleccionado,
        loading,
        loadingDetalle,
        error,
        errorDetalle,
        cargarDetalle,
        cerrarDetalle,
        cargarResumen
    } = useDashboardCodigoEmpresa();

    const tiposServicio = resumen.tipos_servicio || [];

    const hayCodigos = tiposServicio.some(
        (tipo) => Number(tipo.total_codigos) > 0
    );

    const datosGrafica = tiposServicio.map((tipo) => ({
        nombre: tipo.tipo_servicio,
        total: Number(tipo.total_codigos) || 0
    }));

    return (
        <>
            <section className="dashboard-codigos">

                {/* ENCABEZADO DEL MÓDULO */}

                <header className="dashboard-codigos-header">

                    <div className="dashboard-codigos-heading">

                        <span className="dashboard-codigos-eyebrow">
                            <FaChartBar />
                            DISTRIBUCIÓN POR SERVICIO
                        </span>

                        <h2>
                            Códigos de empresa por tipo de servicio
                        </h2>

                        <p>
                            Consulta la distribución de códigos activos y vigentes
                            según los tipos de servicio registrados en el sistema.
                        </p>

                    </div>

                    <div className="dashboard-codigos-header-actions">

                        <div className="dashboard-codigos-total">

                            <div className="dashboard-codigos-total-icon">
                                <FaBarcode />
                            </div>

                            <div className="dashboard-codigos-total-content">
                                <span>Total de códigos activos</span>

                                <strong>
                                    {loading
                                        ? "—"
                                        : formatoNumero(resumen.total_codigos_activos)
                                    }
                                </strong>

                                <small>En el sistema</small>
                            </div>

                        </div>

                        <button
                            type="button"
                            className="dashboard-codigos-refresh"
                            onClick={cargarResumen}
                            disabled={loading}
                            title="Actualizar información"
                            aria-label="Actualizar información"
                        >
                            <FaSyncAlt />
                            <span>
                                {loading ? "Cargando..." : "Actualizar"}
                            </span>
                        </button>

                    </div>

                </header>

                {/* ERROR GENERAL */}

                {error && (
                    <div className="dashboard-codigos-error">
                        {error}
                    </div>
                )}

                {/* CONTENIDO PRINCIPAL */}

                {loading ? (

                    <div className="dashboard-codigos-loading">
                        Cargando información de códigos...
                    </div>

                ) : (

                    <div className="dashboard-codigos-content">

                        {/* GRÁFICA CIRCULAR */}

                        <div className="dashboard-codigos-chart-card">

                            <h3>
                                Distribución general
                            </h3>

                            <div className="dashboard-codigos-chart">

                                {hayCodigos ? (

                                    <ResponsiveContainer
                                        width="100%"
                                        height="100%"
                                    >
                                        <PieChart>

                                            <Pie
                                                data={datosGrafica}
                                                dataKey="total"
                                                nameKey="nombre"
                                                cx="50%"
                                                cy="50%"
                                                innerRadius="58%"
                                                outerRadius="82%"
                                                paddingAngle={3}
                                                stroke="none"
                                            >
                                                {datosGrafica.map(
                                                    (entrada, index) => (
                                                        <Cell
                                                            key={`${entrada.nombre}-${index}`}
                                                            fill={
                                                                COLORES[
                                                                index % COLORES.length
                                                                ]
                                                            }
                                                        />
                                                    )
                                                )}
                                            </Pie>

                                            <Tooltip
                                                formatter={(valor) => [
                                                    formatoNumero(valor),
                                                    "Códigos"
                                                ]}
                                            />

                                        </PieChart>
                                    </ResponsiveContainer>

                                ) : (

                                    <div className="dashboard-codigos-chart-empty">
                                        No hay códigos activos registrados.
                                    </div>

                                )}

                                <div className="dashboard-codigos-chart-center">

                                    <strong>
                                        {formatoNumero(
                                            resumen.total_codigos_activos
                                        )}
                                    </strong>

                                    <span>
                                        Códigos activos
                                    </span>

                                </div>

                            </div>

                            <div className="dashboard-codigos-chart-footer">
                                Total general de códigos activos y vigentes
                            </div>

                        </div>

                        {/* TARJETAS POR SERVICIO */}

                        <div className="dashboard-codigos-services">

                            <div className="dashboard-codigos-services-title">

                                <div>
                                    <h3>
                                        Tipos de servicio
                                    </h3>

                                    <p>
                                        Selecciona un servicio para consultar sus códigos.
                                    </p>
                                </div>

                                <span>
                                    {tiposServicio.length} registrados
                                </span>

                            </div>

                            {tiposServicio.length > 0 ? (

                                <div className="dashboard-codigos-cards">

                                    {tiposServicio.map((tipo, index) => {

                                        const seleccionado =
                                            tipoSeleccionado?.id_tipo_servicio ===
                                            tipo.id_tipo_servicio;

                                        return (

                                            <button
                                                type="button"
                                                key={tipo.id_tipo_servicio}
                                                className={`dashboard-codigo-card ${seleccionado ? "selected" : ""
                                                    }`}
                                                onClick={() => cargarDetalle(tipo)}
                                                aria-pressed={seleccionado}
                                            >

                                                <span
                                                    className="dashboard-codigo-card-indicator"
                                                    style={{
                                                        backgroundColor:
                                                            COLORES[
                                                            index % COLORES.length
                                                            ]
                                                    }}
                                                />

                                                <span className="dashboard-codigo-card-info">

                                                    <span className="dashboard-codigo-card-name">
                                                        {tipo.tipo_servicio}
                                                    </span>

                                                    <span className="dashboard-codigo-card-description">
                                                        Códigos activos
                                                    </span>

                                                </span>

                                                <strong className="dashboard-codigo-card-total">
                                                    {formatoNumero(
                                                        tipo.total_codigos
                                                    )}
                                                </strong>

                                            </button>

                                        );

                                    })}

                                </div>

                            ) : (

                                <div className="dashboard-codigos-empty">
                                    No hay tipos de servicio activos.
                                </div>

                            )}

                        </div>

                    </div>

                )}

            </section>

            {/* MODAL DE DETALLE POR TIPO DE SERVICIO */}

            {tipoSeleccionado && (

                <div
                    className="dashboard-codigos-modal-overlay"
                    onMouseDown={(event) => {
                        if (event.target === event.currentTarget) {
                            cerrarDetalle();
                        }
                    }}
                >

                    <section
                        className="dashboard-codigos-modal"
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="dashboard-codigos-modal-title"
                    >

                        {/* CABECERA DEL MODAL */}

                        <header className="dashboard-codigos-modal-header">

                            <div className="dashboard-codigos-modal-title-group">

                                <span className="dashboard-codigos-modal-eyebrow">
                                    <FaBarcode />
                                    DETALLE DE CÓDIGOS DE EMPRESA
                                </span>

                                <h2 id="dashboard-codigos-modal-title">
                                    {tipoSeleccionado.tipo_servicio}
                                </h2>

                                <p>
                                    Consulta los códigos activos y vigentes
                                    correspondientes a este tipo de servicio.
                                </p>

                            </div>

                            <button
                                type="button"
                                className="dashboard-codigos-modal-close"
                                onClick={cerrarDetalle}
                                aria-label="Cerrar detalle"
                            >
                                <FaTimes />
                            </button>

                        </header>

                        {/* CONTENIDO DEL MODAL */}

                        {loadingDetalle ? (

                            <div className="dashboard-codigos-modal-state">
                                <span className="dashboard-codigos-modal-spinner" />

                                <p>
                                    Consultando códigos del servicio...
                                </p>
                            </div>

                        ) : errorDetalle ? (

                            <div className="dashboard-codigos-modal-state dashboard-codigos-modal-error">
                                {errorDetalle}
                            </div>

                        ) : detalle ? (

                            <>

                                <div className="dashboard-codigos-modal-summary">

                                    <div>
                                        <span>Tipo de servicio</span>

                                        <strong>
                                            {detalle.tipo_servicio}
                                        </strong>
                                    </div>

                                    <div>
                                        <span>Códigos encontrados</span>

                                        <strong className="dashboard-codigos-modal-count">
                                            {formatoNumero(
                                                detalle.total_codigos
                                            )}
                                        </strong>
                                    </div>

                                </div>

                                <div className="dashboard-codigos-modal-table-heading">

                                    <h3>
                                        Códigos registrados
                                    </h3>

                                    <span>
                                        {formatoNumero(detalle.total_codigos)} registros
                                    </span>

                                </div>

                                {detalle.codigos?.length > 0 ? (

                                    <div className="dashboard-codigos-table-container">

                                        <table className="dashboard-codigos-table">

                                            <thead>
                                                <tr>
                                                    <th>Código nuevo</th>
                                                    <th>Código anterior</th>
                                                    <th>Razón social</th>
                                                </tr>
                                            </thead>

                                            <tbody>

                                                {detalle.codigos.map(
                                                    (codigo, index) => (

                                                        <tr
                                                            key={`${codigo.codigo_nuevo}-${index}`}
                                                        >

                                                            <td>
                                                                <strong>
                                                                    {codigo.codigo_nuevo}
                                                                </strong>
                                                            </td>

                                                            <td>
                                                                {codigo.codigo_anterior || "—"}
                                                            </td>

                                                            <td>
                                                                {codigo.razon_social || "—"}
                                                            </td>

                                                        </tr>

                                                    )
                                                )}

                                            </tbody>

                                        </table>

                                    </div>

                                ) : (

                                    <div className="dashboard-codigos-modal-empty">
                                        Este tipo de servicio no tiene códigos activos.
                                    </div>

                                )}

                            </>

                        ) : null}

                        {/* PIE DEL MODAL */}

                        <footer className="dashboard-codigos-modal-footer">

                            <button
                                type="button"
                                onClick={cerrarDetalle}
                            >
                                Cerrar
                            </button>

                        </footer>

                    </section>

                </div>

            )}

        </>
    );

}

export default DashboardCodigoEmpresaChart;

