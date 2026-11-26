
import {
    useEffect,
    useRef,
    useState
} from "react";

import {
    FaBuilding,
    FaCode,
    FaHistory,
    FaListAlt,
    FaClipboard,
    FaSave,
    FaSearch
} from "react-icons/fa";

import "../../styles/codigoEmpresa/codigoEmpresaForm.css";

import codigoEmpresaService
    from "../../services/codigoEmpresaService";

function CodigoEmpresaForm({
    codigoEmpresa = null,
    empresas = [],
    tiposServicio = [],
    condiciones = [],
    onClose,
    onSuccess,
    puedeCrear = false,
    puedeEditar = false
}) {
    const esEdicion = Boolean(codigoEmpresa);
    const puedeGuardar = esEdicion ? puedeEditar : puedeCrear;

    // =====================================================
    // FORMULARIO
    // =====================================================

    const [form, setForm] = useState({
        id_empresa: "",
        nuevo_codigo: "",
        codigo_anterior: "",
        observacion: "",
        id_tipo_servicio: "",
        id_condicion: ""
    });

    const [empresaTexto, setEmpresaTexto] = useState("");
    const [mostrarSugerencias, setMostrarSugerencias] = useState(false);
    const [guardando, setGuardando] = useState(false);

    const empresaRef = useRef(null);

    // =====================================================
    // CERRAR SUGERENCIAS AL HACER CLIC FUERA
    // =====================================================

    useEffect(() => {
        const handleClickFuera = (e) => {
            if (
                empresaRef.current &&
                !empresaRef.current.contains(e.target)
            ) {
                setMostrarSugerencias(false);
            }
        };

        document.addEventListener("mousedown", handleClickFuera);

        return () => {
            document.removeEventListener("mousedown", handleClickFuera);
        };
    }, []);

    // =====================================================
    // CARGAR DATOS AL EDITAR
    // =====================================================

    useEffect(() => {
        if (codigoEmpresa) {
            setForm({
                id_empresa: codigoEmpresa.id_empresa ?? "",
                nuevo_codigo: codigoEmpresa.nuevo_codigo ?? "",
                codigo_anterior: codigoEmpresa.codigo_anterior ?? "",
                observacion: codigoEmpresa.observacion ?? "",
                id_tipo_servicio: codigoEmpresa.id_tipo_servicio ?? "",
                id_condicion: codigoEmpresa.id_condicion ?? ""
            });

            const empresaEncontrada = empresas.find(
                (empresa) =>
                    Number(empresa.id_empresa) ===
                    Number(codigoEmpresa.id_empresa)
            );

            setEmpresaTexto(
                empresaEncontrada
                    ? `${empresaEncontrada.ruc || ""} - ${empresaEncontrada.razon_social ||
                    empresaEncontrada.nombre_comercial ||
                    ""
                    }`
                    : ""
            );
        } else {
            setForm({
                id_empresa: "",
                nuevo_codigo: "",
                codigo_anterior: "",
                observacion: "",
                id_tipo_servicio: "",
                id_condicion: ""
            });

            setEmpresaTexto("");
        }

        setMostrarSugerencias(false);
    }, [codigoEmpresa, empresas]);

    // =====================================================
    // FILTRAR EMPRESAS
    // =====================================================

    const empresasFiltradas = empresas.filter((empresa) => {
        const textoBusqueda = empresaTexto.toLowerCase().trim();

        if (!textoBusqueda) return false;

        const textoEmpresa = (
            `${empresa.ruc || ""} ` +
            `${empresa.razon_social || ""} ` +
            `${empresa.nombre_comercial || ""}`
        ).toLowerCase();

        return textoEmpresa.includes(textoBusqueda);
    }).slice(0, 6);

    // =====================================================
    // CAMBIAR EMPRESA
    // =====================================================

    const handleEmpresaChange = (e) => {
        const valor = e.target.value;

        setEmpresaTexto(valor);

        setForm((anterior) => ({
            ...anterior,
            id_empresa: ""
        }));

        setMostrarSugerencias(true);
    };

    // =====================================================
    // SELECCIONAR EMPRESA
    // =====================================================

    const seleccionarEmpresa = (empresa) => {
        setForm((anterior) => ({
            ...anterior,
            id_empresa: empresa.id_empresa
        }));

        setEmpresaTexto(
            `${empresa.ruc || ""} - ${empresa.razon_social ||
            empresa.nombre_comercial ||
            ""
            }`
        );

        setMostrarSugerencias(false);
    };

    // =====================================================
    // CAMBIAR CAMPO
    // =====================================================

    const handleChange = (e) => {
        const { name, value } = e.target;

        setForm((anterior) => ({
            ...anterior,
            [name]: value
        }));
    };

    // =====================================================
    // GUARDAR
    // =====================================================

    const handleSubmit = async (e) => {
        e.preventDefault();

        // Protección de interfaz según la operación.
        if (!puedeGuardar) {
            alert(
                esEdicion
                    ? "No tienes permiso para editar códigos de empresa."
                    : "No tienes permiso para crear códigos de empresa."
            );

            return;
        }

        if (guardando) return;

        if (!form.id_empresa) {
            alert(
                "Debe seleccionar una empresa de la lista de sugerencias."
            );

            return;
        }

        if (
            !form.nuevo_codigo.trim() ||
            !form.id_tipo_servicio ||
            !form.id_condicion
        ) {
            alert("Complete los campos obligatorios.");

            return;
        }

        const datos = {
            id_empresa: Number(form.id_empresa),
            nuevo_codigo: form.nuevo_codigo.trim(),
            codigo_anterior: form.codigo_anterior.trim() || null,
            observacion: form.observacion.trim() || null,
            id_tipo_servicio: Number(form.id_tipo_servicio),
            id_condicion: Number(form.id_condicion)
        };

        setGuardando(true);

        try {
            if (esEdicion) {
                await codigoEmpresaService.actualizar(
                    codigoEmpresa.id_codigo_empresa,
                    datos
                );
            } else {
                await codigoEmpresaService.crear(datos);
            }

            if (onSuccess) {
                await onSuccess();
            }

            if (onClose) {
                onClose();
            }
        } catch (error) {
            console.error(
                "Error al guardar código de empresa:",
                error
            );

            const mensaje =
                error?.response?.data?.detail ||
                "Ocurrió un error al guardar el código de empresa.";

            alert(
                typeof mensaje === "string"
                    ? mensaje
                    : "No se pudo guardar el código de empresa."
            );
        } finally {
            setGuardando(false);
        }
    };

    // =====================================================
    // BLOQUEAR OPERACIÓN NO AUTORIZADA
    // =====================================================

    if (!puedeGuardar) {
        return (
            <div className="codigo-empresa-loading" role="alert">
                {esEdicion
                    ? "No tienes permiso para editar códigos de empresa."
                    : "No tienes permiso para crear códigos de empresa."}

                <div className="form-buttons">
                    <button
                        type="button"
                        className="btn-cancel"
                        onClick={onClose}
                    >
                        Cerrar
                    </button>
                </div>
            </div>
        );
    }

    // =====================================================
    // RENDER
    // =====================================================

    return (
        <form
            onSubmit={handleSubmit}
            className="codigo-empresa-form"
        >
            <div className="form-grid">
                {/* EMPRESA */}

                <div className="col-12">
                    <div
                        className="floating-group"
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
                                if (empresaTexto.trim()) {
                                    setMostrarSugerencias(true);
                                }
                            }}
                            autoComplete="off"
                            required
                            disabled={guardando}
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
                                            onClick={() =>
                                                seleccionarEmpresa(empresa)
                                            }
                                            disabled={guardando}
                                        >
                                            <div className="empresa-sugerencia-icon">
                                                <FaBuilding />
                                            </div>

                                            <div className="empresa-sugerencia-info">
                                                <strong>
                                                    {empresa.razon_social}
                                                </strong>

                                                {empresa.nombre_comercial && (
                                                    <small>
                                                        {empresa.nombre_comercial}
                                                    </small>
                                                )}

                                                <span>
                                                    RUC: {empresa.ruc}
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

                {/* NUEVO CÓDIGO */}

                <div className="col-6">
                    <div className="floating-group">
                        <FaCode className="field-icon" />

                        <input
                            type="text"
                            name="nuevo_codigo"
                            placeholder=" "
                            maxLength={50}
                            value={form.nuevo_codigo}
                            onChange={handleChange}
                            required
                            disabled={guardando}
                        />

                        <label>Nuevo Código</label>
                    </div>
                </div>

                {/* CÓDIGO ANTERIOR */}

                <div className="col-6">
                    <div className="floating-group">
                        <FaHistory className="field-icon" />

                        <input
                            type="text"
                            name="codigo_anterior"
                            placeholder=" "
                            maxLength={50}
                            value={form.codigo_anterior}
                            onChange={handleChange}
                            disabled={guardando}
                        />

                        <label>Código Anterior</label>
                    </div>
                </div>

                {/* TIPO DE SERVICIO */}

                <div className="col-6">
                    <div className="floating-group">
                        <FaListAlt className="field-icon" />

                        <select
                            name="id_tipo_servicio"
                            value={form.id_tipo_servicio}
                            onChange={handleChange}
                            required
                            disabled={guardando}
                        >
                            <option value="">Tipo de Servicio</option>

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

                <div className="col-6">
                    <div className="floating-group">
                        <FaClipboard className="field-icon" />

                        <select
                            name="id_condicion"
                            value={form.id_condicion}
                            onChange={handleChange}
                            required
                            disabled={guardando}
                        >
                            <option value="">Condición</option>

                            {condiciones.map((condicion) => (
                                <option
                                    key={condicion.id_condicion}
                                    value={condicion.id_condicion}
                                >
                                    {condicion.nombre}
                                </option>
                            ))}
                        </select>

                        <label>Condición</label>
                    </div>
                </div>

                {/* OBSERVACIÓN */}

                <div className="col-12">
                    <div className="floating-group textarea-group">
                        <FaClipboard className="field-icon" />

                        <textarea
                            name="observacion"
                            placeholder=" "
                            value={form.observacion}
                            onChange={handleChange}
                            rows={4}
                            disabled={guardando}
                        />

                        <label>Observación</label>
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
                    disabled={guardando}
                >
                    <FaSave />

                    {guardando
                        ? "Guardando..."
                        : esEdicion
                            ? "Actualizar"
                            : "Guardar"}
                </button>
            </div>
        </form>
    );
}

export default CodigoEmpresaForm;
