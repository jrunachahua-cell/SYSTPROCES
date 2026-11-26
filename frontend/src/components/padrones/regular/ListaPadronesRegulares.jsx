
import React, { useMemo, useState } from "react";
import DataTable from "../../common/DataTable";

import {
    FaPlus,
    FaRoute,
    FaBus,
} from "react-icons/fa";

import "../../../styles/padrones/padronGlobal.css";
import "../../../styles/padrones/listaPadrones.css";

const estaActivo = (estado) =>
    estado === true ||
    estado === 1 ||
    estado === "1" ||
    String(estado).toUpperCase() === "ACTIVO" ||
    String(estado).toUpperCase() === "VIGENTE";

const formatearFecha = (fecha) => {
    if (!fecha) return "—";

    const valor = String(fecha).substring(0, 10);
    const partes = valor.split("-");

    return partes.length === 3
        ? `${partes[2]}/${partes[1]}/${partes[0]}`
        : valor;
};

const mostrar = (valor) =>
    valor !== null &&
        valor !== undefined &&
        String(valor).trim() !== ""
        ? valor
        : "—";

const ListaPadronesRegulares = ({
    padrones = [],
    cargando = false,
    error = "",
    onCrear,
    onRecargar,
    onDetalle,
    onSeleccionar,
    onEditar,
    onVehiculos,
    onVerVehiculos,
}) => {
    const [busqueda, setBusqueda] = useState("");
    const [filtroEstado, setFiltroEstado] = useState("todos");

    const listaPadrones = Array.isArray(padrones) ? padrones : [];

    // FILTRAR PADRONES

    const padronesFiltrados = useMemo(() => {
        const termino = busqueda.trim().toLowerCase();

        return listaPadrones.filter((padron) => {
            const ruta = padron.ruta || padron;

            const coincideBusqueda =
                !termino ||
                [
                    padron.codigo_nuevo,
                    padron.codigo_anterior,
                    padron.razon_social,
                    padron.numero_autorizacion,
                    ruta.distrito_origen,
                    ruta.distrito_destino,
                    ruta.localidad_origen,
                    ruta.localidad_destino,
                ].some((valor) =>
                    String(valor || "")
                        .toLowerCase()
                        .includes(termino)
                );

            const activo = estaActivo(padron.estado);

            const coincideEstado =
                filtroEstado === "todos" ||
                (filtroEstado === "activos" && activo) ||
                (filtroEstado === "inactivos" && !activo);

            return coincideBusqueda && coincideEstado;
        });
    }, [listaPadrones, busqueda, filtroEstado]);

    // INDICADORES

    const totalActivos = listaPadrones.filter(
        (padron) => estaActivo(padron.estado)
    ).length;

    const totalInactivos = listaPadrones.length - totalActivos;

    // ACCIONES

    const seleccionarDetalle = (padron) => {
        if (onDetalle) {
            onDetalle(padron);
        } else {
            onSeleccionar?.(padron);
        }
    };

    const gestionarVehiculos = (padron) => {
        if (onVerVehiculos) {
            onVerVehiculos(padron);
        } else {
            onVehiculos?.(padron);
        }
    };

    // COLUMNAS

    const columnas = [
        { key: "codigo_nuevo", title: "Código nuevo" },
        { key: "razon_social", title: "Empresa" },
        { key: "numero_autorizacion", title: "Autorización" },
        { key: "fecha_emision", title: "Fecha emisión" },
        { key: "fecha_vigencia", title: "Vigencia" },
        { key: "ruta", title: "Ruta autorizada" },
        { key: "estado", title: "Estado" },
        { key: "acciones", title: "Acciones" },
    ];

    // DATOS

    const datos = padronesFiltrados.map((padron) => {
        const activo = estaActivo(padron.estado);
        const ruta = padron.ruta || padron;

        return {
            ...padron,

            codigo_nuevo: (
                <div className="lista-padrones__codigo-contenedor">
                    <strong className="lista-padrones__codigo">
                        {mostrar(padron.codigo_nuevo)}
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
                    {mostrar(padron.razon_social)}
                </span>
            ),

            numero_autorizacion: mostrar(
                padron.numero_autorizacion
            ),

            fecha_emision: formatearFecha(
                padron.fecha_emision
            ),

            fecha_vigencia: formatearFecha(
                padron.fecha_vigencia
            ),

            ruta: (
                <div className="lista-padrones__ruta">
                    <span>
                        <FaRoute />
                        {mostrar(ruta.distrito_origen)}
                    </span>

                    <span className="lista-padrones__ruta-destino">
                        → {mostrar(ruta.distrito_destino)}
                    </span>

                    {(ruta.localidad_origen ||
                        ruta.localidad_destino) && (
                            <small>
                                {ruta.localidad_origen || "—"}
                                {" → "}
                                {ruta.localidad_destino || "—"}
                            </small>
                        )}
                </div>
            ),

            estado: (
                <span
                    className={[
                        "lista-padrones__estado",
                        activo
                            ? "lista-padrones__estado--activo"
                            : "lista-padrones__estado--inactivo",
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
                        onClick={() => seleccionarDetalle(padron)}
                        title="Ver detalle"
                    >
                        Ver
                    </button>

                    <button
                        type="button"
                        className="lista-padrones__accion-editar"
                        onClick={() => onEditar?.(padron)}
                        title="Editar padrón"
                    >
                        Editar
                    </button>

                    <button
                        type="button"
                        className="lista-padrones__accion-vehiculos"
                        onClick={() => gestionarVehiculos(padron)}
                        title={
                            activo
                                ? "Gestionar vehículos"
                                : "El padrón está inactivo"
                        }
                        disabled={!activo}
                    >
                        <FaBus /> + Vehículos
                    </button>
                </div>
            ),
        };
    });

    return (
        <section className="lista-padrones">

            {/* ENCABEZADO */}

            <header className="lista-padrones__encabezado">
                <div>
                    <span className="lista-padrones__sobretitulo">
                        ADMINISTRACIÓN
                    </span>

                    <h2>Padrones de transporte regular</h2>

                    <p>
                        Administra las autorizaciones, rutas y vehículos
                        asociados al servicio regular.
                    </p>
                </div>

                <button
                    type="button"
                    className="lista-padrones__crear"
                    onClick={onCrear}
                >
                    <FaPlus />
                    Nuevo padrón
                </button>
            </header>

            {/* RESUMEN */}

            <div className="lista-padrones__resumen">
                <div className="lista-padrones__resumen-total">
                    <span>Total de registros</span>
                    <strong>{listaPadrones.length}</strong>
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

            {/* FILTROS */}

            <div className="lista-padrones__filtros">
                <div className="lista-padrones__busqueda">
                    <span>⌕</span>

                    <input
                        type="search"
                        value={busqueda}
                        onChange={(e) => setBusqueda(e.target.value)}
                        placeholder="Buscar por código, empresa, autorización o ruta..."
                    />
                </div>

                <select
                    value={filtroEstado}
                    onChange={(e) => setFiltroEstado(e.target.value)}
                    aria-label="Filtrar por estado"
                >
                    <option value="todos">Todos los estados</option>
                    <option value="activos">Activos</option>
                    <option value="inactivos">Inactivos</option>
                </select>

                <button
                    type="button"
                    className="lista-padrones__recargar"
                    onClick={onRecargar}
                    disabled={cargando}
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
                    loading={cargando}
                    loadingMessage="Cargando padrones regulares..."
                    emptyMessage={
                        listaPadrones.length === 0
                            ? "Todavía no hay padrones registrados."
                            : "No se encontraron registros con esos filtros."
                    }
                    rowKey="id_padron"
                    pageSize={4}
                    pagination
                />
            </div>

            {/* PIE */}

            <div className="lista-padrones__pie">
                Mostrando {padronesFiltrados.length} de{" "}
                {listaPadrones.length} registros
            </div>
        </section>
    );
};

export default ListaPadronesRegulares;
