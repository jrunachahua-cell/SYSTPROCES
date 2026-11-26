
import React, {
    useEffect,
    useRef,
    useState
} from "react";

import {
    FaMapMarkerAlt
} from "react-icons/fa";

import ubicacionService from "../../../services/ubicacionService";
import DatePicker from "../../common/DatePicker";

import "../../../styles/padrones/padronGlobal.css";
import "../../../styles/padrones/formularioPadron.css";

const REGION_SERVICIO = "REGIÓN LA LIBERTAD";

const FORMULARIO_INICIAL = {
    id_empresa: "",
    codigo_nuevo: "",
    codigo_anterior: "",
    numero_autorizacion: "",
    fecha_emision: "",
    id_distrito_origen: "",
    localidad_origen: "",
    id_distrito_destino: "",
    localidad_destino: "",
    observacion: "",
    estado: true
};

// =====================================================
// FUNCIONES AUXILIARES
// =====================================================

function normalizarTexto(valor) {
    return String(valor || "")
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .trim()
        .toUpperCase();
}

function obtenerTextoEmpresa(empresa) {
    return `${empresa.ruc || ""} - ${empresa.razon_social ||
        empresa.nombre_comercial ||
        "Empresa sin razón social"
        }`;
}

function obtenerTextoDistrito(distrito) {
    if (!distrito) return "";

    return `${distrito.nombre_distrito} — ${distrito.nombre_provincia || "La Libertad"
        }`;
}

function obtenerLista(respuesta) {
    return Array.isArray(respuesta)
        ? respuesta
        : respuesta?.data || [];
}

function obtenerEstado(valor) {
    return (
        valor === true ||
        valor === 1 ||
        valor === "1" ||
        valor === "true"
    );
}

// =====================================================
// COMPONENTE
// =====================================================

function FormularioPadronRegular({
    modo,
    padron,
    empresas = [],
    cargando = false,
    procesando = false,
    loadingDatos = false,
    error,
    onGuardar,
    onCancelar
}) {
    const esEdicion = modo
        ? modo === "editar"
        : Boolean(padron);

    const [formulario, setFormulario] = useState({
        ...FORMULARIO_INICIAL
    });

    const [distritos, setDistritos] = useState([]);

    const [cargandoUbicacion, setCargandoUbicacion] = useState(true);
    const [errorUbicacion, setErrorUbicacion] = useState("");
    const [errorLocal, setErrorLocal] = useState("");

    const guardando = Boolean(cargando || procesando);
    const cargandoDatos = Boolean(loadingDatos || cargandoUbicacion);

    // =====================================================
    // AUTOCOMPLETE EMPRESA
    // =====================================================

    const [empresaTexto, setEmpresaTexto] = useState("");
    const [mostrarEmpresas, setMostrarEmpresas] = useState(false);

    const empresaRef = useRef(null);

    // =====================================================
    // AUTOCOMPLETE DISTRITO ORIGEN
    // =====================================================

    const [distritoOrigenTexto, setDistritoOrigenTexto] = useState("");
    const [mostrarDistritosOrigen, setMostrarDistritosOrigen] =
        useState(false);

    const distritoOrigenRef = useRef(null);

    // =====================================================
    // AUTOCOMPLETE DISTRITO DESTINO
    // =====================================================

    const [distritoDestinoTexto, setDistritoDestinoTexto] = useState("");
    const [mostrarDistritosDestino, setMostrarDistritosDestino] =
        useState(false);

    const distritoDestinoRef = useRef(null);

    // =====================================================
    // CARGAR DISTRITOS DE LA LIBERTAD
    // =====================================================

    useEffect(() => {
        let cancelado = false;

        const cargarDistritosLaLibertad = async () => {
            setCargandoUbicacion(true);
            setErrorUbicacion("");

            try {
                const respuestaDepartamentos =
                    await ubicacionService.listarDepartamentos();

                const departamentos = obtenerLista(
                    respuestaDepartamentos
                );

                const laLibertad = departamentos.find(
                    (item) =>
                        normalizarTexto(item.nombre_departamento) ===
                        "LA LIBERTAD"
                );

                if (!laLibertad) {
                    throw new Error(
                        "No se encontró el departamento de La Libertad."
                    );
                }

                const respuestaProvincias =
                    await ubicacionService.listarProvincias(
                        laLibertad.id_departamento
                    );

                const provincias = obtenerLista(
                    respuestaProvincias
                );

                const resultados = await Promise.all(
                    provincias.map(async (provincia) => {
                        const respuesta =
                            await ubicacionService.listarDistritos(
                                provincia.id_provincia
                            );

                        return obtenerLista(respuesta).map(
                            (distrito) => ({
                                ...distrito,
                                id_provincia: provincia.id_provincia,
                                nombre_provincia:
                                    provincia.nombre_provincia
                            })
                        );
                    })
                );

                const todosLosDistritos = resultados
                    .flat()
                    .sort((a, b) =>
                        String(a.nombre_distrito || "").localeCompare(
                            String(b.nombre_distrito || ""),
                            "es"
                        )
                    );

                if (!cancelado) {
                    setDistritos(todosLosDistritos);
                }
            } catch (err) {
                console.error(
                    "Error cargando distritos de La Libertad:",
                    err
                );

                if (!cancelado) {
                    setErrorUbicacion(
                        err.message ||
                        "No se pudieron cargar los distritos de La Libertad."
                    );
                }
            } finally {
                if (!cancelado) {
                    setCargandoUbicacion(false);
                }
            }
        };

        cargarDistritosLaLibertad();

        return () => {
            cancelado = true;
        };
    }, []);

    // =====================================================
    // CARGAR DATOS DEL FORMULARIO
    // =====================================================

    useEffect(() => {
        if (cargandoUbicacion) return;

        if (!esEdicion || !padron) {
            setFormulario({
                ...FORMULARIO_INICIAL
            });

            setEmpresaTexto("");
            setDistritoOrigenTexto("");
            setDistritoDestinoTexto("");

            setMostrarEmpresas(false);
            setMostrarDistritosOrigen(false);
            setMostrarDistritosDestino(false);

            setErrorLocal("");
            return;
        }

        const ruta = padron.ruta || padron;

        const idDistritoOrigen = ruta.id_distrito_origen
            ? String(ruta.id_distrito_origen)
            : "";

        const idDistritoDestino = ruta.id_distrito_destino
            ? String(ruta.id_distrito_destino)
            : "";

        const distritoOrigen = distritos.find(
            (item) =>
                Number(item.id_distrito) ===
                Number(idDistritoOrigen)
        );

        const distritoDestino = distritos.find(
            (item) =>
                Number(item.id_distrito) ===
                Number(idDistritoDestino)
        );

        setFormulario({
            id_empresa: padron.id_empresa
                ? String(padron.id_empresa)
                : "",

            codigo_nuevo: padron.codigo_nuevo || "",
            codigo_anterior: padron.codigo_anterior || "",
            numero_autorizacion:
                padron.numero_autorizacion || "",

            fecha_emision: padron.fecha_emision
                ? String(padron.fecha_emision).slice(0, 10)
                : "",

            id_distrito_origen: idDistritoOrigen,
            localidad_origen: ruta.localidad_origen || "",

            id_distrito_destino: idDistritoDestino,
            localidad_destino: ruta.localidad_destino || "",

            observacion: padron.observacion || "",
            estado: obtenerEstado(padron.estado)
        });

        setDistritoOrigenTexto(
            obtenerTextoDistrito(distritoOrigen)
        );

        setDistritoDestinoTexto(
            obtenerTextoDistrito(distritoDestino)
        );

        setMostrarEmpresas(false);
        setMostrarDistritosOrigen(false);
        setMostrarDistritosDestino(false);

        setErrorLocal("");
    }, [
        esEdicion,
        padron,
        cargandoUbicacion,
        distritos
    ]);

    // =====================================================
    // CARGAR TEXTO DE EMPRESA EN MODO EDICIÓN
    // =====================================================

    useEffect(() => {
        if (!esEdicion || !padron || !empresas.length) {
            return;
        }

        const empresa = empresas.find(
            (item) =>
                Number(item.id_empresa) ===
                Number(padron.id_empresa)
        );

        if (empresa) {
            setEmpresaTexto(
                obtenerTextoEmpresa(empresa)
            );
        }
    }, [esEdicion, padron, empresas]);

    // =====================================================
    // CERRAR SUGERENCIAS AL HACER CLIC FUERA
    // =====================================================

    useEffect(() => {
        const cerrarSugerencias = (event) => {
            if (
                empresaRef.current &&
                !empresaRef.current.contains(event.target)
            ) {
                setMostrarEmpresas(false);
            }

            if (
                distritoOrigenRef.current &&
                !distritoOrigenRef.current.contains(event.target)
            ) {
                setMostrarDistritosOrigen(false);
            }

            if (
                distritoDestinoRef.current &&
                !distritoDestinoRef.current.contains(event.target)
            ) {
                setMostrarDistritosDestino(false);
            }
        };

        document.addEventListener(
            "mousedown",
            cerrarSugerencias
        );

        return () => {
            document.removeEventListener(
                "mousedown",
                cerrarSugerencias
            );
        };
    }, []);

    // =====================================================
    // CAMBIAR CAMPOS
    // =====================================================

    const cambiarCampo = (campo, valor) => {
        setFormulario((actual) => ({
            ...actual,
            [campo]: valor
        }));

        setErrorLocal("");
    };

    // =====================================================
    // AUTOCOMPLETE DE EMPRESA
    // =====================================================

    const empresasFiltradas = empresas.filter((empresa) => {
        const texto = normalizarTexto(empresaTexto);

        if (!texto) return false;

        const contenido = normalizarTexto([
            empresa.ruc,
            empresa.razon_social,
            empresa.nombre_comercial
        ].filter(Boolean).join(" "));

        return contenido.includes(texto);
    }).slice(0, 6);

    const seleccionarEmpresa = (empresa) => {
        setFormulario((actual) => ({
            ...actual,
            id_empresa: String(empresa.id_empresa)
        }));

        setEmpresaTexto(
            obtenerTextoEmpresa(empresa)
        );

        setMostrarEmpresas(false);
        setErrorLocal("");
    };

    const cambiarEmpresaTexto = (valor) => {
        setEmpresaTexto(valor);

        setFormulario((actual) => ({
            ...actual,
            id_empresa: ""
        }));

        setMostrarEmpresas(true);
        setErrorLocal("");
    };

    // =====================================================
    // AUTOCOMPLETE DE DISTRITOS
    // =====================================================

    const filtrarDistritos = (texto) => {
        const busqueda = normalizarTexto(texto);

        if (!busqueda) return [];

        return distritos.filter((distrito) => {
            const contenido = normalizarTexto([
                distrito.nombre_distrito,
                distrito.nombre_provincia
            ].filter(Boolean).join(" "));

            return contenido.includes(busqueda);
        }).slice(0, 6);
    };

    const distritosOrigenFiltrados = filtrarDistritos(
        distritoOrigenTexto
    );

    const distritosDestinoFiltrados = filtrarDistritos(
        distritoDestinoTexto
    );

    // =====================================================
    // SELECCIONAR DISTRITO DE ORIGEN
    // =====================================================

    const seleccionarDistritoOrigen = (distrito) => {
        setFormulario((actual) => ({
            ...actual,
            id_distrito_origen: String(
                distrito.id_distrito
            )
        }));

        setDistritoOrigenTexto(
            obtenerTextoDistrito(distrito)
        );

        setMostrarDistritosOrigen(false);
        setErrorLocal("");
    };

    const cambiarDistritoOrigenTexto = (valor) => {
        setDistritoOrigenTexto(valor);

        setFormulario((actual) => ({
            ...actual,
            id_distrito_origen: ""
        }));

        setMostrarDistritosOrigen(true);
        setErrorLocal("");
    };

    // =====================================================
    // SELECCIONAR DISTRITO DE DESTINO
    // =====================================================

    const seleccionarDistritoDestino = (distrito) => {
        setFormulario((actual) => ({
            ...actual,
            id_distrito_destino: String(
                distrito.id_distrito
            )
        }));

        setDistritoDestinoTexto(
            obtenerTextoDistrito(distrito)
        );

        setMostrarDistritosDestino(false);
        setErrorLocal("");
    };

    const cambiarDistritoDestinoTexto = (valor) => {
        setDistritoDestinoTexto(valor);

        setFormulario((actual) => ({
            ...actual,
            id_distrito_destino: ""
        }));

        setMostrarDistritosDestino(true);
        setErrorLocal("");
    };

    // =====================================================
    // VALIDAR Y ENVIAR
    // =====================================================

    const enviarFormulario = async (e) => {
        e.preventDefault();
        setErrorLocal("");

        if (!esEdicion && !formulario.id_empresa) {
            setErrorLocal(
                "Debe seleccionar una empresa de la lista de sugerencias."
            );
            return;
        }

        if (!formulario.codigo_nuevo.trim()) {
            setErrorLocal(
                "Debe ingresar el código nuevo."
            );
            return;
        }

        if (!formulario.numero_autorizacion.trim()) {
            setErrorLocal(
                "Debe ingresar el número de autorización."
            );
            return;
        }

        if (!formulario.fecha_emision) {
            setErrorLocal(
                "Debe ingresar la fecha de emisión."
            );
            return;
        }

        if (!formulario.id_distrito_origen) {
            setErrorLocal(
                "Debe seleccionar un distrito de origen de las sugerencias."
            );
            return;
        }

        if (!formulario.id_distrito_destino) {
            setErrorLocal(
                "Debe seleccionar un distrito de destino de las sugerencias."
            );
            return;
        }

        if (
            formulario.id_distrito_origen ===
            formulario.id_distrito_destino
        ) {
            setErrorLocal(
                "El distrito de origen y destino no pueden ser iguales."
            );
            return;
        }

        const datos = {
            codigo_nuevo:
                formulario.codigo_nuevo.trim().toUpperCase(),

            codigo_anterior:
                formulario.codigo_anterior.trim() || null,

            numero_autorizacion:
                formulario.numero_autorizacion.trim(),

            fecha_emision: formulario.fecha_emision,

            id_distrito_origen: Number(
                formulario.id_distrito_origen
            ),

            localidad_origen:
                formulario.localidad_origen.trim() || null,

            id_distrito_destino: Number(
                formulario.id_distrito_destino
            ),

            localidad_destino:
                formulario.localidad_destino.trim() || null,

            observacion:
                formulario.observacion.trim() || null,

            ...(esEdicion && {
                estado: formulario.estado
            })
        };

        // La empresa solo se selecciona al crear.
        if (!esEdicion) {
            datos.id_empresa = Number(
                formulario.id_empresa
            );
        }

        try {
            await onGuardar?.(datos);
        } catch {
            // El hook o la página muestran el error.
        }
    };

    // =====================================================
    // RENDERIZADO
    // =====================================================

    return (
        <section className="formulario-padron">

            {/* ENCABEZADO */}

            <div className="formulario-padron__encabezado">
                <div>
                    <span className="formulario-padron__sobretitulo">
                        {esEdicion
                            ? "ACTUALIZACIÓN"
                            : "NUEVO REGISTRO"}
                    </span>

                    <h2>
                        {esEdicion
                            ? "Actualizar padrón Regular"
                            : "Registrar padrón Regular"}
                    </h2>

                    <p>
                        Completa la información de la empresa y su
                        ruta autorizada.
                    </p>
                </div>

                <button
                    type="button"
                    className="formulario-padron__cerrar"
                    onClick={onCancelar}
                    disabled={guardando}
                >
                    ×
                </button>
            </div>

            {/* MENSAJES */}

            {(error || errorLocal || errorUbicacion) && (
                <div className="formulario-padron__error">
                    {errorLocal || errorUbicacion || error}
                </div>
            )}

            <form onSubmit={enviarFormulario}>

                {/* INFORMACIÓN DEL PADRÓN */}

                <div className="formulario-padron__seccion">
                    <h3>Información del padrón</h3>

                    <div className="formulario-padron__grid">

                        {/* CÓDIGO NUEVO */}

                        <label>
                            <span className="formulario-padron__label-text">
                                Código nuevo
                            </span>

                            <input
                                type="text"
                                maxLength={50}
                                value={formulario.codigo_nuevo}
                                onChange={(e) =>
                                    cambiarCampo(
                                        "codigo_nuevo",
                                        e.target.value
                                    )
                                }
                                placeholder="Ej. REG-001"
                                disabled={guardando}
                                required
                            />
                        </label>

                        {/* CÓDIGO ANTERIOR */}

                        <label>
                            <span className="formulario-padron__label-text">
                                Código anterior
                            </span>

                            <input
                                type="text"
                                maxLength={50}
                                value={formulario.codigo_anterior}
                                onChange={(e) =>
                                    cambiarCampo(
                                        "codigo_anterior",
                                        e.target.value
                                    )
                                }
                                placeholder="Código anterior (opcional)"
                                disabled={guardando}
                            />
                        </label>

                        {/* AUTOCOMPLETE EMPRESA */}

                        {!esEdicion && (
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
                                                cambiarEmpresaTexto(
                                                    e.target.value
                                                )
                                            }
                                            onFocus={() => {
                                                if (empresaTexto.trim()) {
                                                    setMostrarEmpresas(true);
                                                }
                                            }}
                                            placeholder="Buscar por RUC o razón social..."
                                            autoComplete="off"
                                            disabled={guardando}
                                            required
                                        />

                                        <span className="formulario-padron__empresa-icono">
                                            ⌕
                                        </span>
                                    </div>

                                    {mostrarEmpresas && (
                                        <div className="formulario-padron__empresa-sugerencias">
                                            {empresasFiltradas.length > 0 ? (
                                                empresasFiltradas.map(
                                                    (empresa) => (
                                                        <button
                                                            type="button"
                                                            key={empresa.id_empresa}
                                                            className="formulario-padron__empresa-sugerencia"
                                                            onClick={() =>
                                                                seleccionarEmpresa(
                                                                    empresa
                                                                )
                                                            }
                                                        >
                                                            <strong>
                                                                {empresa.razon_social ||
                                                                    empresa.nombre_comercial ||
                                                                    "Empresa sin razón social"}
                                                            </strong>

                                                            <span>
                                                                RUC:{" "}
                                                                {empresa.ruc ||
                                                                    "No registrado"}
                                                            </span>
                                                        </button>
                                                    )
                                                )
                                            ) : (
                                                <div className="formulario-padron__empresa-sin-resultados">
                                                    No se encontraron empresas
                                                    con ese texto.
                                                </div>
                                            )}
                                        </div>
                                    )}
                                </div>
                            </label>
                        )}
                    </div>
                </div>

                {/* ÁMBITO DEL SERVICIO */}

                <div className="formulario-padron__seccion">
                    <h3>Ámbito del servicio</h3>

                    <div className="formulario-padron__region">
                        <div className="formulario-padron__region-icono">
                            <FaMapMarkerAlt />
                        </div>

                        <div>
                            <span>DEPARTAMENTO</span>

                            <strong>{REGION_SERVICIO}</strong>

                            <p>
                                Los distritos de origen y destino deben
                                pertenecer a esta región.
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
                                maxLength={100}
                                value={formulario.numero_autorizacion}
                                onChange={(e) =>
                                    cambiarCampo(
                                        "numero_autorizacion",
                                        e.target.value
                                    )
                                }
                                placeholder="Ingrese número de autorización"
                                disabled={guardando}
                                required
                            />
                        </label>

                        {/* FECHA DE EMISIÓN */}

                        <div className="formulario-padron__campo-fecha">
                            <DatePicker
                                name="fecha_emision_regular"
                                label="Fecha de emisión"
                                value={formulario.fecha_emision}
                                onChange={(valor) =>
                                    cambiarCampo(
                                        "fecha_emision",
                                        valor
                                    )
                                }
                                placeholder="Seleccione fecha de emisión"
                                required
                                disabled={guardando}
                            />
                        </div>

                        {/* ESTADO: SOLO EN EDICIÓN */}

                        {esEdicion && (
                            <label>
                                <span className="formulario-padron__label-text">
                                    Estado del padrón
                                </span>

                                <select
                                    value={
                                        formulario.estado
                                            ? "true"
                                            : "false"
                                    }
                                    onChange={(e) =>
                                        cambiarCampo(
                                            "estado",
                                            e.target.value === "true"
                                        )
                                    }
                                    disabled={guardando}
                                >
                                    <option value="true">
                                        Activo
                                    </option>

                                    <option value="false">
                                        Inactivo
                                    </option>
                                </select>
                            </label>
                        )}
                    </div>
                </div>

                {/* RUTA AUTORIZADA */}

                <div className="formulario-padron__seccion">
                    <div className="formulario-padron__titulo-rutas">
                        <div>
                            <h3>Ruta autorizada</h3>

                            <p>
                                Escribe y selecciona los distritos de origen
                                y destino. La provincia se identifica
                                automáticamente.
                            </p>
                        </div>
                    </div>

                    {cargandoDatos ? (
                        <p className="formulario-padron__cargando">
                            Cargando distritos de La Libertad...
                        </p>
                    ) : errorUbicacion ? (
                        <p className="formulario-padron__cargando">
                            No se pudieron cargar los distritos.
                        </p>
                    ) : distritos.length === 0 ? (
                        <p className="formulario-padron__cargando">
                            No hay distritos disponibles para seleccionar.
                        </p>
                    ) : (
                        <>
                            {/* ORIGEN */}

                            <div className="formulario-padron__grid">

                                <label>
                                    <span className="formulario-padron__label-text">
                                        Distrito de origen
                                    </span>

                                    <div
                                        className="formulario-padron__empresa-contenedor"
                                        ref={distritoOrigenRef}
                                    >
                                        <div className="formulario-padron__empresa-input-contenedor">
                                            <input
                                                type="text"
                                                className="formulario-padron__empresa-input"
                                                value={distritoOrigenTexto}
                                                onChange={(e) =>
                                                    cambiarDistritoOrigenTexto(
                                                        e.target.value
                                                    )
                                                }
                                                onFocus={() => {
                                                    if (
                                                        distritoOrigenTexto.trim()
                                                    ) {
                                                        setMostrarDistritosOrigen(
                                                            true
                                                        );
                                                    }
                                                }}
                                                placeholder="Buscar distrito de origen..."
                                                autoComplete="off"
                                                disabled={guardando}
                                                required
                                            />

                                            <span className="formulario-padron__empresa-icono">
                                                ⌕
                                            </span>
                                        </div>

                                        {mostrarDistritosOrigen && (
                                            <div className="formulario-padron__empresa-sugerencias">
                                                {distritosOrigenFiltrados.length > 0 ? (
                                                    distritosOrigenFiltrados.map(
                                                        (distrito) => (
                                                            <button
                                                                type="button"
                                                                key={distrito.id_distrito}
                                                                className="formulario-padron__empresa-sugerencia"
                                                                onClick={() =>
                                                                    seleccionarDistritoOrigen(
                                                                        distrito
                                                                    )
                                                                }
                                                            >
                                                                <strong>
                                                                    {distrito.nombre_distrito}
                                                                </strong>

                                                                <span>
                                                                    Provincia:{" "}
                                                                    {distrito.nombre_provincia}
                                                                </span>
                                                            </button>
                                                        )
                                                    )
                                                ) : (
                                                    <div className="formulario-padron__empresa-sin-resultados">
                                                        No se encontraron
                                                        distritos con ese texto.
                                                    </div>
                                                )}
                                            </div>
                                        )}
                                    </div>
                                </label>

                                <label>
                                    <span className="formulario-padron__label-text">
                                        Localidad de origen
                                    </span>

                                    <input
                                        type="text"
                                        maxLength={150}
                                        value={formulario.localidad_origen}
                                        onChange={(e) =>
                                            cambiarCampo(
                                                "localidad_origen",
                                                e.target.value
                                            )
                                        }
                                        placeholder="Localidad de origen (opcional)"
                                        disabled={guardando}
                                    />
                                </label>
                            </div>

                            {/* DESTINO */}

                            <div className="formulario-padron__grid">

                                <label>
                                    <span className="formulario-padron__label-text">
                                        Distrito de destino
                                    </span>

                                    <div
                                        className="formulario-padron__empresa-contenedor"
                                        ref={distritoDestinoRef}
                                    >
                                        <div className="formulario-padron__empresa-input-contenedor">
                                            <input
                                                type="text"
                                                className="formulario-padron__empresa-input"
                                                value={distritoDestinoTexto}
                                                onChange={(e) =>
                                                    cambiarDistritoDestinoTexto(
                                                        e.target.value
                                                    )
                                                }
                                                onFocus={() => {
                                                    if (
                                                        distritoDestinoTexto.trim()
                                                    ) {
                                                        setMostrarDistritosDestino(
                                                            true
                                                        );
                                                    }
                                                }}
                                                placeholder="Buscar distrito de destino..."
                                                autoComplete="off"
                                                disabled={guardando}
                                                required
                                            />

                                            <span className="formulario-padron__empresa-icono">
                                                ⌕
                                            </span>
                                        </div>

                                        {mostrarDistritosDestino && (
                                            <div className="formulario-padron__empresa-sugerencias">
                                                {distritosDestinoFiltrados.length > 0 ? (
                                                    distritosDestinoFiltrados.map(
                                                        (distrito) => (
                                                            <button
                                                                type="button"
                                                                key={distrito.id_distrito}
                                                                className="formulario-padron__empresa-sugerencia"
                                                                onClick={() =>
                                                                    seleccionarDistritoDestino(
                                                                        distrito
                                                                    )
                                                                }
                                                            >
                                                                <strong>
                                                                    {distrito.nombre_distrito}
                                                                </strong>

                                                                <span>
                                                                    Provincia:{" "}
                                                                    {distrito.nombre_provincia}
                                                                </span>
                                                            </button>
                                                        )
                                                    )
                                                ) : (
                                                    <div className="formulario-padron__empresa-sin-resultados">
                                                        No se encontraron
                                                        distritos con ese texto.
                                                    </div>
                                                )}
                                            </div>
                                        )}
                                    </div>
                                </label>

                                <label>
                                    <span className="formulario-padron__label-text">
                                        Localidad de destino
                                    </span>

                                    <input
                                        type="text"
                                        maxLength={150}
                                        value={formulario.localidad_destino}
                                        onChange={(e) =>
                                            cambiarCampo(
                                                "localidad_destino",
                                                e.target.value
                                            )
                                        }
                                        placeholder="Localidad de destino (opcional)"
                                        disabled={guardando}
                                    />
                                </label>
                            </div>
                        </>
                    )}
                </div>

                {/* OBSERVACIONES */}

                <div className="formulario-padron__seccion">
                    <h3>Observaciones</h3>

                    <label>
                        <span className="formulario-padron__label-text">
                            Observación
                        </span>

                        <textarea
                            rows={3}
                            maxLength={1000}
                            value={formulario.observacion}
                            onChange={(e) =>
                                cambiarCampo(
                                    "observacion",
                                    e.target.value
                                )
                            }
                            placeholder="Información adicional (opcional)"
                            disabled={guardando}
                        />
                    </label>
                </div>

                {/* ACCIONES */}

                <div className="formulario-padron__acciones">
                    <button
                        type="button"
                        className="formulario-padron__cancelar"
                        onClick={onCancelar}
                        disabled={guardando}
                    >
                        Cancelar
                    </button>

                    <button
                        type="submit"
                        className="formulario-padron__guardar"
                        disabled={guardando || cargandoDatos}
                    >
                        {guardando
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

export default FormularioPadronRegular;
