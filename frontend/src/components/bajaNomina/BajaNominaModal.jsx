
import { useEffect, useState } from "react";

import {
    FaCheckCircle,
    FaExclamationTriangle,
    FaInfoCircle
} from "react-icons/fa";

import "../../styles/bajaNomina/bajaNominaModal.css";

import Modal from "../common/Modal";
import BajaNominaForm from "./BajaNominaForm";
import SuccessDialog from "../common/SuccessDialog";

function BajaNominaModal({
    open,
    onClose,
    onSuccess,
    modo = "crear",
    bajaNomina = null,
    empresas = [],
    observados = [],
    loadingObservados = false,
    onProcesar,
    procesando = false,
    onCompletar,
    completando = false
}) {
    // =========================================================
    // ESTADOS
    // =========================================================

    const [numeroRecepcion, setNumeroRecepcion] = useState("");
    const [errorCompletar, setErrorCompletar] = useState("");

    const [mostrarExito, setMostrarExito] = useState(false);
    const [mensajeExito, setMensajeExito] = useState("");
    const [tipoExito, setTipoExito] = useState("");

    const [idObservadoSeleccionado, setIdObservadoSeleccionado] =
        useState("");

    // =========================================================
    // REINICIAR CAMPOS AL CAMBIAR DE REGISTRO
    // =========================================================

    useEffect(() => {
        setNumeroRecepcion("");
        setErrorCompletar("");
    }, [bajaNomina?.id_baja_nomina]);

    useEffect(() => {
        setIdObservadoSeleccionado("");
    }, [
        bajaNomina?.id_baja_nomina,
        bajaNomina?.id_observado,
        bajaNomina?.estado
    ]);

    // =========================================================
    // TÍTULO DEL MODAL
    // =========================================================

    const obtenerTitulo = () => {
        if (modo === "detalle") {
            return "Detalles de Baja de Nómina";
        }

        if (modo === "editar") {
            return "Editar Baja de Nómina";
        }

        return "Nueva Baja de Nómina";
    };

    // =========================================================
    // EMPRESA ASOCIADA
    // =========================================================

    const obtenerEmpresa = () => {
        if (!bajaNomina) {
            return null;
        }

        // Datos proporcionados directamente por el backend.
        if (
            bajaNomina.empresa_razon_social ||
            bajaNomina.empresa_nombre_comercial ||
            bajaNomina.empresa_ruc
        ) {
            return {
                razon_social: bajaNomina.empresa_razon_social,
                nombre_comercial: bajaNomina.empresa_nombre_comercial,
                ruc: bajaNomina.empresa_ruc
            };
        }

        // Compatibilidad con la lista de empresas.
        return (
            empresas.find(
                (item) =>
                    Number(item.id_empresa) ===
                    Number(bajaNomina.id_empresa)
            ) || null
        );
    };

    // =========================================================
    // REGISTRO / ACTUALIZACIÓN EXITOSA
    // =========================================================

    const handleSuccess = async () => {
        if (onSuccess) {
            await onSuccess();
        }

        setTipoExito(modo === "editar" ? "editar" : "crear");

        setMensajeExito(
            modo === "editar"
                ? "La baja de nómina fue actualizada correctamente."
                : "La baja de nómina fue registrada correctamente."
        );

        setMostrarExito(true);
    };

    // =========================================================
    // PROCESAR BAJA DE NÓMINA
    // =========================================================

    const handleProcesar = async () => {
        if (!bajaNomina?.id_baja_nomina) {
            alert("No se encontró la baja de nómina seleccionada.");
            return;
        }

        if (!onProcesar) {
            alert("La operación de procesamiento no está disponible.");
            return;
        }

        if (bajaNomina.estado !== "EN PROCESO") {
            alert("Esta baja de nómina ya no se encuentra pendiente.");
            return;
        }

        if (bajaNomina.id_observado) {
            alert("Esta baja de nómina ya fue procesada.");
            return;
        }

        if (!idObservadoSeleccionado) {
            alert(
                "Debe seleccionar una observación antes de procesar la baja de nómina."
            );
            return;
        }

        if (procesando) {
            return;
        }

        try {
            await onProcesar(
                bajaNomina.id_baja_nomina,
                Number(idObservadoSeleccionado)
            );

            setIdObservadoSeleccionado("");
            setTipoExito("procesar");

            setMensajeExito(
                "La baja de nómina fue procesada correctamente. " +
                "Ahora registra el número de recepción para completar el trámite."
            );

            setMostrarExito(true);
        } catch (error) {
            console.error(
                "Error al procesar baja de nómina:",
                error
            );

            alert(
                error?.response?.data?.detail ||
                "No se pudo procesar la baja de nómina."
            );
        }
    };

    // =========================================================
    // COMPLETAR TRÁMITE
    // =========================================================

    const handleCompletar = async () => {
        const numero = numeroRecepcion.trim();

        setErrorCompletar("");

        if (!bajaNomina?.id_baja_nomina) {
            setErrorCompletar(
                "No se encontró la baja de nómina seleccionada."
            );
            return;
        }

        if (bajaNomina.estado !== "EN PROCESO") {
            setErrorCompletar(
                "Esta baja de nómina ya no está pendiente de recepción."
            );
            return;
        }

        if (!bajaNomina.id_observado) {
            setErrorCompletar(
                "Primero debes procesar la baja de nómina."
            );
            return;
        }

        if (bajaNomina.numero_recepcion) {
            setErrorCompletar(
                "Esta baja de nómina ya tiene un número de recepción."
            );
            return;
        }

        if (!numero) {
            setErrorCompletar(
                "Ingresa el número de recepción para completar el trámite."
            );
            return;
        }

        if (!onCompletar) {
            setErrorCompletar(
                "La operación para completar el trámite no está disponible."
            );
            return;
        }

        if (completando) {
            return;
        }

        try {
            await onCompletar(
                bajaNomina.id_baja_nomina,
                numero
            );

            setNumeroRecepcion("");
            setErrorCompletar("");
            setTipoExito("completar");

            setMensajeExito(
                "El número de recepción se registró correctamente. " +
                "La baja de nómina pasó a estado COMPLETADO."
            );

            setMostrarExito(true);
        } catch (error) {
            console.error(
                "Error al completar la baja de nómina:",
                error
            );

            setErrorCompletar(
                error?.response?.data?.detail ||
                "No se pudo completar el trámite. Inténtalo nuevamente."
            );
        }
    };

    // =========================================================
    // CERRAR DIÁLOGO DE ÉXITO
    // =========================================================

    const cerrarExito = () => {
        setMostrarExito(false);
        onClose();
    };

    // =========================================================
    // FECHAS
    // =========================================================

    const formatearFecha = (fecha) => {
        if (!fecha) {
            return "-";
        }

        const valor = String(fecha);

        // Evitar desplazamientos de fecha por zona horaria
        // cuando el backend devuelve una fecha YYYY-MM-DD.
        const fechaLocal = /^\d{4}-\d{2}-\d{2}$/.test(valor)
            ? new Date(`${valor}T00:00:00`)
            : new Date(valor);

        if (Number.isNaN(fechaLocal.getTime())) {
            return "-";
        }

        return fechaLocal.toLocaleDateString("es-PE", {
            day: "2-digit",
            month: "2-digit",
            year: "numeric"
        });
    };

    // =========================================================
    // RESULTADO DEL PROCESAMIENTO
    // =========================================================

    const yaFueProcesada = Boolean(bajaNomina?.id_observado);

    const puedeProcesar =
        modo === "detalle" &&
        bajaNomina?.estado === "EN PROCESO" &&
        !yaFueProcesada;

    const puedeCompletar =
        modo === "detalle" &&
        bajaNomina?.estado === "EN PROCESO" &&
        yaFueProcesada &&
        !bajaNomina?.numero_recepcion;

    // =========================================================
    // RENDER
    // =========================================================

    return (
        <>
            <Modal
                open={open && !mostrarExito}
                onClose={onClose}
                title={obtenerTitulo()}
                width="760px"
            >
                <div className="baja-nomina-modal-content">

                    {/* =========================================
                        CREAR / EDITAR
                    ========================================= */}

                    {(modo === "crear" || modo === "editar") && (
                        <BajaNominaForm
                            bajaNomina={bajaNomina}
                            modo={modo}
                            empresas={empresas}
                            onClose={onClose}
                            onSuccess={handleSuccess}
                        />
                    )}

                    {/* =========================================
                        DETALLE
                    ========================================= */}

                    {modo === "detalle" && bajaNomina && (
                        <div className="baja-nomina-detalle">

                            {/* NÚMERO DE RECEPCIÓN */}

                            <div className="baja-nomina-detalle-item">
                                <span>N° Recepción</span>
                                <strong>
                                    {bajaNomina.numero_recepcion ||
                                        "Pendiente de recepción"}
                                </strong>
                            </div>

                            {/* EXPEDIENTE */}

                            <div className="baja-nomina-detalle-item">
                                <span>Expediente</span>
                                <strong>
                                    {bajaNomina.expediente || "-"}
                                </strong>
                            </div>

                            {/* NOMBRES */}

                            <div className="baja-nomina-detalle-item">
                                <span>Nombres</span>
                                <strong>
                                    {bajaNomina.nombres || "-"}
                                </strong>
                            </div>

                            {/* DNI */}

                            <div className="baja-nomina-detalle-item">
                                <span>DNI</span>
                                <strong>
                                    {bajaNomina.dni || "-"}
                                </strong>
                            </div>

                            {/* CORREO */}

                            <div className="baja-nomina-detalle-item">
                                <span>Correo destinatario</span>
                                <strong>
                                    {bajaNomina.correo_destinatario || "-"}
                                </strong>
                            </div>

                            {/* PROVEÍDO */}

                            <div className="baja-nomina-detalle-item">
                                <span>Proveído</span>
                                <strong>
                                    {bajaNomina.proveido || "-"}
                                </strong>
                            </div>

                            {/* FECHA DE PROVEÍDO */}

                            <div className="baja-nomina-detalle-item">
                                <span>Fecha de proveído</span>
                                <strong>
                                    {formatearFecha(
                                        bajaNomina.fecha_proveido
                                    )}
                                </strong>
                            </div>

                            {/* EMPRESA */}

                            <div className="baja-nomina-detalle-item">
                                <span>Empresa que perteneció</span>
                                <strong>
                                    {(() => {
                                        const empresa = obtenerEmpresa();

                                        if (!empresa) {
                                            return "-";
                                        }

                                        return (
                                            empresa.razon_social ||
                                            empresa.nombre_comercial ||
                                            empresa.ruc ||
                                            "-"
                                        );
                                    })()}
                                </strong>
                            </div>

                            {/* ESTADO GENERAL */}

                            <div className="baja-nomina-detalle-item">
                                <span>Estado</span>
                                <strong
                                    className={
                                        bajaNomina.estado === "EN PROCESO"
                                            ? "detalle-estado proceso"
                                            : "detalle-estado completado"
                                    }
                                >
                                    {bajaNomina.estado || "-"}
                                </strong>
                            </div>

                            {/* =================================
                                RESULTADO DEL PROCESAMIENTO
                                Se muestra desde que existe
                                id_observado, no solo cuando
                                el estado general es COMPLETADO.
                            ================================= */}

                            {yaFueProcesada && (
                                <>
                                    <div className="baja-nomina-detalle-item">
                                        <span>Estado operativo</span>
                                        <strong
                                            className={
                                                bajaNomina.estado_operativo ===
                                                    "EJECUTADO"
                                                    ? "detalle-estado completado"
                                                    : "detalle-estado proceso"
                                            }
                                        >
                                            {bajaNomina.estado_operativo || "-"}
                                        </strong>
                                    </div>

                                    <div className="baja-nomina-detalle-item">
                                        <span>Observación</span>
                                        <strong>
                                            {bajaNomina.nombre_observado || "-"}
                                        </strong>
                                    </div>

                                    <div className="baja-nomina-detalle-item">
                                        <span>Mensaje de observación</span>
                                        <strong>
                                            {bajaNomina.observacion || "-"}
                                        </strong>
                                    </div>

                                    <div className="baja-nomina-detalle-item">
                                        <span>Respuesta</span>
                                        <strong>
                                            {bajaNomina.respuesta || "-"}
                                        </strong>
                                    </div>

                                    <div className="baja-nomina-detalle-item">
                                        <span>Detalles</span>
                                        <strong>
                                            {bajaNomina.detalles || "-"}
                                        </strong>
                                    </div>
                                </>
                            )}

                            {/* =================================
                                COMPLETAR TRÁMITE
                            ================================= */}

                            {puedeCompletar && (
                                <section className="baja-nomina-completar">
                                    <div className="baja-nomina-completar-titulo">
                                        <FaInfoCircle />
                                        <span>Completar trámite</span>
                                    </div>

                                    <p>
                                        La baja ya fue procesada. Ingresa el
                                        número de recepción para finalizar
                                        el trámite.
                                    </p>

                                    <label htmlFor="numero-recepcion">
                                        Número de recepción
                                    </label>

                                    <input
                                        id="numero-recepcion"
                                        type="text"
                                        value={numeroRecepcion}
                                        onChange={(e) => {
                                            setNumeroRecepcion(e.target.value);
                                            setErrorCompletar("");
                                        }}
                                        placeholder="Ingresa el número de recepción"
                                        maxLength={50}
                                        disabled={completando}
                                        aria-invalid={Boolean(errorCompletar)}
                                        aria-describedby={
                                            errorCompletar
                                                ? "error-completar-recepcion"
                                                : undefined
                                        }
                                    />

                                    {errorCompletar && (
                                        <p
                                            id="error-completar-recepcion"
                                            className="baja-nomina-completar-error"
                                            role="alert"
                                        >
                                            {errorCompletar}
                                        </p>
                                    )}

                                    <button
                                        type="button"
                                        className="baja-nomina-completar-btn"
                                        onClick={handleCompletar}
                                        disabled={
                                            completando ||
                                            !numeroRecepcion.trim()
                                        }
                                    >
                                        {completando
                                            ? "Completando..."
                                            : "Completar trámite"}
                                    </button>
                                </section>
                            )}

                            {/* =================================
                                PROCESAR BAJA
                            ================================= */}

                            {puedeProcesar && (
                                <div className="baja-nomina-procesamiento">

                                    <div className="baja-nomina-procesamiento-titulo">
                                        <FaExclamationTriangle />
                                        <span>Procesar baja de nómina</span>
                                    </div>

                                    <div className="baja-nomina-procesamiento-info">
                                        <FaInfoCircle />
                                        <span>
                                            Selecciona la observación
                                            correspondiente al resultado
                                            de la baja de nómina.
                                        </span>
                                    </div>

                                    {/* OBSERVACIONES */}

                                    <div className="baja-nomina-observados">
                                        {loadingObservados ? (
                                            <div className="baja-nomina-observados-loading">
                                                Cargando observaciones...
                                            </div>
                                        ) : observados.length === 0 ? (
                                            <div className="baja-nomina-observados-vacio">
                                                No hay observaciones disponibles.
                                            </div>
                                        ) : (
                                            observados.map((observado) => (
                                                <label
                                                    key={observado.id_observado}
                                                    className={
                                                        idObservadoSeleccionado ===
                                                            String(observado.id_observado)
                                                            ? "baja-nomina-observado seleccionado"
                                                            : "baja-nomina-observado"
                                                    }
                                                >
                                                    <input
                                                        type="radio"
                                                        name="observado"
                                                        value={observado.id_observado}
                                                        checked={
                                                            idObservadoSeleccionado ===
                                                            String(observado.id_observado)
                                                        }
                                                        onChange={(e) =>
                                                            setIdObservadoSeleccionado(
                                                                e.target.value
                                                            )
                                                        }
                                                        disabled={procesando}
                                                    />

                                                    <div className="baja-nomina-observado-contenido">
                                                        <div className="baja-nomina-observado-header">
                                                            <strong>
                                                                {observado.nombre_observado}
                                                            </strong>

                                                            <span>
                                                                {observado.estado_operativo}
                                                            </span>
                                                        </div>

                                                        <p>
                                                            {observado.mensaje}
                                                        </p>
                                                    </div>
                                                </label>
                                            ))
                                        )}
                                    </div>

                                    {/* BOTÓN PROCESAR */}

                                    <button
                                        type="button"
                                        className="baja-nomina-procesar"
                                        onClick={handleProcesar}
                                        disabled={
                                            procesando ||
                                            loadingObservados ||
                                            !idObservadoSeleccionado ||
                                            observados.length === 0
                                        }
                                    >
                                        <FaCheckCircle />

                                        {procesando
                                            ? "Procesando..."
                                            : "Procesar baja de nómina"}
                                    </button>
                                </div>
                            )}

                            {/* FECHA DE CREACIÓN */}

                            <div className="baja-nomina-detalle-item">
                                <span>Fecha de creación</span>
                                <strong>
                                    {formatearFecha(
                                        bajaNomina.fecha_creacion
                                    )}
                                </strong>
                            </div>

                            {/* ÚLTIMA ACTUALIZACIÓN */}

                            {bajaNomina.fecha_actualizacion && (
                                <div className="baja-nomina-detalle-item">
                                    <span>Última actualización</span>
                                    <strong>
                                        {formatearFecha(
                                            bajaNomina.fecha_actualizacion
                                        )}
                                    </strong>
                                </div>
                            )}

                            {/* CERRAR */}

                            <div className="baja-nomina-detalle-footer">
                                <button
                                    type="button"
                                    className="baja-nomina-detalle-cerrar"
                                    onClick={onClose}
                                    disabled={procesando || completando}
                                >
                                    Cerrar
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </Modal>

            {/* =============================================
                DIÁLOGO DE ÉXITO
            ============================================= */}

            <SuccessDialog
                open={mostrarExito}
                title={
                    tipoExito === "completar"
                        ? "Trámite completado"
                        : tipoExito === "procesar"
                            ? "Baja de nómina procesada"
                            : tipoExito === "editar"
                                ? "Baja de nómina actualizada"
                                : "Baja de nómina registrada"
                }
                message={mensajeExito}
                onClose={cerrarExito}
            />
        </>
    );
}

export default BajaNominaModal;

