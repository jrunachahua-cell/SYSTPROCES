
import React from "react";
import "../../styles/padrones/navegacionPadron.css";

import {
    FaBus,
    FaClipboardList,
    FaCar,
    FaShuttleVan,
    FaTruck,
    FaArrowLeft
} from "react-icons/fa";

// =====================================================
// CONFIGURACIÓN DE LOS CINCO PADRONES
// =====================================================

const CONFIGURACION_PADRONES = {
    turistico: {
        Icono: FaBus,
        titulo: "Padrón de Flota Turística",
        descripcion:
            "Administración de autorizaciones, rutas y vehículos turísticos.",
        descripcionPadrones: "Registros turísticos",
        ariaLabel: "Secciones del padrón turístico"
    },

    privado: {
        Icono: FaCar,
        titulo: "Padrón de Transporte Privado",
        descripcion:
            "Administración de autorizaciones y vehículos de transporte privado.",
        descripcionPadrones: "Registros privados",
        ariaLabel: "Secciones del padrón privado"
    },

    "auto-colectivo": {
        Icono: FaShuttleVan,
        titulo: "Padrón de Autocolectivos",
        descripcion:
            "Administración de autorizaciones, rutas y vehículos de autocolectivo.",
        descripcionPadrones: "Registros de autocolectivos",
        ariaLabel: "Secciones del padrón de autocolectivos"
    },

    regular: {
        Icono: FaBus,
        titulo: "Padrón de Transporte Regular",
        descripcion:
            "Administración de autorizaciones, rutas y vehículos de transporte regular.",
        descripcionPadrones: "Registros de transporte regular",
        ariaLabel: "Secciones del padrón regular"
    },

    trabajadores: {
        Icono: FaTruck,
        titulo: "Padrón de Transporte de Trabajadores",
        descripcion:
            "Administración de autorizaciones, puntos de origen, destino y vehículos.",
        descripcionPadrones: "Registros de trabajadores",
        ariaLabel: "Secciones del padrón de trabajadores"
    }
};

// =====================================================
// SECCIONES DE NAVEGACIÓN
// =====================================================

const SECCIONES = [
    {
        id: "padrones",
        numero: "01",
        Icono: FaClipboardList,
        titulo: "Padrones"
    },
    {
        id: "vehiculos",
        numero: "02",
        Icono: FaCar,
        titulo: "Vehículos",
        descripcion: "Gestión vehicular"
    }
];

// =====================================================
// COMPONENTE
// =====================================================

function NavegacionPadron({
    tipoPadron = "turistico",
    seccionActiva,
    onCambiarSeccion,
    onVolver
}) {
    const tipoNormalizado = String(tipoPadron)
        .trim()
        .toLowerCase()
        .replaceAll("_", "-")
        .replaceAll(" ", "-");

    const configuracion =
        CONFIGURACION_PADRONES[tipoNormalizado] ||
        CONFIGURACION_PADRONES.turistico;

    const IconoPadron = configuracion.Icono;

    return (
        <div className="navegacion-padron">

            <div className="navegacion-padron__encabezado">

                <div className="navegacion-padron__encabezado-superior">

                    <button
                        type="button"
                        className="navegacion-padron__volver"
                        onClick={onVolver}
                    >
                        <FaArrowLeft />
                        <span>Volver a padrones</span>
                    </button>

                </div>

                <div className="navegacion-padron__identidad">

                    <div className="navegacion-padron__icono">
                        <IconoPadron />
                    </div>

                    <div className="navegacion-padron__identidad-texto">

                        <span>
                            PADRÓN SELECCIONADO
                        </span>

                        <h2>
                            {configuracion.titulo}
                        </h2>

                        <p>
                            {configuracion.descripcion}
                        </p>

                    </div>

                </div>

            </div>

            <nav
                className="navegacion-padron__pestanas"
                aria-label={configuracion.ariaLabel}
            >

                {SECCIONES.map((seccion) => {

                    const activa =
                        seccionActiva === seccion.id;

                    const Icono = seccion.Icono;

                    const descripcion =
                        seccion.id === "padrones"
                            ? configuracion.descripcionPadrones
                            : seccion.descripcion;

                    return (
                        <button
                            key={seccion.id}
                            type="button"
                            className={[
                                "navegacion-padron__pestana",
                                activa
                                    ? "navegacion-padron__pestana--activa"
                                    : ""
                            ].join(" ")}
                            aria-current={
                                activa ? "page" : undefined
                            }
                            onClick={() =>
                                onCambiarSeccion(seccion.id)
                            }
                        >

                            <span className="navegacion-padron__pestana-icono">
                                <Icono />
                            </span>

                            <span className="navegacion-padron__pestana-texto">

                                <strong>
                                    {seccion.titulo}
                                </strong>

                                <small>
                                    {descripcion}
                                </small>

                            </span>

                            <span className="navegacion-padron__pestana-numero">
                                {seccion.numero}
                            </span>

                        </button>
                    );

                })}

            </nav>

        </div>
    );
}

export default NavegacionPadron;
