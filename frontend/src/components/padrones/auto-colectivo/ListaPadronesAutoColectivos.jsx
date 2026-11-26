
import React, { useMemo, useState } from "react";
import DataTable from "../../common/DataTable";

import "../../../styles/padrones/padronGlobal.css";
import "../../../styles/padrones/listaPadrones.css";
function estaActivo(estado) {
    return estado === true || estado === 1 || estado === "1";
}

function formatearFecha(valor) {
    if (!valor) return "—";

    const fecha = String(valor).substring(0, 10);
    const partes = fecha.split("-");

    return partes.length === 3
        ? `${partes[2]}/${partes[1]}/${partes[0]}`
        : fecha;
}

function ListaPadronesAutoColectivos({
    padrones = [],
    loading = false,
    error,
    onCrear,
    onDetalle,
    onEditar,
    onVehiculos,
    onRecargar
}) {
    const [busqueda, setBusqueda] = useState("");
    const [filtroEstado, setFiltroEstado] = useState("todos");

    const padronesFiltrados = useMemo(() => {
        const texto = busqueda.trim().toLowerCase();

        return padrones.filter((padron) => {
            const coincideTexto =
                !texto ||
                [
                    padron.codigo_nuevo,
                    padron.codigo_anterior,
                    padron.numero_autorizacion,
                    padron.razon_social
                ].some((valor) =>
                    String(valor || "").toLowerCase().includes(texto)
                );

            const activo = estaActivo(padron.estado);

            const coincideEstado =
                filtroEstado === "todos" ||
                (filtroEstado === "activos" && activo) ||
                (filtroEstado === "inactivos" && !activo);

            return coincideTexto && coincideEstado;
        });
    }, [padrones, busqueda, filtroEstado]);

    const totalActivos = padrones.filter(
        (padron) => estaActivo(padron.estado)
    ).length;

    const totalInactivos = padrones.length - totalActivos;

    const columnas = [
        {
            key: "codigo_nuevo",
            title: "Código nuevo"
        },
        {
            key: "razon_social",
            title: "Empresa"
        },
        {
            key: "numero_autorizacion",
            title: "Autorización"
        },
        {
            key: "fecha_emision",
            title: "Fecha emisión"
        },
        {
            key: "fecha_vigencia",
            title: "Vigencia"
        },
        {
            key: "ruta",
            title: "Ruta autorizada"
        },
        {
            key: "estado",
            title: "Estado"
        },
        {
            key: "acciones",
            title: "Acciones"
        }
    ];

    const datos = padronesFiltrados.map((padron) => {
        const activo = estaActivo(padron.estado);
        const ruta = padron.ruta || {};

        return {
            ...padron,

            codigo_nuevo: (
                <div className="lista-padrones__codigo-contenedor">
                    <strong className="lista-padrones__codigo">
                        {padron.codigo_nuevo || "—"}
                    </strong>

                    {padron.codigo_anterior && (
                        <small>
                            Anterior: {padron.codigo_anterior}
                        </small>
                    )}
                </div>
            ),

            razon_social: (
                <span className="lista-padrones__empresa">
                    {padron.razon_social || "Sin empresa"}
                </span>
            ),

            fecha_emision: formatearFecha(padron.fecha_emision),
            fecha_vigencia: formatearFecha(padron.fecha_vigencia),

            ruta: (
                <span>
                    {ruta.distrito_origen || "—"}
                    {" → "}
                    {ruta.distrito_destino || "—"}
                </span>
            ),

            estado: (
                <span
                    className={[
                        "lista-padrones__estado",
                        activo
                            ? "lista-padrones__estado--activo"
                            : "lista-padrones__estado--inactivo"
                    ].join(" ")}
                >
                    {activo ? "Activo" : "Inactivo"}
                </span>
            ),

            acciones: (
                <div className="lista-padrones__acciones">
                    <button
                        type="button"
                        className="lista-padrones__accion-ver"
                        title="Ver detalle"
                        onClick={() => onDetalle?.(padron)}
                    >
                        Ver
                    </button>

                    <button
                        type="button"
                        className="lista-padrones__accion-editar"
                        title="Editar padrón"
                        onClick={() => onEditar?.(padron)}
                    >
                        Editar
                    </button>

                    <button
                        type="button"
                        className="lista-padrones__accion-vehiculos"
                        title="Gestionar vehículos"
                        onClick={() => onVehiculos?.(padron)}
                        disabled={!activo}
                    >
                        + Vehículos
                    </button>
                </div>
            )
        };
    });

    return (
        <section className="lista-padrones">
            <div className="lista-padrones__encabezado">
                <div>
                    <span className="lista-padrones__sobretitulo">
                        ADMINISTRACIÓN
                    </span>

                    <h2>Padrones de Auto Colectivo</h2>

                    <p>
                        Consulta y administra las autorizaciones
                        y rutas de las empresas.
                    </p>
                </div>

                <button
                    type="button"
                    className="lista-padrones__crear"
                    onClick={onCrear}
                >
                    <span>＋</span>
                    Nuevo padrón
                </button>
            </div>

            <div className="lista-padrones__resumen">
                <div className="lista-padrones__resumen-total">
                    <span>Total de registros</span>
                    <strong>{padrones.length}</strong>
                </div>

                <div className="lista-padrones__resumen-activos">
                    <span>Activos</span>
                    <strong>{totalActivos}</strong>
                </div>

                <div className="lista-padrones__resumen-inactivos">
                    <span>Inactivos</span>
                    <strong>{totalInactivos}</strong>
                </div>
            </div>

            <div className="lista-padrones__filtros">
                <div className="lista-padrones__busqueda">
                    <span>⌕</span>

                    <input
                        type="search"
                        value={busqueda}
                        onChange={(e) => setBusqueda(e.target.value)}
                        placeholder="Buscar por código, empresa o autorización..."
                    />
                </div>

                <select
                    value={filtroEstado}
                    onChange={(e) => setFiltroEstado(e.target.value)}
                >
                    <option value="todos">Todos los estados</option>
                    <option value="activos">Activos</option>
                    <option value="inactivos">Inactivos</option>
                </select>

                <button
                    type="button"
                    className="lista-padrones__recargar"
                    onClick={onRecargar}
                    disabled={loading}
                    title="Actualizar listado"
                >
                    ↻
                </button>
            </div>

            {error && (
                <div className="lista-padrones__error">
                    {error}
                </div>
            )}

            <div className="lista-padrones__tabla-contenedor">
                <DataTable
                    columns={columnas}
                    data={datos}
                    loading={loading}
                    loadingMessage="Cargando padrones de auto colectivo..."
                    emptyMessage={
                        padrones.length === 0
                            ? "Todavía no hay padrones registrados."
                            : "No se encontraron registros con esos filtros."
                    }
                    rowKey="id_padron"
                    pageSize={4}
                    pagination
                />
            </div>

            <div className="lista-padrones__pie">
                Mostrando {padronesFiltrados.length} de {padrones.length} registros
            </div>
        </section>
    );
}

export default ListaPadronesAutoColectivos;
