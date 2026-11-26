
import React, { useState } from "react";

import "../../../styles/padrones/vehiculos/formularioVehiculo.css";

function FormularioAsignacion({
    vehiculo,
    tiposPropiedad,
    tiposDocumento,
    cargandoCatalogos,
    procesando,
    onGuardar,
    onCancelar
}) {
    const [actualizarDatos, setActualizarDatos] = useState(false);

    const [datosVehiculo, setDatosVehiculo] = useState({
        anio_fabricacion: vehiculo?.anio_fabricacion ?? "",
        anio_modificacion: vehiculo?.anio_modificacion ?? "",
        numero_asientos: vehiculo?.numero_asientos ?? "",
        numero_pasajeros: vehiculo?.numero_pasajeros ?? "",
        observaciones: vehiculo?.observaciones ?? ""
    });

    const [asignacion, setAsignacion] = useState({
        id_tipo_propiedad: "",
        titulo_habilitante: "",
        fecha_expedicion: "",
        fecha_vencimiento: "",
        id_tipo_documento_autorizacion: "",
        numero_autorizacion: "",
        observacion_asignacion: ""
    });

    const [errorLocal, setErrorLocal] = useState("");

    const cambiarAsignacion = (campo, valor) => {
        setAsignacion(actual => ({
            ...actual,
            [campo]: valor
        }));
    };

    const cambiarVehiculo = (campo, valor) => {
        setDatosVehiculo(actual => ({
            ...actual,
            [campo]: valor
        }));
    };

    const enviar = async (e) => {
        e.preventDefault();
        setErrorLocal("");

        const obligatorios = [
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

        const faltante = obligatorios.find(
            ([campo]) =>
                !String(asignacion[campo] ?? "").trim()
        );

        if (faltante) {
            setErrorLocal(faltante[1]);
            return;
        }

        if (asignacion.fecha_vencimiento < asignacion.fecha_expedicion) {
            setErrorLocal(
                "La fecha de vencimiento no puede ser anterior a la expedición."
            );
            return;
        }

        const datos = {
            asignacion: {
                id_tipo_propiedad: Number(asignacion.id_tipo_propiedad),
                titulo_habilitante: asignacion.titulo_habilitante.trim(),
                fecha_expedicion: asignacion.fecha_expedicion,
                fecha_vencimiento: asignacion.fecha_vencimiento,
                id_tipo_documento_autorizacion: Number(
                    asignacion.id_tipo_documento_autorizacion
                ),
                numero_autorizacion: asignacion.numero_autorizacion.trim(),
                observacion_asignacion:
                    asignacion.observacion_asignacion.trim() || null
            }
        };

        if (actualizarDatos) {
            const camposVehiculo = [
                "anio_fabricacion",
                "numero_asientos",
                "numero_pasajeros"
            ];

            const datoFaltante = camposVehiculo.find(
                campo =>
                    !String(datosVehiculo[campo] ?? "").trim()
            );

            if (datoFaltante) {
                setErrorLocal(
                    "Complete los datos generales del vehículo."
                );
                return;
            }

            if (
                Number(datosVehiculo.numero_pasajeros) >=
                Number(datosVehiculo.numero_asientos)
            ) {
                setErrorLocal(
                    "El número de pasajeros debe ser menor que el número de asientos."
                );
                return;
            }

            datos.vehiculo = {
                placa: vehiculo.placa,

                anio_fabricacion: Number(datosVehiculo.anio_fabricacion),

                anio_modificacion: datosVehiculo.anio_modificacion
                    ? Number(datosVehiculo.anio_modificacion)
                    : null,

                numero_asientos: Number(datosVehiculo.numero_asientos),

                numero_pasajeros: Number(datosVehiculo.numero_pasajeros),

                observaciones: datosVehiculo.observaciones.trim() || null
            };
        }

        try {
            await onGuardar(datos);
        } catch {
            // El hook administra el error.
        }
    };

    return (
        <section className="formulario-vehiculo">

            <header className="formulario-vehiculo__header">
                <div>
                    <span className="formulario-vehiculo__eyebrow">
                        NUEVA ASIGNACIÓN
                    </span>

                    <h3>Asignar vehículo existente</h3>

                    <p>
                        Se conservará el historial de la asignación anterior.
                    </p>
                </div>

                <strong className="formulario-vehiculo__placa">
                    {vehiculo?.placa || "Vehículo"}
                </strong>
            </header>

            {errorLocal && (
                <div className="formulario-vehiculo__error">
                    {errorLocal}
                </div>
            )}

            <form onSubmit={enviar}>

                {/* DATOS GENERALES */}

                <div className="formulario-vehiculo__seccion">
                    <h4>Datos generales del vehículo</h4>

                    <label className="formulario-vehiculo__check-edicion">
                        <input
                            type="checkbox"
                            checked={actualizarDatos}
                            onChange={e =>
                                setActualizarDatos(e.target.checked)
                            }
                        />

                        Actualizar los datos generales del vehículo
                    </label>

                    {actualizarDatos && (
                        <div className="formulario-vehiculo__grid">

                            <label>
                                Año de fabricación
                                <input
                                    type="number"
                                    min="1900"
                                    max="2100"
                                    value={datosVehiculo.anio_fabricacion}
                                    onChange={e =>
                                        cambiarVehiculo(
                                            "anio_fabricacion",
                                            e.target.value
                                        )
                                    }
                                    required
                                />
                            </label>

                            <label>
                                Año de modificación
                                <input
                                    type="number"
                                    min="1900"
                                    max="2100"
                                    value={datosVehiculo.anio_modificacion}
                                    onChange={e =>
                                        cambiarVehiculo(
                                            "anio_modificacion",
                                            e.target.value
                                        )
                                    }
                                />
                            </label>

                            <label>
                                Número de asientos
                                <input
                                    type="number"
                                    min="1"
                                    value={datosVehiculo.numero_asientos}
                                    onChange={e =>
                                        cambiarVehiculo(
                                            "numero_asientos",
                                            e.target.value
                                        )
                                    }
                                    required
                                />
                            </label>

                            <label>
                                Número de pasajeros
                                <input
                                    type="number"
                                    min="1"
                                    value={datosVehiculo.numero_pasajeros}
                                    onChange={e =>
                                        cambiarVehiculo(
                                            "numero_pasajeros",
                                            e.target.value
                                        )
                                    }
                                    required
                                />
                            </label>

                            <label className="formulario-vehiculo__completo">
                                Observaciones
                                <textarea
                                    rows="3"
                                    value={datosVehiculo.observaciones}
                                    onChange={e =>
                                        cambiarVehiculo(
                                            "observaciones",
                                            e.target.value
                                        )
                                    }
                                />
                            </label>

                        </div>
                    )}
                </div>

                {/* NUEVA ASIGNACIÓN */}

                <div className="formulario-vehiculo__seccion">
                    <h4>Datos de la nueva asignación</h4>

                    <div className="formulario-vehiculo__grid">

                        <label>
                            Tipo de propiedad *
                            <select
                                value={asignacion.id_tipo_propiedad}
                                onChange={e =>
                                    cambiarAsignacion(
                                        "id_tipo_propiedad",
                                        e.target.value
                                    )
                                }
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
                                value={asignacion.id_tipo_documento_autorizacion}
                                onChange={e =>
                                    cambiarAsignacion(
                                        "id_tipo_documento_autorizacion",
                                        e.target.value
                                    )
                                }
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
                                value={asignacion.titulo_habilitante}
                                onChange={e =>
                                    cambiarAsignacion(
                                        "titulo_habilitante",
                                        e.target.value
                                    )
                                }
                                maxLength="100"
                                required
                            />
                        </label>

                        <label>
                            Número de autorización *
                            <input
                                value={asignacion.numero_autorizacion}
                                onChange={e =>
                                    cambiarAsignacion(
                                        "numero_autorizacion",
                                        e.target.value
                                    )
                                }
                                maxLength="100"
                                required
                            />
                        </label>

                        <label>
                            Fecha de expedición *
                            <input
                                type="date"
                                value={asignacion.fecha_expedicion}
                                onChange={e =>
                                    cambiarAsignacion(
                                        "fecha_expedicion",
                                        e.target.value
                                    )
                                }
                                required
                            />
                        </label>

                        <label>
                            Fecha de vencimiento *
                            <input
                                type="date"
                                value={asignacion.fecha_vencimiento}
                                onChange={e =>
                                    cambiarAsignacion(
                                        "fecha_vencimiento",
                                        e.target.value
                                    )
                                }
                                required
                            />
                        </label>

                        <label className="formulario-vehiculo__completo">
                            Observación de la asignación
                            <textarea
                                rows="3"
                                value={asignacion.observacion_asignacion}
                                onChange={e =>
                                    cambiarAsignacion(
                                        "observacion_asignacion",
                                        e.target.value
                                    )
                                }
                            />
                        </label>

                    </div>
                </div>

                {/* ACCIONES */}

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
                        {procesando
                            ? "Asignando..."
                            : "Confirmar asignación"}
                    </button>

                </div>

            </form>
        </section>
    );
}

export default FormularioAsignacion;

