
import React, {
    useEffect,
    useRef,
    useState
} from "react";

import DatePicker from "../../common/DatePicker";

import "../../../styles/padrones/padronGlobal.css";
import "../../../styles/padrones/formularioPadron.css";

const REGION_SERVICIO = "REGIÓN LA LIBERTAD";

const FORMULARIO_INICIAL = {
    codigo_nuevo: "",
    codigo_anterior: "",
    id_empresa: "",
    ids_rutas_turisticas: [],
    numero_autorizacion: "",
    fecha_emision: "",
    observacion: "",
    estado: true
};

function obtenerIdRuta(ruta) {
    return Number(
        typeof ruta === "object"
            ? ruta.id_ruta_turistica
            : ruta
    );
}

function FormularioPadronTuristico({
    modo,
    padron,
    empresas = [],
    rutas = [],
    loadingDatos,
    procesando,
    error,
    onGuardar,
    onCancelar
}) {
    const [formulario, setFormulario] = useState(FORMULARIO_INICIAL);
    const [errorLocal, setErrorLocal] = useState("");
    const [avisoRutas, setAvisoRutas] = useState("");

    // AUTOCOMPLETE EMPRESA
    const [empresaTexto, setEmpresaTexto] = useState("");
    const [mostrarSugerencias, setMostrarSugerencias] = useState(false);

    const empresaRef = useRef(null);

    const esEdicion = modo === "editar";

    // =====================================================
    // CARGAR DATOS DEL PADRÓN
    // =====================================================

    useEffect(() => {
        if (esEdicion && padron) {
            const rutasPadron =
                padron.ids_rutas_turisticas ||
                padron.rutas ||
                [];

            setFormulario({
                codigo_nuevo: padron.codigo_nuevo || "",
                codigo_anterior: padron.codigo_anterior || "",
                id_empresa: String(padron.id_empresa || ""),
                ids_rutas_turisticas: rutasPadron
                    .map(obtenerIdRuta)
                    .filter((id) => Number.isInteger(id) && id > 0),
                numero_autorizacion: padron.numero_autorizacion || "",
                fecha_emision: padron.fecha_emision
                    ? String(padron.fecha_emision).slice(0, 10)
                    : "",
                observacion: padron.observacion || "",
                estado: padron.estado ?? true
            });
        } else {
            setFormulario({ ...FORMULARIO_INICIAL });
        }

        setErrorLocal("");
        setAvisoRutas("");
        setMostrarSugerencias(false);
    }, [modo, padron]);

    // =====================================================
    // CARGAR TEXTO DE EMPRESA EN MODO EDICIÓN
    // =====================================================

    useEffect(() => {
        if (!esEdicion || !padron || !empresas.length) {
            return;
        }

        const empresa = empresas.find(
            (item) =>
                Number(item.id_empresa) === Number(padron.id_empresa)
        );

        if (empresa) {
            setEmpresaTexto(
                `${empresa.ruc || ""} - ${empresa.razon_social ||
                empresa.nombre_comercial ||
                ""
                }`
            );
        }
    }, [esEdicion, padron, empresas]);

    // =====================================================
    // CERRAR AUTOCOMPLETE AL HACER CLIC FUERA
    // =====================================================

    useEffect(() => {
        const cerrarSugerencias = (event) => {
            if (
                empresaRef.current &&
                !empresaRef.current.contains(event.target)
            ) {
                setMostrarSugerencias(false);
            }
        };

        document.addEventListener("mousedown", cerrarSugerencias);

        return () => {
            document.removeEventListener("mousedown", cerrarSugerencias);
        };
    }, []);

    // =====================================================
    // CAMBIAR CAMPO
    // =====================================================

    const cambiarCampo = (campo, valor) => {
        setFormulario((actual) => ({
            ...actual,
            [campo]: valor
        }));
    };

    // =====================================================
    // AUTOCOMPLETE DE EMPRESA
    // =====================================================

    const empresasFiltradas = empresas.filter((empresa) => {
        const texto = empresaTexto.trim().toLowerCase();

        if (!texto) return false;

        const contenido = [
            empresa.ruc,
            empresa.razon_social,
            empresa.nombre_comercial
        ]
            .filter(Boolean)
            .join(" ")
            .toLowerCase();

        return contenido.includes(texto);
    }).slice(0, 6);

    const seleccionarEmpresa = (empresa) => {
        setFormulario((actual) => ({
            ...actual,
            id_empresa: String(empresa.id_empresa)
        }));

        setEmpresaTexto(
            `${empresa.ruc || ""} - ${empresa.razon_social ||
            empresa.nombre_comercial ||
            ""
            }`
        );

        setMostrarSugerencias(false);
    };

    const cambiarEmpresaTexto = (valor) => {
        setEmpresaTexto(valor);

        // Se invalida la empresa anterior hasta seleccionar
        // una opción válida de las sugerencias.
        setFormulario((actual) => ({
            ...actual,
            id_empresa: ""
        }));

        setMostrarSugerencias(true);
    };

    // =====================================================
    // SELECCIÓN DE RUTAS
    // =====================================================

    const cambiarRuta = (idRuta, seleccionado) => {
        const id = Number(idRuta);

        setFormulario((actual) => {
            let nuevasRutas;

            if (seleccionado) {
                nuevasRutas = [
                    ...actual.ids_rutas_turisticas,
                    id
                ];
            } else {
                nuevasRutas = actual.ids_rutas_turisticas.filter(
                    (item) => item !== id
                );
            }

            // Si todas las rutas activas están seleccionadas,
            // se limpia la selección porque el ámbito regional
            // ya comprende todas las rutas.
            if (
                seleccionado &&
                rutas.length > 0 &&
                nuevasRutas.length === rutas.length
            ) {
                setAvisoRutas(
                    "Has seleccionado todas las rutas. Se aplicará únicamente el ámbito regional."
                );

                nuevasRutas = [];
            } else {
                setAvisoRutas("");
            }

            return {
                ...actual,
                ids_rutas_turisticas: nuevasRutas
            };
        });
    };

    // =====================================================
    // ENVÍO DEL FORMULARIO
    // =====================================================

    const enviarFormulario = async (e) => {
        e.preventDefault();
        setErrorLocal("");

        if (!formulario.codigo_nuevo.trim()) {
            setErrorLocal("Debe ingresar el código nuevo.");
            return;
        }

        if (!formulario.id_empresa) {
            setErrorLocal("Debe seleccionar una empresa de la lista.");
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

            // Las rutas son opcionales e informativas.
            ids_rutas_turisticas: formulario.ids_rutas_turisticas,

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

            {/* ENCABEZADO */}

            <div className="formulario-padron__encabezado">
                <div>
                    <span className="formulario-padron__sobretitulo">
                        {esEdicion ? "ACTUALIZACIÓN" : "NUEVO REGISTRO"}
                    </span>

                    <h2>
                        {esEdicion
                            ? "Actualizar padrón turístico"
                            : "Registrar padrón turístico"}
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

            {/* MENSAJES */}

            {error && (
                <div className="formulario-padron__error">
                    {error}
                </div>
            )}

            {errorLocal && (
                <div className="formulario-padron__error">
                    {errorLocal}
                </div>
            )}

            <form onSubmit={enviarFormulario}>

                {/* INFORMACIÓN DEL PADRÓN */}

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
                                placeholder="Ej. TUR-001"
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

                        {/* AUTOCOMPLETE EMPRESA */}

                        <label>
                            <span className="formulario-padron__label-text">
                                Empresa
                            </span>

                            <div
                                className="formulario-padron__empresa-contenedor"
                                ref={empresaRef}
                            >
                                <div className="formulario-padron__empresa-input-contenedor">
                                    <input
                                        type="text"
                                        className="formulario-padron__empresa-input"
                                        value={empresaTexto}
                                        onChange={(e) =>
                                            cambiarEmpresaTexto(e.target.value)
                                        }
                                        onFocus={() => {
                                            if (empresaTexto.trim()) {
                                                setMostrarSugerencias(true);
                                            }
                                        }}
                                        placeholder="Buscar por RUC o razón social..."
                                        autoComplete="off"
                                        required
                                    />

                                    <span className="formulario-padron__empresa-icono">
                                        ⌕
                                    </span>
                                </div>

                                {mostrarSugerencias && (
                                    <div className="formulario-padron__empresa-sugerencias">
                                        {empresasFiltradas.length > 0 ? (
                                            empresasFiltradas.map((empresa) => (
                                                <button
                                                    type="button"
                                                    key={empresa.id_empresa}
                                                    className="formulario-padron__empresa-sugerencia"
                                                    onClick={() =>
                                                        seleccionarEmpresa(empresa)
                                                    }
                                                >
                                                    <strong>
                                                        {empresa.razon_social ||
                                                            empresa.nombre_comercial ||
                                                            "Empresa sin razón social"}
                                                    </strong>

                                                    <span>
                                                        RUC: {empresa.ruc || "No registrado"}
                                                    </span>
                                                </button>
                                            ))
                                        ) : (
                                            <div className="formulario-padron__empresa-sin-resultados">
                                                No se encontraron empresas con ese texto.
                                            </div>
                                        )}
                                    </div>
                                )}
                            </div>
                        </label>
                    </div>
                </div>

                {/* ÁMBITO REGIONAL */}

                <div className="formulario-padron__seccion">
                    <h3>Ámbito del servicio</h3>

                    <div className="formulario-padron__region">
                        <div className="formulario-padron__region-icono">
                            <span>⌖</span>
                        </div>

                        <div>
                            <span>ÁMBITO REGIONAL</span>
                            <strong>{REGION_SERVICIO}</strong>
                            <p>
                                Todos los padrones turísticos tienen este
                                ámbito de servicio de manera automática.
                            </p>
                        </div>

                        <span className="formulario-padron__region-etiqueta">
                            Fijo
                        </span>
                    </div>
                </div>

                {/* AUTORIZACIÓN */}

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

                        <div>
                            <DatePicker
                                name="fecha_emision"
                                value={formulario.fecha_emision}
                                onChange={(valor) =>
                                    cambiarCampo("fecha_emision", valor)
                                }
                                required
                                label="Fecha de emisión"
                                placeholder="Seleccione fecha"

                            />
                        </div>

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

                {/* RUTAS INFORMATIVAS */}

                <div className="formulario-padron__seccion">
                    <div className="formulario-padron__titulo-rutas">
                        <div>
                            <h3>Rutas turísticas informativas</h3>

                            <p>
                                Selecciona las rutas específicas que deseas
                                mostrar como referencia. Este campo es opcional.
                            </p>
                        </div>

                        <span>
                            {formulario.ids_rutas_turisticas.length} seleccionadas
                        </span>
                    </div>

                    <div className="formulario-padron__nota-rutas">
                        <strong>Importante:</strong>
                        <p>
                            El ámbito regional ya comprende todas las rutas.
                            Si no seleccionas ninguna, se mostrará únicamente
                            REGIÓN LA LIBERTAD. Si seleccionas todas, la
                            selección se limpiará automáticamente.
                        </p>
                    </div>

                    {avisoRutas && (
                        <div className="formulario-padron__aviso-rutas">
                            {avisoRutas}
                        </div>
                    )}

                    {loadingDatos ? (
                        <p className="formulario-padron__cargando">
                            Cargando rutas...
                        </p>
                    ) : rutas.length === 0 ? (
                        <p className="formulario-padron__cargando">
                            No hay rutas turísticas disponibles. Puedes
                            registrar el padrón sin seleccionar rutas.
                        </p>
                    ) : (
                        <div className="formulario-padron__rutas">
                            {rutas.map((ruta) => {
                                const idRuta = Number(ruta.id_ruta_turistica);

                                const seleccionada =
                                    formulario.ids_rutas_turisticas.includes(idRuta);

                                return (
                                    <label
                                        key={idRuta}
                                        className={[
                                            "formulario-padron__ruta",
                                            seleccionada
                                                ? "formulario-padron__ruta--seleccionada"
                                                : ""
                                        ].join(" ")}
                                    >
                                        <input
                                            type="checkbox"
                                            checked={seleccionada}
                                            onChange={(e) =>
                                                cambiarRuta(
                                                    idRuta,
                                                    e.target.checked
                                                )
                                            }
                                        />

                                        <span className="formulario-padron__ruta-check">
                                            {seleccionada ? "✓" : ""}
                                        </span>

                                        <span>{ruta.nombre_ruta}</span>
                                    </label>
                                );
                            })}
                        </div>
                    )}
                </div>

                {/* OBSERVACIONES */}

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

                {/* ACCIONES */}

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

export default FormularioPadronTuristico;
