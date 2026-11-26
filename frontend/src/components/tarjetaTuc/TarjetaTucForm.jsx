import { useEffect, useRef, useState } from "react";

import {
    FaIdCard,
    FaCar,
    FaBuilding,
    FaList,
    FaClipboardCheck,
    FaExclamationTriangle,
    FaCalendarAlt,
    FaSave,
    FaSearch
} from "react-icons/fa";

import "../../styles/tarjetaTuc/tarjetaTucForm.css";
import MessageDialog from "../common/MessageDialog";
import tarjetaTucService from "../../services/tarjetaTucService";
import empresaService from "../../services/empresaService";
import tipoServicioService from "../../services/tipoServicioService";
import condicionTarjetaService from "../../services/condicionTarjetaService";
import tipoErrorImpresionService from "../../services/tipoErrorImpresionService";

function TarjetaTucForm({ tarjeta = null, onClose, onSuccess }) {
    // =====================================================
    // MESSAGE DIALOG
    // =====================================================
    const [showMessage, setShowMessage] = useState(false);
    const [message, setMessage] = useState("");
    const [messageTitle, setMessageTitle] = useState("Aviso");
    const [messageType, setMessageType] = useState("error");

    const mostrarMensaje = (texto, titulo = "Aviso", tipo = "error") => {
        setMessage(texto);
        setMessageTitle(titulo);
        setMessageType(tipo);
        setShowMessage(true);
    };

    const cerrarMensaje = () => setShowMessage(false);

    // =====================================================
    // CATÁLOGOS
    // =====================================================
    const [empresas, setEmpresas] = useState([]);
    const [tiposServicio, setTiposServicio] = useState([]);
    const [condiciones, setCondiciones] = useState([]);
    const [tiposError, setTiposError] = useState([]);
    const [cargandoCatalogos, setCargandoCatalogos] = useState(true);
    const [guardando, setGuardando] = useState(false);

    // =====================================================
    // FORMULARIO
    // =====================================================
    const [form, setForm] = useState({
        serie: "",
        placa: "",
        id_empresa: "",
        id_tipo_servicio: "",
        id_condicion_tarjeta: "",
        id_tipo_error_impresion: "",
        fecha: ""
    });

    const [empresaTexto, setEmpresaTexto] = useState("");
    const [mostrarSugerencias, setMostrarSugerencias] = useState(false);
    const empresaRef = useRef(null);

    // =====================================================
    // CARGAR CATÁLOGOS
    // =====================================================
    const cargarCatalogos = async () => {
        try {
            setCargandoCatalogos(true);

            const [
                empresasData,
                tiposServicioData,
                condicionesData,
                tiposErrorData
            ] = await Promise.all([
                empresaService.listar(),
                tipoServicioService.listar(),
                condicionTarjetaService.listar(),
                tipoErrorImpresionService.listar()
            ]);

            setEmpresas(empresasData || []);
            setTiposServicio(tiposServicioData || []);
            setCondiciones(condicionesData || []);
            setTiposError(tiposErrorData || []);
        } catch (error) {
            console.error("Error al cargar catálogos:", error);

            mostrarMensaje(
                obtenerMensajeError(error, "No se pudieron cargar los catálogos. Intente nuevamente."),
                "Error al cargar información"
            );
        } finally {
            setCargandoCatalogos(false);
        }
    };

    useEffect(() => {
        cargarCatalogos();
    }, []);

    // =====================================================
    // CERRAR SUGERENCIAS AL HACER CLIC FUERA
    // =====================================================
    useEffect(() => {
        const handleClickFuera = (e) => {
            if (empresaRef.current && !empresaRef.current.contains(e.target)) {
                setMostrarSugerencias(false);
            }
        };

        document.addEventListener("mousedown", handleClickFuera);
        return () => document.removeEventListener("mousedown", handleClickFuera);
    }, []);

    // =====================================================
    // CARGAR DATOS AL EDITAR
    // =====================================================
    useEffect(() => {
        if (tarjeta) {
            setForm({
                serie: tarjeta.serie ?? "",
                placa: tarjeta.placa ?? "",
                id_empresa: tarjeta.id_empresa ?? "",
                id_tipo_servicio: tarjeta.id_tipo_servicio ?? "",
                id_condicion_tarjeta: tarjeta.id_condicion_tarjeta ?? "",
                id_tipo_error_impresion: tarjeta.id_tipo_error_impresion ?? "",
                fecha: tarjeta.fecha ?? ""
            });
        } else {
            setForm({
                serie: "",
                placa: "",
                id_empresa: "",
                id_tipo_servicio: "",
                id_condicion_tarjeta: "",
                id_tipo_error_impresion: "",
                fecha: ""
            });
            setEmpresaTexto("");
        }
    }, [tarjeta]);

    // =====================================================
    // MOSTRAR NOMBRE DE EMPRESA AL EDITAR
    // =====================================================
    useEffect(() => {
        if (tarjeta && empresas.length > 0) {
            const empresaEncontrada = empresas.find(
                (empresa) => Number(empresa.id_empresa) === Number(tarjeta.id_empresa)
            );

            if (empresaEncontrada) {
                setEmpresaTexto(
                    `${empresaEncontrada.ruc} - ${empresaEncontrada.razon_social ||
                    empresaEncontrada.nombre_comercial ||
                    ""
                    }`
                );
            }
        }
    }, [tarjeta, empresas]);

    // =====================================================
    // FILTRAR EMPRESAS
    // =====================================================
    const empresasFiltradas = empresas
        .filter((empresa) => {
            const textoBusqueda = empresaTexto.toLowerCase().trim();
            if (!textoBusqueda) return false;

            const textoEmpresa = (
                `${empresa.ruc || ""} ` +
                `${empresa.razon_social || ""} ` +
                `${empresa.nombre_comercial || ""}`
            ).toLowerCase();

            return textoEmpresa.includes(textoBusqueda);
        })
        .slice(0, 6);

    // =====================================================
    // CAMBIAR / SELECCIONAR EMPRESA
    // =====================================================
    const handleEmpresaChange = (e) => {
        setEmpresaTexto(e.target.value);
        setForm((prev) => ({ ...prev, id_empresa: "" }));
        setMostrarSugerencias(true);
    };

    const seleccionarEmpresa = (empresa) => {
        setForm((prev) => ({
            ...prev,
            id_empresa: empresa.id_empresa
        }));

        setEmpresaTexto(
            `${empresa.ruc} - ${empresa.razon_social || empresa.nombre_comercial || ""
            }`
        );
        setMostrarSugerencias(false);
    };

    // =====================================================
    // CONDICIÓN SELECCIONADA
    // =====================================================
    const condicionSeleccionada = condiciones.find(
        (condicion) =>
            String(condicion.id_condicion_tarjeta) ===
            String(form.id_condicion_tarjeta)
    );

    const nombreCondicion = condicionSeleccionada?.nombre?.trim().toLowerCase() || "";
    const esDevueltoPorBaja = nombreCondicion === "devuelta por baja";
    const esErrorImpresion = nombreCondicion === "error de impresión";

    // =====================================================
    // CAMBIAR CAMPOS
    // =====================================================
    const handleChange = (e) => {
        const { name, value } = e.target;

        if (name === "id_condicion_tarjeta") {
            const condicion = condiciones.find(
                (item) => String(item.id_condicion_tarjeta) === String(value)
            );
            const nombre = condicion?.nombre?.trim().toLowerCase() || "";

            if (nombre === "devuelta por baja") {
                setForm((prev) => ({
                    ...prev,
                    id_condicion_tarjeta: value,
                    id_tipo_error_impresion: ""
                }));
                return;
            }

            setForm((prev) => ({
                ...prev,
                id_condicion_tarjeta: value
            }));
            return;
        }

        setForm((prev) => ({ ...prev, [name]: value }));
    };

    // =====================================================
    // NORMALIZAR MENSAJE DE ERROR DE API
    // =====================================================
    function obtenerMensajeError(error, mensajePredeterminado) {
        const detalle = error?.response?.data?.detail;

        if (typeof detalle === "string" && detalle.trim()) {
            return detalle;
        }

        if (Array.isArray(detalle)) {
            return detalle
                .map((item) => item?.msg || "Dato inválido")
                .join("\n");
        }

        if (error?.response?.status === 409) {
            return "No se puede guardar porque existe un registro con los mismos datos únicos.";
        }

        if (error?.response?.status >= 500) {
            return "Ocurrió un error interno del servidor. Intente nuevamente o comuníquese con soporte.";
        }

        if (error?.message === "Network Error") {
            return "No se pudo conectar con el servidor. Verifique su conexión e inténtelo nuevamente.";
        }

        return mensajePredeterminado;
    }

    // =====================================================
    // GUARDAR
    // =====================================================
    const handleSubmit = async (e) => {
        e.preventDefault();

        // Las validaciones del formulario también se muestran con
        // MessageDialog, evitando alert() del navegador.
        if (!String(form.serie).trim() || Number(form.serie) <= 0) {
            mostrarMensaje("Ingrese una serie válida, mayor que cero.", "Validación del formulario");
            return;
        }

        if (!form.placa.trim()) {
            mostrarMensaje("Ingrese la placa del vehículo.", "Validación del formulario");
            return;
        }

        if (!form.id_empresa) {
            mostrarMensaje(
                "Debe seleccionar una empresa de la lista de sugerencias.",
                "Validación del formulario"
            );
            return;
        }

        if (!form.id_tipo_servicio) {
            mostrarMensaje("Debe seleccionar un tipo de servicio.", "Validación del formulario");
            return;
        }

        if (!form.id_condicion_tarjeta) {
            mostrarMensaje("Debe seleccionar una condición de tarjeta.", "Validación del formulario");
            return;
        }

        if (esErrorImpresion && !form.id_tipo_error_impresion) {
            mostrarMensaje(
                "Debe seleccionar un tipo de error de impresión.",
                "Validación del formulario"
            );
            return;
        }

        const datos = {
            serie: Number(form.serie),
            placa: form.placa.trim().toUpperCase(),
            id_empresa: Number(form.id_empresa),
            id_tipo_servicio: Number(form.id_tipo_servicio),
            id_condicion_tarjeta: Number(form.id_condicion_tarjeta),
            id_tipo_error_impresion: esDevueltoPorBaja
                ? null
                : form.id_tipo_error_impresion
                    ? Number(form.id_tipo_error_impresion)
                    : null
        };

        try {
            setGuardando(true);

            if (tarjeta) {
                await tarjetaTucService.actualizar(
                    tarjeta.id_tarjeta_tuc,
                    datos
                );

                if (onSuccess) {
                    await onSuccess("La tarjeta TUC fue actualizada correctamente.");
                } else {
                    mostrarMensaje(
                        "La tarjeta TUC fue actualizada correctamente.",
                        "Operación exitosa",
                        "success"
                    );
                }
            } else {
                await tarjetaTucService.crear(datos);

                if (onSuccess) {
                    await onSuccess("La tarjeta TUC fue creada correctamente.");
                } else {
                    mostrarMensaje(
                        "La tarjeta TUC fue creada correctamente.",
                        "Operación exitosa",
                        "success"
                    );
                }
            }
        } catch (error) {
            console.error("Error al guardar la tarjeta TUC:", error);

            const status = error?.response?.status;
            const mensaje = obtenerMensajeError(
                error,
                "Ocurrió un error al guardar la tarjeta TUC."
            );

            mostrarMensaje(
                mensaje,
                status === 409
                    ? "Registro duplicado"
                    : tarjeta
                        ? "No se pudo actualizar"
                        : "No se pudo guardar"
            );
        } finally {
            setGuardando(false);
        }
    };

    return (
        <form onSubmit={handleSubmit} className="tarjeta-tuc-form">
            <div className="form-grid">
                {/* SERIE */}
                <div className="col-4">
                    <div className="floating-group">
                        <FaIdCard className="field-icon" />
                        <input
                            type="number"
                            name="serie"
                            placeholder=" "
                            value={form.serie}
                            onChange={handleChange}
                            min="1"
                            required
                        />
                        <label>Serie</label>
                    </div>
                </div>

                {/* PLACA */}
                <div className="col-4">
                    <div className="floating-group">
                        <FaCar className="field-icon" />
                        <input
                            type="text"
                            name="placa"
                            placeholder=" "
                            value={form.placa}
                            onChange={handleChange}
                            maxLength={20}
                            required
                        />
                        <label>Placa</label>
                    </div>
                </div>

                {/* FECHA */}
                <div className="col-4">
                    <div className="floating-group fecha-automatica">
                        <FaCalendarAlt className="field-icon" />
                        <input
                            type="text"
                            value={
                                tarjeta?.fecha
                                    ? (() => {
                                        const [anio, mes, dia] = String(tarjeta.fecha)
                                            .split("T")[0]
                                            .split("-");
                                        return `${dia}/${mes}/${anio}`;
                                    })()
                                    : new Date().toLocaleDateString("es-PE", {
                                        timeZone: "America/Lima"
                                    })
                            }
                            readOnly
                        />
                        <label>Fecha de Registro</label>
                    </div>
                </div>

                {/* EMPRESA - AUTOCOMPLETADO */}
                <div className="col-12">
                    <div
                        className="floating-group empresa-autocomplete"
                        ref={empresaRef}
                    >
                        <FaBuilding className="field-icon" />
                        <input
                            type="text"
                            name="empresa"
                            placeholder=" "
                            value={empresaTexto}
                            onChange={handleEmpresaChange}
                            onFocus={() => {
                                if (empresaTexto.trim()) setMostrarSugerencias(true);
                            }}
                            autoComplete="off"
                            disabled={cargandoCatalogos}
                            required
                        />
                        <label>Empresa</label>
                        <FaSearch className="empresa-search-icon" />

                        {mostrarSugerencias && (
                            <div className="empresa-sugerencias">
                                {empresasFiltradas.length > 0 ? (
                                    empresasFiltradas.map((empresa) => (
                                        <button
                                            type="button"
                                            key={empresa.id_empresa}
                                            className="empresa-sugerencia"
                                            onClick={() => seleccionarEmpresa(empresa)}
                                        >
                                            <div className="empresa-sugerencia-icon">
                                                <FaBuilding />
                                            </div>
                                            <div className="empresa-sugerencia-info">
                                                <strong>
                                                    {empresa.razon_social ||
                                                        empresa.nombre_comercial}
                                                </strong>
                                                <span>
                                                    RUC: {empresa.ruc}
                                                    {!empresa.estado && " · Inactiva"}
                                                </span>
                                            </div>
                                        </button>
                                    ))
                                ) : (
                                    <div className="empresa-sin-resultados">
                                        No se encontraron empresas.
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                </div>

                {/* TIPO DE SERVICIO */}
                <div className="col-4">
                    <div className="floating-group">
                        <FaList className="field-icon" />
                        <select
                            name="id_tipo_servicio"
                            value={form.id_tipo_servicio}
                            onChange={handleChange}
                            required
                            disabled={cargandoCatalogos}
                        >
                            <option value="">Seleccione tipo de servicio</option>
                            {tiposServicio.map((tipo) => (
                                <option
                                    key={tipo.id_tipo_servicio}
                                    value={tipo.id_tipo_servicio}
                                >
                                    {tipo.nombre}
                                </option>
                            ))}
                        </select>
                        <label>Tipo de Servicio</label>
                    </div>
                </div>

                {/* CONDICIÓN */}
                <div className="col-4">
                    <div className="floating-group">
                        <FaClipboardCheck className="field-icon" />
                        <select
                            name="id_condicion_tarjeta"
                            value={form.id_condicion_tarjeta}
                            onChange={handleChange}
                            required
                            disabled={cargandoCatalogos}
                        >
                            <option value="">Seleccione condición</option>
                            {condiciones.map((condicion) => (
                                <option
                                    key={condicion.id_condicion_tarjeta}
                                    value={condicion.id_condicion_tarjeta}
                                >
                                    {condicion.nombre}
                                </option>
                            ))}
                        </select>
                        <label>Condición de Tarjeta</label>
                    </div>
                </div>

                {/* ERROR DE IMPRESIÓN */}
                <div className="col-4">
                    <div className="floating-group">
                        <FaExclamationTriangle className="field-icon" />
                        <select
                            name="id_tipo_error_impresion"
                            value={form.id_tipo_error_impresion}
                            onChange={handleChange}
                            required={esErrorImpresion}
                            disabled={cargandoCatalogos || esDevueltoPorBaja}
                        >
                            <option value="">
                                {esDevueltoPorBaja
                                    ? "No aplica"
                                    : "Seleccione tipo de error"}
                            </option>
                            {tiposError.map((error) => (
                                <option
                                    key={error.id_tipo_error_impresion}
                                    value={error.id_tipo_error_impresion}
                                >
                                    {error.nombre}
                                </option>
                            ))}
                        </select>
                        <label>Error de Impresión</label>
                    </div>
                </div>
            </div>

            {/* BOTONES */}
            <div className="form-buttons">
                <button
                    type="button"
                    className="btn-cancel"
                    onClick={onClose}
                    disabled={guardando}
                >
                    Cancelar
                </button>

                <button
                    type="submit"
                    className="btn-save"
                    disabled={cargandoCatalogos || guardando}
                >
                    <FaSave />
                    {guardando
                        ? "Guardando..."
                        : tarjeta
                            ? "Actualizar"
                            : "Guardar"}
                </button>
            </div>

            {/* MESSAGE DIALOG */}
            <MessageDialog
                open={showMessage}
                onClose={cerrarMensaje}
                title={messageTitle}
                message={message}
                type={messageType}
            />
        </form>
    );
}

export default TarjetaTucForm;
