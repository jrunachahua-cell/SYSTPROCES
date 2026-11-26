
import React from "react";
import "../../styles/padrones/selectorPadrones.css";

import {
    FaBus,
    FaCar,
    FaShuttleVan,
    FaTruck,
    FaArrowRight
} from "react-icons/fa";

const PADRONES = [
    {
        id: "turistico",
        numero: "01",
        titulo: "Padrón de Flota Turística",
        descripcion:
            "Administra los padrones turísticos y los vehículos vinculados a cada autorización.",
        Icono: FaBus,
        disponible: true,
        etiqueta: "Disponible"
    },
    {
        id: "auto-colectivo",
        numero: "02",
        titulo: "Padrón de Autocolectivos",
        descripcion:
            "Administra las autorizaciones, rutas y vehículos del servicio de autocolectivo.",
        Icono: FaShuttleVan,
        disponible: true,
        etiqueta: "Disponible"
    },
    {
        id: "privado",
        numero: "03",
        titulo: "Padrón de Transporte Privado",
        descripcion:
            "Administra los padrones privados y los vehículos vinculados a cada autorización.",
        Icono: FaCar,
        disponible: true,
        etiqueta: "Disponible"
    },
    {
        id: "regular",
        numero: "04",
        titulo: "Padrón de Transporte Regular",
        descripcion:
            "Administra las autorizaciones, rutas y vehículos del servicio de transporte regular.",
        Icono: FaBus,
        disponible: true,
        etiqueta: "Disponible"
    },
    {
        id: "trabajadores",
        numero: "05",
        titulo: "Padrón de Transporte de Trabajadores",
        descripcion:
            "Administra las autorizaciones, puntos de origen, destino y vehículos para el transporte de trabajadores.",
        Icono: FaTruck,
        disponible: true,
        etiqueta: "Disponible"
    }
];

function SelectorPadrones({ onSeleccionar }) {
    const disponibles = PADRONES.filter(
        (padron) => padron.disponible
    ).length;

    return (
        <section className="selector-padrones">

            <div className="selector-padrones__encabezado">

                <div className="selector-padrones__titulo">

                    <span className="selector-padrones__sobretitulo">
                        GESTIÓN OPERATIVA
                    </span>

                    <h2>Selecciona un padrón</h2>

                    <p>
                        Elige el módulo que deseas administrar.
                        Cada padrón cuenta con sus propios registros
                        y comparte las operaciones de vehículos.
                    </p>

                </div>

                <div className="selector-padrones__contador">

                    <strong>
                        {String(disponibles).padStart(2, "0")}
                    </strong>

                    <span>
                        de {String(PADRONES.length).padStart(2, "0")} módulos disponibles
                    </span>

                </div>

            </div>

            <div className="selector-padrones__grid">

                {PADRONES.map((padron) => {

                    const Icono = padron.Icono;

                    return (
                        <button
                            key={padron.id}
                            type="button"
                            className={[
                                "padron-card",
                                padron.disponible
                                    ? "padron-card--activo"
                                    : "padron-card--bloqueado"
                            ].join(" ")}
                            disabled={!padron.disponible}
                            onClick={() => onSeleccionar(padron.id)}
                        >

                            <div className="padron-card__superior">

                                <span className="padron-card__numero">
                                    {padron.numero}
                                </span>

                                <span
                                    className={[
                                        "padron-card__estado",
                                        padron.disponible
                                            ? "padron-card__estado--disponible"
                                            : "padron-card__estado--proximamente"
                                    ].join(" ")}
                                >
                                    <span className="padron-card__estado-punto" />
                                    {padron.etiqueta}
                                </span>

                            </div>

                            <div className="padron-card__icono">
                                <Icono />
                            </div>

                            <div className="padron-card__contenido">

                                <h3>{padron.titulo}</h3>

                                <p>{padron.descripcion}</p>

                            </div>

                            <div className="padron-card__pie">

                                <span>
                                    {padron.disponible
                                        ? "Ingresar al módulo"
                                        : "Módulo no habilitado"}
                                </span>

                                <span className="padron-card__flecha">
                                    {padron.disponible
                                        ? <FaArrowRight />
                                        : "—"}
                                </span>

                            </div>

                        </button>
                    );

                })}

            </div>

        </section>
    );
}

export default SelectorPadrones;
