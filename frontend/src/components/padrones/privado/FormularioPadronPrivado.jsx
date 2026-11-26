
import React, { useEffect, useState } from "react";

import "../../../styles/padrones/turistico/formularioPadronTuristico.css";

const FORMULARIO_INICIAL = {
    codigo_nuevo: "",
    codigo_anterior: "",
    id_empresa: "",
    numero_autorizacion: "",
    fecha_emision: "",
    observacion: "",
    estado: true
};

function FormularioPadronPrivado({
    modo,
    padron,
    empresas = [],
    loadingDatos = false,
    procesando = false,
    error,
    onGuardar,
    onCancelar
}) {
    const [formulario, setFormulario] = useState(FORMULARIO_INICIAL);
    const [errorLocal, setErrorLocal] = useState("");

    const esEdicion = modo === "editar";

    useEffect(() => {
        if (esEdicion && padron) {
            setFormulario({
                codigo_nuevo: padron.codigo_nuevo || "",
                codigo_anterior: padron.codigo_anterior || "",
                id_empresa: String(padron.id_empresa || ""),
                numero_autorizacion: padron.numero_autorizacion || "",
                fecha_emision: padron.fecha_emision
                    ? String(padron.fecha_emision).slice(0, 10)
                    : "",
                observacion: padron.observacion || "",
                estado: padron.estado ?? true
            });
        } else {
            setFormulario(FORMULARIO_INICIAL);
        }

        setErrorLocal("");
    }, [modo, padron]);

    const cambiarCampo = (campo, valor) => {
        setFormulario((actual) => ({
            ...actual,
            [campo]: valor
        }));
    };

    const enviarFormulario = async (e) => {
        e.preventDefault();
        setErrorLocal("");

        if (!formulario.codigo_nuevo.trim()) {
            setErrorLocal("Debe ingresar el código nuevo.");
            return;
        }

        if (!formulario.id_empresa) {
            setErrorLocal("Debe seleccionar una empresa.");
            return;
        }

        if (!formulario.numero_autorizacion.trim()) {
            setErrorLocal("Debe ingresar el número de autorización.");
            return;
        }

        if (!formulario.fecha_emision) {
            setErrorLocal("Debe ingresar la fecha de emisión.");
            return;
        }

        const datos = {
            codigo_nuevo: formulario.codigo_nuevo.trim(),
            codigo_anterior: formulario.codigo_anterior.trim() || null,
            id_empresa: Number(formulario.id_empresa),
            numero_autorizacion: formulario.numero_autorizacion.trim(),
            fecha_emision: formulario.fecha_emision,
            observacion: formulario.observacion.trim() || null
        };

        if (esEdicion) {
            datos.estado = formulario.estado;
        }

        try {
            await onGuardar(datos);
        } catch {
            // El hook y la página muestran el error.
        }
    };

    return (
        <section className="formulario-padron">
            <div className="formulario-padron__encabezado">
                <div>
                    <span className="formulario-padron__sobretitulo">
                        {esEdicion ? "ACTUALIZACIÓN" : "NUEVO REGISTRO"}
                    </span>

                    <h2>
                        {esEdicion
                            ? "Actualizar padrón privado"
                            : "Registrar padrón privado"}
                    </h2>

                    <p>
                        {esEdicion
                            ? "Modifica los datos del padrón seleccionado."
                            : "Completa la información de la empresa y su autorización."}
                    </p>
                </div>

                <button
                    type="button"
                    className="formulario-padron__cerrar"
                    onClick={onCancelar}
                    disabled={procesando}
                >
                    ×
                </button>
            </div>

            {error && (
                <div className="formulario-padron__error">{error}</div>
            )}

            {errorLocal && (
                <div className="formulario-padron__error">{errorLocal}</div>
            )}

            <form onSubmit={enviarFormulario}>
                <div className="formulario-padron__seccion">
                    <h3>Información del padrón</h3>

                    <div className="formulario-padron__grid">
                        <label>
                            <span className="formulario-padron__label-text">
                                Código nuevo
                            </span>
                            <input
                                type="text"
                                maxLength={20}
                                value={formulario.codigo_nuevo}
                                onChange={(e) =>
                                    cambiarCampo("codigo_nuevo", e.target.value)
                                }
                                placeholder="Ej. PRI-001"
                                required
                            />
                        </label>

                        <label>
                            Código anterior
                            <input
                                type="text"
                                maxLength={20}
                                value={formulario.codigo_anterior}
                                onChange={(e) =>
                                    cambiarCampo("codigo_anterior", e.target.value)
                                }
                                placeholder="Código anterior (opcional)"
                            />
                        </label>

                        <label>
                            <span className="formulario-padron__label-text">
                                Empresa
                            </span>
                            <select
                                value={formulario.id_empresa}
                                onChange={(e) =>
                                    cambiarCampo("id_empresa", e.target.value)
                                }
                                required
                            >
                                <option value="">Seleccione empresa</option>
                                {empresas.map((empresa) => (
                                    <option
                                        key={empresa.id_empresa}
                                        value={empresa.id_empresa}
                                    >
                                        {empresa.razon_social}
                                    </option>
                                ))}
                            </select>
                        </label>

                        <label>
                            Región
                            <input
                                type="text"
                                value="LA LIBERTAD"
                                disabled
                                readOnly
                            />
                        </label>
                    </div>
                </div>

                <div className="formulario-padron__seccion">
                    <h3>Autorización</h3>

                    <div className="formulario-padron__grid">
                        <label>
                            <span className="formulario-padron__label-text">
                                Número de autorización
                            </span>
                            <input
                                type="text"
                                value={formulario.numero_autorizacion}
                                onChange={(e) =>
                                    cambiarCampo(
                                        "numero_autorizacion",
                                        e.target.value
                                    )
                                }
                                placeholder="Ingrese número de autorización"
                                required
                            />
                        </label>

                        <label>
                            <span className="formulario-padron__label-text">
                                Fecha de emisión
                            </span>
                            <input
                                type="date"
                                value={formulario.fecha_emision}
                                onChange={(e) =>
                                    cambiarCampo("fecha_emision", e.target.value)
                                }
                                required
                            />
                        </label>

                        {esEdicion && (
                            <label>
                                Estado del padrón
                                <select
                                    value={String(formulario.estado)}
                                    onChange={(e) =>
                                        cambiarCampo(
                                            "estado",
                                            e.target.value === "true"
                                        )
                                    }
                                >
                                    <option value="true">Activo</option>
                                    <option value="false">Inactivo</option>
                                </select>
                            </label>
                        )}
                    </div>
                </div>

                <div className="formulario-padron__seccion">
                    <h3>Observaciones</h3>

                    <label>
                        Observación
                        <textarea
                            rows={3}
                            value={formulario.observacion}
                            onChange={(e) =>
                                cambiarCampo("observacion", e.target.value)
                            }
                            placeholder="Información adicional (opcional)"
                        />
                    </label>
                </div>

                <div className="formulario-padron__acciones">
                    <button
                        type="button"
                        className="formulario-padron__cancelar"
                        onClick={onCancelar}
                        disabled={procesando}
                    >
                        Cancelar
                    </button>

                    <button
                        type="submit"
                        className="formulario-padron__guardar"
                        disabled={procesando || loadingDatos}
                    >
                        {procesando
                            ? "Guardando..."
                            : esEdicion
                                ? "Guardar cambios"
                                : "Registrar padrón"}
                    </button>
                </div>
            </form>
        </section>
    );
}

export default FormularioPadronPrivado;
