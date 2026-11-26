
import React, { useState } from "react";

function ModalBajaVehiculo({
    placa,
    procesando,
    onConfirmar,
    onCancelar
}) {
    const [observacion, setObservacion] = useState("");

    const enviar = async (e) => {
        e.preventDefault();

        if (!observacion.trim()) {
            return;
        }

        try {
            await onConfirmar(observacion.trim());
        } catch {
            // El error se muestra desde el hook.
        }
    };

    return (
        <div className="modal-baja-vehiculo__fondo">
            <section
                className="modal-baja-vehiculo"
                role="dialog"
                aria-modal="true"
                aria-labelledby="modal-baja-titulo"
            >
                <div className="modal-baja-vehiculo__icono">!</div>

                <h3 id="modal-baja-titulo">Dar de baja la asignación</h3>

                <p>
                    Se dará de baja la asignación activa del vehículo
                    <strong> {placa}</strong>. El vehículo y sus movimientos
                    anteriores permanecerán registrados.
                </p>

                <form onSubmit={enviar}>
                    <label>
                        Motivo u observación de la baja *
                        <textarea
                            rows="4"
                            value={observacion}
                            onChange={e => setObservacion(e.target.value)}
                            placeholder="Describa el motivo de la baja..."
                            required
                        />
                    </label>

                    <div className="modal-baja-vehiculo__acciones">
                        <button
                            type="button"
                            onClick={onCancelar}
                            disabled={procesando}
                        >
                            Cancelar
                        </button>

                        <button
                            type="submit"
                            disabled={procesando || !observacion.trim()}
                        >
                            {procesando ? "Procesando..." : "Confirmar baja"}
                        </button>
                    </div>
                </form>
            </section>
        </div>
    );
}

export default ModalBajaVehiculo;
