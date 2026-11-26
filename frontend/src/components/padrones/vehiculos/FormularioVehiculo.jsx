
import React, { useState } from "react";

import "../../../styles/padrones/vehiculos/formularioVehiculo.css";

const FORMULARIO_INICIAL = {
    placa: "",
    anio_fabricacion: "",
    anio_modificacion: "",
    numero_asientos: "",
    numero_pasajeros: "",
    observaciones: "",

    id_tipo_propiedad: "",
    titulo_habilitante: "",
    fecha_expedicion: "",
    fecha_vencimiento: "",
    id_tipo_documento_autorizacion: "",
    numero_autorizacion: "",
    observacion_asignacion: ""
};

function FormularioVehiculo({
    placa,
    tiposPropiedad,
    tiposDocumento,
    cargandoCatalogos,
    procesando,
    onGuardar,
    onCancelar
}) {
    const [formulario, setFormulario] = useState({
        ...FORMULARIO_INICIAL,
        placa: placa || ""
    });

    const [errorLocal, setErrorLocal] = useState("");

    const cambiar = (campo, valor) => {
        setFormulario(actual => ({
            ...actual,
            [campo]: valor
        }));
    };

    const enviar = async (e) => {
        e.preventDefault();
        setErrorLocal("");

        const camposObligatorios = [
            ["numero_asientos", "Ingrese el número de asientos."],
            ["numero_pasajeros", "Ingrese el número de pasajeros."],
            ["id_tipo_propiedad", "Seleccione el tipo de propiedad."],
            ["titulo_habilitante", "Ingrese el título habilitante."],
            ["fecha_expedicion", "Ingrese la fecha de expedición."],
            ["fecha_vencimiento", "Ingrese la fecha de vencimiento."],
            [
                "id_tipo_documento_autorizacion",
                "Seleccione el tipo de documento."
            ],
            ["numero_autorizacion", "Ingrese el número de autorización."]
        ];

        const faltante = camposObligatorios.find(
            ([campo]) => !String(formulario[campo] ?? "").trim()
        );

        if (faltante) {
            setErrorLocal(faltante[1]);
            return;
        }
        if (
            Number(formulario.numero_pasajeros) >=
            Number(formulario.numero_asientos)
        ) {
            setErrorLocal(
                "El número de pasajeros no puede superar los asientos."
            );
            return;
        }

        if (
            formulario.fecha_vencimiento <
            formulario.fecha_expedicion
        ) {
            setErrorLocal(
                "La fecha de vencimiento no puede ser anterior a la expedición."
            );
            return;
        }
        const tieneAnioFabricacion = String(
            formulario.anio_fabricacion ?? ""
        ).trim() !== "";

        const tieneAnioModificacion = String(
            formulario.anio_modificacion ?? ""
        ).trim() !== "";

        if (!tieneAnioFabricacion && !tieneAnioModificacion) {
            setErrorLocal(
                "Debe ingresar el año de fabricación o el año de modificación."
            );
            return;
        }

        const anioFabricacion = tieneAnioFabricacion
            ? Number(formulario.anio_fabricacion)
            : null;

        const anioModificacion = tieneAnioModificacion
            ? Number(formulario.anio_modificacion)
            : null;

        if (
            anioFabricacion !== null &&
            anioModificacion !== null &&
            anioModificacion !== anioFabricacion &&
            anioModificacion !== anioFabricacion + 1
        ) {
            setErrorLocal(
                "El año de modificación debe ser igual al año de fabricación o como máximo un año posterior."
            );
            return;
        }
        const datos = {
            placa: formulario.placa.trim().toUpperCase(),

            anio_fabricacion: anioFabricacion,
            anio_modificacion: anioModificacion,

            numero_asientos: Number(formulario.numero_asientos),
            numero_pasajeros: Number(formulario.numero_pasajeros),
            observaciones: formulario.observaciones.trim() || null,

            asignacion: {
                id_tipo_propiedad: Number(formulario.id_tipo_propiedad),
                titulo_habilitante: formulario.titulo_habilitante.trim(),
                fecha_expedicion: formulario.fecha_expedicion,
                fecha_vencimiento: formulario.fecha_vencimiento,

                id_tipo_documento_autorizacion: Number(
                    formulario.id_tipo_documento_autorizacion
                ),

                numero_autorizacion: formulario.numero_autorizacion.trim(),

                observacion_asignacion:
                    formulario.observacion_asignacion.trim() || null
            }
        };

        try {
            await onGuardar(datos);
        } catch {
            // El error se presenta desde el hook principal.
        }
    };

    return (
        <section className="formulario-vehiculo">
            <header className="formulario-vehiculo__header">
                <div>
                    <span className="formulario-vehiculo__eyebrow">
                        NUEVO REGISTRO
                    </span>
                    <h3>Registrar vehículo</h3>
                    <p>
                        Complete los datos del vehículo y de su autorización.
                    </p>
                </div>
                <span className="formulario-vehiculo__placa">
                    {placa}
                </span>
            </header>

            {errorLocal && (
                <div className="formulario-vehiculo__error">
                    {errorLocal}
                </div>
            )}

            <form onSubmit={enviar}>
                <div className="formulario-vehiculo__seccion">
                    <h4>Datos del vehículo</h4>

                    <div className="formulario-vehiculo__grid">
                        <label>
                            Placa
                            <input value={formulario.placa} disabled />
                        </label>

                        <label>
                            Año de fabricación
                            <input
                                type="number"
                                min="1950"
                                max="2100"
                                value={formulario.anio_fabricacion}
                                onChange={e => cambiar(
                                    "anio_fabricacion",
                                    e.target.value
                                )}
                            />
                        </label>
                        <label>
                            Año de modificación
                            <input
                                type="number"
                                min="1950"
                                max="2100"
                                value={formulario.anio_modificacion}
                                onChange={e => cambiar(
                                    "anio_modificacion",
                                    e.target.value
                                )}
                            />
                        </label>

                        <label>
                            Número de asientos *
                            <input
                                type="number"
                                min="1"
                                value={formulario.numero_asientos}
                                onChange={e => cambiar(
                                    "numero_asientos", e.target.value
                                )}
                                required
                            />
                        </label>

                        <label>
                            Número de pasajeros *
                            <input
                                type="number"
                                min="1"
                                value={formulario.numero_pasajeros}
                                onChange={e => cambiar(
                                    "numero_pasajeros", e.target.value
                                )}
                                required
                            />
                        </label>

                        <label className="formulario-vehiculo__completo">
                            Observaciones del vehículo
                            <textarea
                                rows="3"
                                value={formulario.observaciones}
                                onChange={e => cambiar(
                                    "observaciones", e.target.value
                                )}
                            />
                        </label>
                    </div>
                </div>

                <div className="formulario-vehiculo__seccion">
                    <h4>Datos de asignación y autorización</h4>

                    <div className="formulario-vehiculo__grid">
                        <label>
                            Tipo de propiedad *
                            <select
                                value={formulario.id_tipo_propiedad}
                                onChange={e => cambiar(
                                    "id_tipo_propiedad", e.target.value
                                )}
                                disabled={cargandoCatalogos}
                                required
                            >
                                <option value="">Seleccione</option>
                                {tiposPropiedad.map(tipo => (
                                    <option
                                        key={tipo.IdTipoPropiedad}
                                        value={tipo.IdTipoPropiedad}
                                    >
                                        {tipo.NombreTipoPropiedad}
                                    </option>
                                ))}
                            </select>
                        </label>

                        <label>
                            Tipo de documento *
                            <select
                                value={formulario.id_tipo_documento_autorizacion}
                                onChange={e => cambiar(
                                    "id_tipo_documento_autorizacion",
                                    e.target.value
                                )}
                                disabled={cargandoCatalogos}
                                required
                            >
                                <option value="">Seleccione</option>
                                {tiposDocumento.map(documento => (
                                    <option
                                        key={documento.IdTipoDocumentoAutorizacion}
                                        value={documento.IdTipoDocumentoAutorizacion}
                                    >
                                        {documento.NombreTipoDocumento}
                                    </option>
                                ))}
                            </select>
                        </label>

                        <label className="formulario-vehiculo__completo">
                            Título habilitante *
                            <input
                                value={formulario.titulo_habilitante}
                                onChange={e => cambiar(
                                    "titulo_habilitante", e.target.value
                                )}
                                maxLength="150"
                                required
                            />
                        </label>

                        <label>
                            Número de autorización *
                            <input
                                value={formulario.numero_autorizacion}
                                onChange={e => cambiar(
                                    "numero_autorizacion", e.target.value
                                )}
                                maxLength="100"
                                required
                            />
                        </label>

                        <label>
                            Fecha de expedición *
                            <input
                                type="date"
                                value={formulario.fecha_expedicion}
                                onChange={e => cambiar(
                                    "fecha_expedicion", e.target.value
                                )}
                                required
                            />
                        </label>

                        <label>
                            Fecha de vencimiento *
                            <input
                                type="date"
                                value={formulario.fecha_vencimiento}
                                onChange={e => cambiar(
                                    "fecha_vencimiento", e.target.value
                                )}
                                required
                            />
                        </label>

                        <label className="formulario-vehiculo__completo">
                            Observación de la asignación
                            <textarea
                                rows="3"
                                value={formulario.observacion_asignacion}
                                onChange={e => cambiar(
                                    "observacion_asignacion", e.target.value
                                )}
                            />
                        </label>
                    </div>
                </div>

                <div className="formulario-vehiculo__acciones">
                    <button
                        type="button"
                        onClick={onCancelar}
                        disabled={procesando}
                        className="formulario-vehiculo__cancelar"
                    >
                        Cancelar
                    </button>

                    <button
                        type="submit"
                        disabled={procesando || cargandoCatalogos}
                        className="formulario-vehiculo__guardar"
                    >
                        {procesando ? "Registrando..." : "Registrar y asignar"}
                    </button>
                </div>
            </form>
        </section>
    );
}

export default FormularioVehiculo;
