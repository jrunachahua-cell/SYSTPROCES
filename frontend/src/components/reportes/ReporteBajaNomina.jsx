import { useState } from "react";
import "../../styles/reportes/reporteBajaNomina.css";

import DataTable from "../common/DataTable";

import {
    FaSearch,
    FaBroom,
    FaFileExcel,
    FaFilePdf,
    FaEye,
} from "react-icons/fa";

function formatearFecha(valor, incluirHora = false) {
    if (!valor) return "—";

    const fecha = new Date(valor);

    if (Number.isNaN(fecha.getTime())) {
        return "—";
    }

    return incluirHora
        ? fecha.toLocaleString("es-PE")
        : fecha.toLocaleDateString("es-PE");
}

function obtenerIdEmpresa(empresa) {
    return empresa.id_empresa ?? empresa.IdEmpresa;
}

function obtenerNombreEmpresa(empresa) {
    return (
        empresa.razon_social ??
        empresa.RazonSocial ??
        empresa.nombre_comercial ??
        empresa.NombreComercial ??
        empresa.ruc ??
        empresa.RUC ??
        "Empresa sin nombre"
    );
}

function obtenerIdUsuario(usuario) {
    return usuario.id_usuario ?? usuario.IdUsuario ?? usuario.id;
}


function obtenerNombreUsuario(usuario) {
    const nombre = [
        usuario.nombres ?? usuario.Nombres,
        usuario.apellidos ?? usuario.Apellidos,
    ]
        .filter(Boolean)
        .join(" ")
        .trim();

    return (
        usuario.usuario ??
        usuario.Usuario ??
        usuario.nombre_usuario ??
        nombre
    ) || "Usuario";
}


function ReporteBajaNomina({
    datos = [],
    loading = false,
    exportando = false,
    error = null,
    errorExportacion = null,
    empresas = [],
    usuarios = [],
    onConsultar,
    onLimpiar,
    onExportar,
    onVerDetalles,
}) {
    const filtrosIniciales = {
        fecha_desde: "",
        fecha_hasta: "",
        estado: "",
        id_empresa: "",
        id_usuario: "",
    };

    const [filtros, setFiltros] = useState(filtrosIniciales);

    const actualizarFiltro = (campo, valor) => {
        setFiltros((actuales) => ({
            ...actuales,
            [campo]: valor,
        }));
    };

    const consultar = () => {
        onConsultar?.({
            ...filtros,
            id_empresa: filtros.id_empresa
                ? Number(filtros.id_empresa)
                : undefined,
            id_usuario: filtros.id_usuario
                ? Number(filtros.id_usuario)
                : undefined,
            fecha_desde: filtros.fecha_desde || undefined,
            fecha_hasta: filtros.fecha_hasta || undefined,
            estado: filtros.estado || undefined,
        });
    };

    const limpiar = () => {
        setFiltros({ ...filtrosIniciales });
        onLimpiar?.();
    };

    const exportar = (formato) => {
        onExportar?.(
            {
                ...filtros,
                id_empresa: filtros.id_empresa
                    ? Number(filtros.id_empresa)
                    : undefined,
                id_usuario: filtros.id_usuario
                    ? Number(filtros.id_usuario)
                    : undefined,
                fecha_desde: filtros.fecha_desde || undefined,
                fecha_hasta: filtros.fecha_hasta || undefined,
                estado: filtros.estado || undefined,
            },
            formato
        );
    };

    const columnas = [
        { key: "numero_recepcion", title: "N.º Recepción" },
        { key: "expediente", title: "Expediente" },
        { key: "nombres", title: "Conductor" },
        { key: "dni", title: "DNI" },
        { key: "empresa", title: "Empresa" },
        { key: "proveido", title: "Proveído" },
        { key: "fecha_proveido", title: "Fecha proveído" },
        { key: "usuario", title: "Usuario" },
        { key: "estado", title: "Estado" },
        { key: "fecha_creacion", title: "Fecha de creación" },
        { key: "acciones", title: "Acciones" },
    ];

    const datosPreparados = datos.map((row) => {
        const estadoNormalizado = String(row.estado ?? "")
            .trim()
            .toLowerCase();

        const ejecutado = estadoNormalizado === "ejecutado";

        return {
            ...row,
            numero_recepcion: row.numero_recepcion || "—",
            expediente: row.expediente || "—",
            nombres: row.nombres || "—",
            dni: row.dni || "—",
            empresa:
                row.empresa_razon_social ||
                row.empresa_nombre_comercial ||
                row.empresa_ruc ||
                "—",
            proveido: row.proveido || "—",
            fecha_proveido: formatearFecha(row.fecha_proveido),
            usuario: row.usuario || "—",
            estado: (
                <span
                    className={`reporte-baja-badge ${ejecutado ? "ejecutado" : "no-ejecutado"
                        }`}
                >
                    {row.estado || "—"}
                </span>
            ),
            fecha_creacion: formatearFecha(row.fecha_creacion, true),
            acciones: (
                <div className="reporte-baja-actions">
                    <button
                        type="button"
                        className="reporte-baja-btn-view"
                        onClick={() => onVerDetalles?.(row)}
                        title="Ver detalles"
                        aria-label="Ver detalles"
                    >
                        <FaEye />
                    </button>
                </div>
            ),
        };
    });

    return (
        <section className="reporte-baja-nomina">
            {/* CABECERA DE LA TARJETA */}
            <header className="reporte-baja-header">
                <div className="reporte-baja-header__title">
                    <h2>Reporte de Baja de Nómina</h2>
                    <p>
                        Consulta y exporta los registros según los filtros
                        seleccionados.
                    </p>
                </div>

                <div className="reporte-baja-total">
                    <strong>{datos.length}</strong>
                    <span>registros encontrados</span>
                </div>
            </header>

            {/* CUERPO: FILTROS, ACCIONES Y MENSAJES */}
            <div className="reporte-baja-nomina__body">
                <div className="reporte-baja-filtros">
                    <div className="reporte-baja-campo reporte-baja-campo--desde">
                        <label htmlFor="baja-fecha-desde">
                            Fecha desde
                        </label>
                        <input
                            id="baja-fecha-desde"
                            type="date"
                            value={filtros.fecha_desde}
                            max={filtros.fecha_hasta || undefined}
                            onChange={(e) =>
                                actualizarFiltro(
                                    "fecha_desde",
                                    e.target.value
                                )
                            }
                        />
                    </div>

                    <div className="reporte-baja-campo reporte-baja-campo--hasta">
                        <label htmlFor="baja-fecha-hasta">
                            Fecha hasta
                        </label>
                        <input
                            id="baja-fecha-hasta"
                            type="date"
                            value={filtros.fecha_hasta}
                            min={filtros.fecha_desde || undefined}
                            onChange={(e) =>
                                actualizarFiltro(
                                    "fecha_hasta",
                                    e.target.value
                                )
                            }
                        />
                    </div>

                    <div className="reporte-baja-campo reporte-baja-campo--estado">
                        <label htmlFor="baja-estado">Estado</label>
                        <select
                            id="baja-estado"
                            value={filtros.estado}
                            onChange={(e) =>
                                actualizarFiltro("estado", e.target.value)
                            }
                        >
                            <option value="">Todos los estados</option>
                            <option value="Ejecutado">Ejecutado</option>
                            <option value="No ejecutado">No ejecutado</option>
                        </select>
                    </div>

                    <div className="reporte-baja-campo reporte-baja-campo--empresa">
                        <label htmlFor="baja-empresa">Empresa</label>
                        <select
                            id="baja-empresa"
                            value={filtros.id_empresa}
                            onChange={(e) =>
                                actualizarFiltro(
                                    "id_empresa",
                                    e.target.value
                                )
                            }
                        >
                            <option value="">Todas las empresas</option>

                            {empresas.map((empresa) => {
                                const id = obtenerIdEmpresa(empresa);

                                return (
                                    <option key={id} value={id}>
                                        {obtenerNombreEmpresa(empresa)}
                                    </option>
                                );
                            })}
                        </select>
                    </div>


                    <div className="reporte-baja-campo reporte-baja-campo--usuario">
                        <label htmlFor="baja-usuario">Usuario</label>
                        <select
                            id="baja-usuario"
                            value={filtros.id_usuario}
                            onChange={(e) =>
                                actualizarFiltro(
                                    "id_usuario",
                                    e.target.value
                                )
                            }
                        >
                            <option value="">Todos los usuarios</option>

                            {usuarios.map((usuario) => {
                                const id = obtenerIdUsuario(usuario);

                                return (
                                    <option key={id} value={id}>
                                        {obtenerNombreUsuario(usuario)}
                                    </option>
                                );
                            })}
                        </select>
                    </div>

                </div>

                {/* BOTONES */}
                <div className="reporte-baja-toolbar">
                    <div className="reporte-baja-toolbar-principal">
                        <button
                            type="button"
                            className="reporte-baja-btn primary"
                            onClick={consultar}
                            disabled={loading}
                        >
                            <FaSearch />
                            {loading ? "Consultando..." : "Consultar"}
                        </button>

                        <button
                            type="button"
                            className="reporte-baja-btn secondary"
                            onClick={limpiar}
                            disabled={loading || exportando}
                        >
                            <FaBroom />
                            Limpiar
                        </button>
                    </div>

                    <div className="reporte-baja-toolbar-exportar">
                        <button
                            type="button"
                            className="reporte-baja-btn excel"
                            onClick={() => exportar("xlsx")}
                            disabled={loading || exportando}
                        >
                            <FaFileExcel />
                            {exportando ? "Preparando..." : "Excel"}
                        </button>

                        <button
                            type="button"
                            className="reporte-baja-btn pdf"
                            onClick={() => exportar("pdf")}
                            disabled={loading || exportando}
                        >
                            <FaFilePdf />
                            {exportando ? "Preparando..." : "PDF"}
                        </button>
                    </div>
                </div>

                {error && (
                    <div className="reporte-baja-mensaje error" role="alert">
                        {error}
                    </div>
                )}

                {errorExportacion && (
                    <div className="reporte-baja-mensaje error" role="alert">
                        {errorExportacion}
                    </div>
                )}

                {exportando && (
                    <div className="reporte-baja-mensaje" role="status">
                        Preparando archivo para descargar...
                    </div>
                )}
            </div>

            {/* TABLA DENTRO DE LA TARJETA */}
            <div className="reporte-baja-tabla">
                <DataTable
                    columns={columnas}
                    data={datosPreparados}
                    loading={loading}
                    emptyMessage="No hay registros consultados. Selecciona los filtros y pulsa Consultar."
                    rowKey="id_baja_nomina"
                    pageSize={6}
                />
            </div>
        </section>
    );
}

export default ReporteBajaNomina;
