
import React, { useMemo, useState } from "react";

import DataTable from "../../common/DataTable";
import "../../../styles/padrones/padronGlobal.css";
import "../../../styles/padrones/listaPadrones.css";
function estaActivo(estado) {
    const valor = String(estado ?? "").trim().toUpperCase();

    return (
        estado === true ||
        estado === 1 ||
        estado === "1" ||
        valor === "ACTIVO" ||
        valor === "VIGENTE"
    );
}

function formatearFecha(valor) {
    if (!valor) return "—";

    const fechaTexto = String(valor).substring(0, 10);
    const partes = fechaTexto.split("-");

    if (partes.length === 3) {
        return `${partes[2]}/${partes[1]}/${partes[0]}`;
    }

    return fechaTexto;
}

function ListaPadronesTrabajadores({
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

    // =====================================================
    // FILTRAR PADRONES
    // =====================================================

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

    // =====================================================
    // COLUMNAS
    // =====================================================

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
            key: "puntos",
            title: "Puntos registrados"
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

    // =====================================================
    // PREPARAR DATOS PARA DATATABLE
    // =====================================================

    const datos = padronesFiltrados.map((padron) => {
        const puntos = Array.isArray(padron.puntos)
            ? padron.puntos
            : [];

        const totalOrigenes = puntos.filter(
            (punto) =>
                String(punto.tipo_punto || "").toUpperCase() === "ORIGEN"
        ).length;

        const totalDestinos = puntos.filter(
            (punto) =>
                String(punto.tipo_punto || "").toUpperCase() === "DESTINO"
        ).length;

        const activo = estaActivo(padron.estado);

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

            numero_autorizacion:
                padron.numero_autorizacion || "—",

            fecha_emision:
                formatearFecha(padron.fecha_emision),

            fecha_vigencia:
                formatearFecha(padron.fecha_vigencia),

            puntos: (
                <div className="lista-padrones-trabajadores__puntos">
                    <span>
                        {puntos.length} puntos
                    </span>

                    <small>
                        {totalOrigenes} origen(es) · {totalDestinos} destino(s)
                    </small>
                </div>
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
                        title="Administrar vehículos de este padrón"
                        onClick={() => onVehiculos?.(padron)}
                        disabled={!activo || !onVehiculos}
                    >
                        + Vehículos
                    </button>
                </div>
            )
        };
    });

    // =====================================================
    // RESUMEN
    // =====================================================

    const totalActivos = padrones.filter(
        (padron) => estaActivo(padron.estado)
    ).length;

    const totalInactivos = padrones.length - totalActivos;

    const totalPuntos = padrones.reduce(
        (total, padron) =>
            total +
            (Array.isArray(padron.puntos) ? padron.puntos.length : 0),
        0
    );

    const totalOrigenes = padrones.reduce(
        (total, padron) =>
            total +
            (Array.isArray(padron.puntos)
                ? padron.puntos.filter(
                    (punto) =>
                        String(punto.tipo_punto || "").toUpperCase() === "ORIGEN"
                ).length
                : 0),
        0
    );

    const totalDestinos = padrones.reduce(
        (total, padron) =>
            total +
            (Array.isArray(padron.puntos)
                ? padron.puntos.filter(
                    (punto) =>
                        String(punto.tipo_punto || "").toUpperCase() === "DESTINO"
                ).length
                : 0),
        0
    );

    // =====================================================
    // RENDER
    // =====================================================

    return (
        <section className="lista-padrones">

            {/* ENCABEZADO */}
            <div className="lista-padrones__encabezado">
                <div>
                    <span className="lista-padrones__sobretitulo">
                        ADMINISTRACIÓN
                    </span>

                    <h2>Padrones de trabajadores</h2>

                    <p>
                        Consulta y administra las autorizaciones
                        registradas para los servicios de trabajadores.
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

            {/* RESUMEN */}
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

                <div className="lista-padrones__resumen-total">
                    <span>Puntos registrados</span>
                    <strong>{totalPuntos}</strong>
                    <small>
                        {totalOrigenes} origen(es) · {totalDestinos} destino(s)
                    </small>
                </div>
            </div>

            {/* FILTROS */}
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
                    title="Actualizar listado"
                >
                    ↻
                </button>
            </div>

            {/* ERROR */}
            {error && (
                <div className="lista-padrones__error">
                    {error}
                </div>
            )}

            {/* TABLA */}
            <div className="lista-padrones__tabla-contenedor">
                <DataTable
                    columns={columnas}
                    data={datos}
                    loading={loading}
                    loadingMessage="Cargando padrones de trabajadores..."
                    emptyMessage={
                        padrones.length === 0
                            ? "Todavía no hay padrones de trabajadores registrados."
                            : "No se encontraron registros con esos filtros."
                    }
                    rowKey="id_padron"
                    pageSize={4}
                    pagination
                />
            </div>

            {/* PIE */}
            <div className="lista-padrones__pie">
                Mostrando {padronesFiltrados.length} de {padrones.length} registros
            </div>
        </section>
    );
}

export default ListaPadronesTrabajadores;
