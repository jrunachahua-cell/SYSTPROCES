import { useMemo, useState } from "react";

import {
    FaBuilding,
    FaMapMarkedAlt,
    FaChartBar,
    FaSearch,
    FaTimes,
    FaMapPin,
    FaChevronDown,
    FaChevronRight
} from "react-icons/fa";

import useDashboardEmpresas from "../../hooks/useDashboardEmpresas";
import "../../styles/dashboard/dashboardEmpresasChart.css";

const PALETA_DEPARTAMENTOS = [
    { base: "#60A5FA", oscuro: "#1D4ED8" },
    { base: "#34D399", oscuro: "#047857" },
    { base: "#C084FC", oscuro: "#7E22CE" },
    { base: "#FDBA74", oscuro: "#C2410C" },
    { base: "#22D3EE", oscuro: "#0E7490" },
    { base: "#F472B6", oscuro: "#BE185D" },
    { base: "#FACC15", oscuro: "#A16207" },
    { base: "#A3E635", oscuro: "#4D7C0F" },
    { base: "#818CF8", oscuro: "#4338CA" },
    { base: "#FB7185", oscuro: "#BE123C" },
    { base: "#2DD4BF", oscuro: "#0F766E" },
    { base: "#A8A29E", oscuro: "#57534E" }
];

const COLORES_POR_DEPARTAMENTO = {
    "la libertad": { base: "#60A5FA", oscuro: "#1D4ED8" },
    "lambayeque": { base: "#34D399", oscuro: "#047857" },
    "cajamarca": { base: "#C084FC", oscuro: "#7E22CE" },
    "ancash": { base: "#FDBA74", oscuro: "#C2410C" },
    "áncash": { base: "#FDBA74", oscuro: "#C2410C" }
};

function normalizarNombre(nombre) {
    return (nombre || "").trim().toLocaleLowerCase("es-PE");
}

function obtenerPaleta(departamento) {
    const nombre = normalizarNombre(departamento);
    if (COLORES_POR_DEPARTAMENTO[nombre]) return COLORES_POR_DEPARTAMENTO[nombre];

    let hash = 0;
    for (let i = 0; i < nombre.length; i++) {
        hash = (hash * 31 + nombre.charCodeAt(i)) >>> 0;
    }
    return PALETA_DEPARTAMENTOS[hash % PALETA_DEPARTAMENTOS.length];
}

function formatearNumero(numero) {
    return Number(numero || 0).toLocaleString("es-PE");
}

function DashboardEmpresasChart() {
    const {
        resumen,
        loading,
        error,
        cargarEmpresasActivas,
        detalle,
        modalAbierto,
        loadingDetalle,
        errorDetalle,
        seleccionarProvincia,
        cerrarModal
    } = useDashboardEmpresas();

    const [departamentosAbiertos, setDepartamentosAbiertos] = useState({});

    const provincias = useMemo(() => {
        const origen = Array.isArray(resumen?.provincias) ? resumen.provincias : [];
        return origen
            .map((provincia) => ({
                ...provincia,
                total_empresas: Number(provincia.total_empresas) || 0,
                paleta: obtenerPaleta(provincia.departamento)
            }))
            .sort((a, b) => {
                const porDepartamento = (a.departamento || "").localeCompare(
                    b.departamento || "", "es", { sensitivity: "base" }
                );
                return porDepartamento || (a.provincia || "").localeCompare(
                    b.provincia || "", "es", { sensitivity: "base" }
                );
            });
    }, [resumen?.provincias]);

    const departamentos = useMemo(() => {
        const agrupados = new Map();
        provincias.forEach((provincia) => {
            const nombre = (provincia.departamento || "Sin departamento").trim();
            const clave = normalizarNombre(nombre);
            if (!agrupados.has(clave)) {
                agrupados.set(clave, {
                    clave,
                    nombre,
                    paleta: provincia.paleta,
                    provincias: [],
                    total_empresas: 0
                });
            }
            const grupo = agrupados.get(clave);
            grupo.provincias.push(provincia);
            grupo.total_empresas += provincia.total_empresas;
        });
        return Array.from(agrupados.values()).sort((a, b) =>
            a.nombre.localeCompare(b.nombre, "es", { sensitivity: "base" })
        );
    }, [provincias]);

    const alternarDepartamento = (clave) => {
        setDepartamentosAbiertos((actual) => ({
            ...actual,
            [clave]: !actual[clave]
        }));
    };

    const totalDepartamentos = departamentos.length;
    const totalProvincias = provincias.length;

    return (
        <>
            <section className="empresas-chart-card">
                <header className="empresas-chart-header">
                    <div className="empresas-chart-heading">
                        <span className="empresas-chart-eyebrow">
                            <FaMapMarkedAlt /> DISTRIBUCIÓN GEOGRÁFICA
                        </span>
                        <h2>Empresas activas por departamento</h2>
                        <p>
                            Selecciona un departamento para desplegar sus provincias.
                            Luego selecciona una provincia para consultar las empresas registradas.
                        </p>
                    </div>

                    <div className="empresas-chart-total">
                        <div className="empresas-total-icon"><FaBuilding /></div>
                        <div className="empresas-total-content">
                            <span>Total de empresas activas</span>
                            <strong>{loading ? "—" : formatearNumero(resumen?.total_empresas_activas)}</strong>
                            <small>En el sistema</small>
                        </div>
                    </div>
                </header>

                {!loading && !error && provincias.length > 0 && (
                    <div className="empresas-chart-metrics">
                        <div className="empresas-metric">
                            <span className="empresas-metric-icon"><FaMapPin /></span>
                            <div><strong>{totalProvincias}</strong><span>Provincias</span></div>
                        </div>
                        <div className="empresas-metric-divider" />
                        <div className="empresas-metric">
                            <span className="empresas-metric-icon empresas-metric-icon-green"><FaMapMarkedAlt /></span>
                            <div><strong>{totalDepartamentos}</strong><span>Departamentos</span></div>
                        </div>
                        <div className="empresas-metric-divider" />
                        <div className="empresas-metric">
                            <span className="empresas-metric-icon empresas-metric-icon-purple"><FaChartBar /></span>
                            <div><strong>{formatearNumero(resumen?.total_empresas_activas)}</strong><span>Empresas activas</span></div>
                        </div>
                    </div>
                )}

                {loading ? (
                    <div className="empresas-chart-state">
                        <span className="empresas-chart-spinner" />
                        <p>Cargando empresas por provincia...</p>
                    </div>
                ) : error ? (
                    <div className="empresas-chart-state empresas-chart-error">
                        <p>{error}</p>
                        <button type="button" className="empresas-chart-retry" onClick={cargarEmpresasActivas}>Reintentar</button>
                    </div>
                ) : departamentos.length === 0 ? (
                    <div className="empresas-chart-state">
                        <span className="empresas-chart-empty-icon"><FaSearch /></span>
                        <p className="empresas-chart-empty-title">No hay empresas activas para mostrar</p>
                        <p>Los departamentos aparecerán cuando existan empresas activas con ubicación válida.</p>
                    </div>
                ) : (
                    <div className="empresas-departments-list">
                        <div className="empresas-chart-guide">
                            <span className="empresas-guide-dot" />
                            Haz clic en una tarjeta para ver el detalle de sus provincias.
                        </div>

                        {departamentos.map((departamento) => {
                            const abierto = Boolean(departamentosAbiertos[departamento.clave]);
                            return (
                                <article className={`empresas-department-card ${abierto ? "is-open" : ""}`} key={departamento.clave}>
                                    <button
                                        type="button"
                                        className="empresas-department-trigger"
                                        onClick={() => alternarDepartamento(departamento.clave)}
                                        aria-expanded={abierto}
                                    >
                                        <span className="empresas-department-color" style={{ background: departamento.paleta.base }} />
                                        <span className="empresas-department-main">
                                            <strong>{departamento.nombre}</strong>
                                            <small>{departamento.provincias.length} {departamento.provincias.length === 1 ? "provincia" : "provincias"}</small>
                                        </span>
                                        <span className="empresas-department-total">
                                            <strong>{formatearNumero(departamento.total_empresas)}</strong>
                                            <small>empresas activas</small>
                                        </span>
                                        <span className="empresas-department-chevron">
                                            {abierto ? <FaChevronDown /> : <FaChevronRight />}
                                        </span>
                                    </button>

                                    {abierto && (
                                        <div className="empresas-provinces-grid">
                                            {departamento.provincias.map((provincia) => (
                                                <button
                                                    type="button"
                                                    className="empresas-province-card"
                                                    key={provincia.id_provincia ?? `${departamento.clave}-${provincia.provincia}`}
                                                    onClick={() => seleccionarProvincia(provincia.id_provincia)}
                                                    disabled={provincia.id_provincia == null}
                                                >
                                                    <span className="empresas-province-name">{provincia.provincia}</span>
                                                    <span className="empresas-province-count">{formatearNumero(provincia.total_empresas)}</span>
                                                    <span className="empresas-province-caption">Empresas activas</span>
                                                    <span className="empresas-province-action">Ver empresas <FaChevronRight /></span>
                                                </button>
                                            ))}
                                        </div>
                                    )}
                                </article>
                            );
                        })}
                    </div>
                )}

                {!loading && !error && provincias.length > 0 && (
                    <footer className="empresas-chart-footer">
                        <div className="empresas-chart-legend"><span className="empresas-chart-legend-dot" /> Empresas activas</div>
                        <span className="empresas-chart-hint">{totalProvincias} provincias · {totalDepartamentos} departamentos</span>
                    </footer>
                )}
            </section>

            {/* =====================================
                MODAL DE DETALLE POR PROVINCIA
            ===================================== */}

            {modalAbierto && (

                <div
                    className="empresas-modal-overlay"
                    onMouseDown={(event) => {
                        if (event.target === event.currentTarget) {
                            cerrarModal();
                        }
                    }}
                >

                    <section
                        className="empresas-modal"
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="empresas-modal-title"
                    >

                        <header className="empresas-modal-header">

                            <div className="empresas-modal-title-group">

                                <span className="empresas-modal-eyebrow">
                                    <FaBuilding />
                                    DETALLE DE EMPRESAS ACTIVAS
                                </span>

                                <h2 id="empresas-modal-title">
                                    {detalle?.provincia ||
                                        "Empresas de la provincia"}
                                </h2>

                                <p>
                                    Departamento:{" "}
                                    <strong>
                                        {detalle?.departamento || "—"}
                                    </strong>
                                </p>

                            </div>

                            <button
                                type="button"
                                className="empresas-modal-close"
                                onClick={cerrarModal}
                                aria-label="Cerrar detalle"
                            >
                                <FaTimes />
                            </button>

                        </header>

                        {loadingDetalle ? (

                            <div className="empresas-modal-state">

                                <span className="empresas-chart-spinner" />

                                <p>
                                    Consultando empresas de la provincia...
                                </p>

                            </div>

                        ) : errorDetalle ? (

                            <div className="empresas-modal-state empresas-chart-error">

                                <p>{errorDetalle}</p>

                            </div>

                        ) : detalle ? (

                            <>

                                <div className="empresas-modal-summary">

                                    <div>
                                        <span>Provincia</span>
                                        <strong>
                                            {detalle.provincia}
                                        </strong>
                                    </div>

                                    <div>
                                        <span>Departamento</span>
                                        <strong>
                                            {detalle.departamento}
                                        </strong>
                                    </div>

                                    <div>
                                        <span>Empresas encontradas</span>
                                        <strong className="empresas-modal-count">
                                            {formatearNumero(
                                                detalle.total_empresas
                                            )}
                                        </strong>
                                    </div>

                                </div>

                                <div className="empresas-modal-table-heading">
                                    <h3>Empresas registradas</h3>
                                    <span>
                                        {formatearNumero(
                                            detalle.total_empresas
                                        )}{" "}
                                        registros
                                    </span>
                                </div>

                                <div className="empresas-modal-table-wrapper">

                                    <table className="empresas-modal-table">

                                        <thead>
                                            <tr>
                                                <th>Departamento</th>
                                                <th>Provincia</th>
                                                <th>RUC</th>
                                                <th>Razón social</th>
                                            </tr>
                                        </thead>

                                        <tbody>

                                            {detalle.empresas.map(
                                                (empresa) => (

                                                    <tr key={empresa.id_empresa}>

                                                        <td>
                                                            {empresa.departamento ||
                                                                detalle.departamento}
                                                        </td>

                                                        <td>
                                                            {empresa.provincia ||
                                                                detalle.provincia}
                                                        </td>

                                                        <td className="empresas-modal-ruc">
                                                            {empresa.ruc || "—"}
                                                        </td>

                                                        <td className="empresas-modal-razon">
                                                            {empresa.razon_social || "—"}
                                                        </td>

                                                    </tr>

                                                )
                                            )}

                                            {detalle.empresas.length === 0 && (

                                                <tr>
                                                    <td colSpan={4}>
                                                        No hay empresas para mostrar.
                                                    </td>
                                                </tr>

                                            )}

                                        </tbody>

                                    </table>

                                </div>

                            </>

                        ) : null}

                        <footer className="empresas-modal-footer">

                            <button
                                type="button"
                                onClick={cerrarModal}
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

export default DashboardEmpresasChart;
