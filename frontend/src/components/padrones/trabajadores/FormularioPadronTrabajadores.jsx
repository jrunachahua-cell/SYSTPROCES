
import React, { useEffect, useState } from "react";

import ubicacionService from "../../../services/ubicacionService";
import "../../../styles/padrones/padronGlobal.css";
import "../../../styles/padrones/formularioPadron.css";

const FORMULARIO_INICIAL = {
    codigo_nuevo: "",
    codigo_anterior: "",
    id_empresa: "",
    numero_autorizacion: "",
    fecha_emision: "",
    observacion: "",
    estado: true,
    puntos: []
};

function obtenerLista(respuesta) {
    if (Array.isArray(respuesta)) return respuesta;
    if (Array.isArray(respuesta?.data)) return respuesta.data;
    if (Array.isArray(respuesta?.items)) return respuesta.items;
    if (Array.isArray(respuesta?.resultados)) return respuesta.resultados;
    return [];
}

function obtenerValor(objeto, propiedades) {
    for (const propiedad of propiedades) {
        if (
            objeto?.[propiedad] !== undefined &&
            objeto?.[propiedad] !== null
        ) {
            return objeto[propiedad];
        }
    }

    return "";
}

function obtenerIdDistrito(punto) {
    return Number(
        punto?.id_distrito ??
        punto?.IdDistrito ??
        ""
    );
}

function obtenerTipoPunto(tipo) {
    return String(tipo || "ORIGEN").trim().toUpperCase();
}

function formatearFechaParaInput(fecha) {
    if (!fecha) return "";

    const texto = String(fecha);
    return texto.length >= 10 ? texto.slice(0, 10) : texto;
}
function estaActivo(estado) {
    const valor = String(estado ?? "").trim().toUpperCase();

    return (
        estado === true ||
        estado === 1 ||
        estado === "1" ||
        valor === "ACTIVO" ||
        valor === "VIGENTE"
    );
}
function normalizarTexto(valor) {
    return String(valor || "")
        .trim()
        .toLocaleUpperCase("es-PE")
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "");
}

function crearPunto(tipo = "ORIGEN", orden = 1) {
    return {
        tipo_punto: tipo,
        id_distrito: "",
        distrito_busqueda: "",
        localidad: "",
        orden_punto: orden
    };
}

function obtenerNombreDistrito(distrito) {
    return obtenerValor(distrito, [
        "nombre_distrito",
        "distrito",
        "nombre",
        "NombreDistrito"
    ]);
}

function obtenerNombreProvincia(provincia) {
    return obtenerValor(provincia, [
        "nombre_provincia",
        "provincia",
        "nombre",
        "NombreProvincia"
    ]);
}

// Renumera independientemente ORIGEN y DESTINO.
function renumerarPuntos(puntos) {
    const contadores = {
        ORIGEN: 0,
        DESTINO: 0
    };

    return puntos.map((punto) => {
        const tipo = punto.tipo_punto;

        contadores[tipo] += 1;

        return {
            ...punto,
            orden_punto: contadores[tipo]
        };
    });
}

function FormularioPadronTrabajadores({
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
    const [formulario, setFormulario] = useState(FORMULARIO_INICIAL);
    const [distritos, setDistritos] = useState([]);
    const [cargandoDistritos, setCargandoDistritos] = useState(false);
    const [errorLocal, setErrorLocal] = useState("");
    const [distritoActivo, setDistritoActivo] = useState(null);

    const esEdicion = modo === "editar";

    // =====================================================
    // CARGAR DISTRITOS DE LA LIBERTAD
    // =====================================================

    useEffect(() => {
        let componenteActivo = true;

        const cargarDistritos = async () => {
            setCargandoDistritos(true);
            setErrorLocal("");

            try {
                const respuestaDepartamentos =
                    await ubicacionService.listarDepartamentos();

                const departamentos = obtenerLista(respuestaDepartamentos);

                const departamentoLibertad = departamentos.find((item) => {
                    const nombre = normalizarTexto(
                        obtenerValor(item, [
                            "nombre_departamento",
                            "departamento",
                            "nombre",
                            "NombreDepartamento"
                        ])
                    );

                    return nombre.includes("LA LIBERTAD");
                });

                if (!departamentoLibertad) {
                    throw new Error(
                        "No se encontró el departamento de La Libertad."
                    );
                }

                const idDepartamento = Number(
                    obtenerValor(departamentoLibertad, [
                        "id_departamento",
                        "IdDepartamento",
                        "id"
                    ])
                );

                if (!idDepartamento) {
                    throw new Error(
                        "No se pudo identificar el departamento de La Libertad."
                    );
                }

                const respuestaProvincias =
                    await ubicacionService.listarProvincias(idDepartamento);

                const provincias = obtenerLista(respuestaProvincias);
                const distritosEncontrados = [];

                for (const provincia of provincias) {
                    const idProvincia = Number(
                        obtenerValor(provincia, [
                            "id_provincia",
                            "IdProvincia",
                            "id"
                        ])
                    );

                    if (!idProvincia) continue;

                    const respuestaDistritos =
                        await ubicacionService.listarDistritos(idProvincia);

                    const listaDistritos = obtenerLista(respuestaDistritos);

                    listaDistritos.forEach((distrito) => {
                        const idDistrito = Number(
                            obtenerValor(distrito, [
                                "id_distrito",
                                "IdDistrito",
                                "id"
                            ])
                        );

                        if (!idDistrito) return;

                        distritosEncontrados.push({
                            id_distrito: idDistrito,
                            nombre_distrito: obtenerNombreDistrito(distrito),
                            nombre_provincia: obtenerNombreProvincia(provincia),
                            nombre_departamento: "LA LIBERTAD"
                        });
                    });
                }

                if (componenteActivo) {
                    setDistritos(distritosEncontrados);
                }
            } catch (err) {
                if (componenteActivo) {
                    setErrorLocal(
                        err.message ||
                        "No se pudieron cargar los distritos de La Libertad."
                    );
                }
            } finally {
                if (componenteActivo) {
                    setCargandoDistritos(false);
                }
            }
        };

        cargarDistritos();

        return () => {
            componenteActivo = false;
        };
    }, []);

    // =====================================================
    // CARGAR DATOS PARA EDICIÓN
    // =====================================================

    useEffect(() => {
        if (esEdicion && padron) {
            const puntosOriginales = (
                Array.isArray(padron.puntos) ? padron.puntos : []
            )
                .map((punto) => ({
                    tipo_punto: obtenerTipoPunto(punto.tipo_punto),
                    id_distrito: String(obtenerIdDistrito(punto) || ""),
                    distrito_busqueda: punto.distrito || "",
                    localidad: punto.localidad || "",
                    orden_punto: Number(punto.orden_punto) || 1
                }))
                .sort((a, b) => {
                    if (a.tipo_punto !== b.tipo_punto) {
                        return a.tipo_punto === "ORIGEN" ? -1 : 1;
                    }

                    return a.orden_punto - b.orden_punto;
                });

            const puntos = renumerarPuntos(puntosOriginales);

            setFormulario({
                codigo_nuevo: padron.codigo_nuevo || "",
                codigo_anterior: padron.codigo_anterior || "",
                id_empresa: String(padron.id_empresa || ""),
                numero_autorizacion: padron.numero_autorizacion || "",
                fecha_emision: formatearFechaParaInput(
                    padron.fecha_emision
                ),
                observacion: padron.observacion || "",
                estado: estaActivo(padron.estado),
                puntos
            });
        } else {
            setFormulario({
                ...FORMULARIO_INICIAL,
                puntos: [
                    crearPunto("ORIGEN", 1),
                    crearPunto("DESTINO", 1)
                ]
            });
        }

        setDistritoActivo(null);
        setErrorLocal("");
    }, [modo, padron]);

    // =====================================================
    // CAMPOS GENERALES
    // =====================================================

    const cambiarCampo = (campo, valor) => {
        setFormulario((actual) => ({
            ...actual,
            [campo]: valor
        }));
    };

    // =====================================================
    // DISTRITOS
    // =====================================================

    const obtenerEtiquetaDistrito = (distrito) => {
        if (!distrito) return "";

        return [
            distrito.nombre_distrito,
            distrito.nombre_provincia
        ].filter(Boolean).join(" - ");
    };

    const obtenerDistritoPorId = (idDistrito) => {
        return distritos.find(
            (distrito) =>
                Number(distrito.id_distrito) === Number(idDistrito)
        );
    };

    const obtenerDistritosFiltrados = (texto) => {
        const busqueda = normalizarTexto(texto);

        if (!busqueda) return distritos;

        return distritos.filter((distrito) => {
            return normalizarTexto(
                obtenerEtiquetaDistrito(distrito)
            ).includes(busqueda);
        });
    };

    const cambiarBusquedaDistrito = (indice, valor) => {
        const texto = normalizarTexto(valor);

        const distritoSeleccionado = distritos.find((distrito) => {
            return normalizarTexto(
                obtenerEtiquetaDistrito(distrito)
            ) === texto;
        });

        setFormulario((actual) => ({
            ...actual,
            puntos: actual.puntos.map((punto, i) => {
                if (i !== indice) return punto;

                return {
                    ...punto,
                    distrito_busqueda: valor,
                    id_distrito: distritoSeleccionado
                        ? String(distritoSeleccionado.id_distrito)
                        : ""
                };
            })
        }));
    };

    const seleccionarDistrito = (indice, distrito) => {
        setFormulario((actual) => ({
            ...actual,
            puntos: actual.puntos.map((punto, i) => {
                if (i !== indice) return punto;

                return {
                    ...punto,
                    id_distrito: String(distrito.id_distrito),
                    distrito_busqueda: obtenerEtiquetaDistrito(distrito)
                };
            })
        }));

        setDistritoActivo(null);
    };

    const limpiarDistrito = (indice) => {
        setFormulario((actual) => ({
            ...actual,
            puntos: actual.puntos.map((punto, i) => {
                if (i !== indice) return punto;

                return {
                    ...punto,
                    id_distrito: "",
                    distrito_busqueda: ""
                };
            })
        }));
    };

    // =====================================================
    // PUNTOS DE ORIGEN Y DESTINO
    // =====================================================

    const cambiarPunto = (indice, campo, valor) => {
        setFormulario((actual) => ({
            ...actual,
            puntos: actual.puntos.map((punto, i) =>
                i === indice
                    ? { ...punto, [campo]: valor }
                    : punto
            )
        }));
    };

    const agregarPunto = (tipo) => {
        setFormulario((actual) => {
            const cantidadTipo = actual.puntos.filter(
                (punto) => punto.tipo_punto === tipo
            ).length;

            const puntos = [
                ...actual.puntos,
                crearPunto(tipo, cantidadTipo + 1)
            ];

            return {
                ...actual,
                puntos: renumerarPuntos(puntos)
            };
        });
    };

    const eliminarPunto = (indice) => {
        setFormulario((actual) => {
            const puntosRestantes = actual.puntos.filter(
                (_, i) => i !== indice
            );

            return {
                ...actual,
                puntos: renumerarPuntos(puntosRestantes)
            };
        });

        setDistritoActivo(null);
    };

    // =====================================================
    // VALIDACIÓN Y ENVÍO
    // =====================================================

    const enviarFormulario = async (e) => {
        e.preventDefault();
        setErrorLocal("");

        if (!formulario.codigo_nuevo.trim()) {
            setErrorLocal("Debe ingresar el código nuevo.");
            return;
        }

        if (!esEdicion && !formulario.id_empresa) {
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

        const puntos = formulario.puntos || [];

        const origenes = puntos.filter(
            (punto) => punto.tipo_punto === "ORIGEN"
        );

        const destinos = puntos.filter(
            (punto) => punto.tipo_punto === "DESTINO"
        );

        if (origenes.length === 0 || destinos.length === 0) {
            setErrorLocal(
                "Debe registrar al menos un punto de origen y uno de destino."
            );
            return;
        }

        for (let i = 0; i < puntos.length; i++) {
            const punto = puntos[i];

            if (!Number(punto.id_distrito)) {
                setErrorLocal(
                    `Debe buscar y seleccionar un distrito válido para el punto ${i + 1}.`
                );
                return;
            }
        }

        // El orden se genera automáticamente.
        const puntosOrdenados = renumerarPuntos(puntos);

        const datos = {
            codigo_nuevo: formulario.codigo_nuevo.trim(),
            codigo_anterior:
                formulario.codigo_anterior.trim() || null,
            numero_autorizacion:
                formulario.numero_autorizacion.trim(),
            fecha_emision: formulario.fecha_emision,
            observacion: formulario.observacion.trim() || null,

            puntos: puntosOrdenados.map((punto) => ({
                tipo_punto: punto.tipo_punto,
                id_distrito: Number(punto.id_distrito),
                localidad: punto.localidad.trim() || null,
                orden_punto: Number(punto.orden_punto)
            }))
        };

        // La empresa solo se envía al crear.
        if (!esEdicion) {
            datos.id_empresa = Number(formulario.id_empresa);
        }

        // El estado solo se envía al editar.
        if (esEdicion) {
            datos.estado = formulario.estado;
        }

        try {
            await onGuardar(datos);
        } catch {
            // El componente padre administra el error del guardado.
        }
    };

    // =====================================================
    // RENDER DE PUNTOS
    // =====================================================

    const renderPuntos = (tipo) => {
        const puntosTipo = formulario.puntos
            .map((punto, indice) => ({
                ...punto,
                indice
            }))
            .filter((punto) => punto.tipo_punto === tipo);

        const esOrigen = tipo === "ORIGEN";

        return (
            <div className="formulario-padron__seccion">
                <div className="formulario-padron__titulo-rutas">
                    <div>
                        <h3>
                            {esOrigen
                                ? "Puntos de origen"
                                : "Puntos de destino"}
                        </h3>

                        <p>
                            {esOrigen
                                ? "Registra los lugares desde donde inicia el servicio."
                                : "Registra los lugares hacia donde se dirige el servicio."}
                        </p>
                    </div>

                    <span>
                        {puntosTipo.length} registrados
                    </span>
                </div>

                <div className="formulario-padron__puntos">
                    {puntosTipo.map((punto, posicion) => {
                        const distritoSeleccionado =
                            obtenerDistritoPorId(punto.id_distrito);

                        const valorBusqueda =
                            punto.distrito_busqueda ||
                            obtenerEtiquetaDistrito(distritoSeleccionado);

                        const resultados = obtenerDistritosFiltrados(
                            valorBusqueda
                        );

                        const mostrarResultados =
                            distritoActivo === punto.indice;

                        return (
                            <div
                                key={`${tipo}-${punto.indice}`}
                                className="formulario-padron__punto"
                            >
                                {/* CABECERA DEL PUNTO */}
                                <div
                                    style={{
                                        display: "flex",
                                        alignItems: "center",
                                        justifyContent: "space-between",
                                        gap: "12px",
                                        marginBottom: "15px"
                                    }}
                                >
                                    <div
                                        style={{
                                            display: "flex",
                                            alignItems: "center",
                                            gap: "10px"
                                        }}
                                    >
                                        <span
                                            style={{
                                                display: "flex",
                                                alignItems: "center",
                                                justifyContent: "center",
                                                width: "30px",
                                                height: "30px",
                                                flexShrink: 0,
                                                borderRadius: "8px",
                                                background: esOrigen
                                                    ? "#eaf3ff"
                                                    : "#eaf8f0",
                                                color: esOrigen
                                                    ? "#1769d2"
                                                    : "#16834a",
                                                fontSize: "12px",
                                                fontWeight: 800
                                            }}
                                        >
                                            {posicion + 1}
                                        </span>

                                        <strong
                                            style={{
                                                color: "#243247",
                                                fontSize: "12px",
                                                fontWeight: 800
                                            }}
                                        >
                                            Punto de {esOrigen ? "origen" : "destino"} {posicion + 1}
                                        </strong>
                                    </div>

                                    <button
                                        type="button"
                                        onClick={() => eliminarPunto(punto.indice)}
                                        disabled={procesando}
                                        title="Eliminar punto"
                                        style={{
                                            border: "1px solid #fecaca",
                                            borderRadius: "7px",
                                            padding: "7px 11px",
                                            background: "#fff5f5",
                                            color: "#c93636",
                                            fontSize: "11px",
                                            fontWeight: 700,
                                            whiteSpace: "nowrap"
                                        }}
                                    >
                                        Eliminar
                                    </button>
                                </div>

                                {/* CAMPOS DEL PUNTO */}
                                <div
                                    className="formulario-padron__grid"
                                    style={{
                                        gridTemplateColumns:
                                            "minmax(0, 1.3fr) minmax(0, 1.3fr) minmax(100px, 0.5fr)",
                                        alignItems: "start"
                                    }}
                                >
                                    {/* DISTRITO */}
                                    <div className="formulario-padron__campo-distrito">
                                        <label>
                                            <span className="formulario-padron__label-text">
                                                Buscar distrito
                                            </span>
                                        </label>

                                        <div className="formulario-padron__distrito-buscador">
                                            <input
                                                type="text"
                                                value={valorBusqueda}
                                                onChange={(e) =>
                                                    cambiarBusquedaDistrito(
                                                        punto.indice,
                                                        e.target.value
                                                    )
                                                }
                                                onFocus={() =>
                                                    setDistritoActivo(punto.indice)
                                                }
                                                onBlur={() =>
                                                    setDistritoActivo(null)
                                                }
                                                placeholder="Escribe el nombre del distrito..."
                                                autoComplete="off"
                                                disabled={procesando}
                                            />

                                            {valorBusqueda && (
                                                <button
                                                    type="button"
                                                    onMouseDown={(e) => e.preventDefault()}
                                                    onClick={() =>
                                                        limpiarDistrito(punto.indice)
                                                    }
                                                    title="Limpiar distrito"
                                                >
                                                    ×
                                                </button>
                                            )}
                                        </div>

                                        {mostrarResultados && (
                                            <div className="formulario-padron__distrito-resultados">
                                                {resultados.length > 0 ? (
                                                    resultados.map((distrito) => (
                                                        <button
                                                            key={distrito.id_distrito}
                                                            type="button"
                                                            className="formulario-padron__distrito-opcion"
                                                            onMouseDown={(e) => e.preventDefault()}
                                                            onClick={() =>
                                                                seleccionarDistrito(
                                                                    punto.indice,
                                                                    distrito
                                                                )
                                                            }
                                                        >
                                                            <strong>
                                                                {distrito.nombre_distrito}
                                                            </strong>

                                                            <small>
                                                                {distrito.nombre_provincia} - La Libertad
                                                            </small>
                                                        </button>
                                                    ))
                                                ) : (
                                                    <p className="formulario-padron__distrito-vacio">
                                                        No se encontraron distritos.
                                                    </p>
                                                )}
                                            </div>
                                        )}

                                        {punto.id_distrito && (
                                            <small
                                                style={{
                                                    color: "#16834a",
                                                    fontSize: "10px",
                                                    marginTop: "4px"
                                                }}
                                            >
                                                Distrito seleccionado correctamente.
                                            </small>
                                        )}
                                    </div>

                                    {/* LOCALIDAD */}
                                    <label>
                                        <span className="formulario-padron__label-text formulario-padron__label-text--opcional">
                                            Localidad (opcional)
                                        </span>

                                        <input
                                            type="text"
                                            maxLength={150}
                                            value={punto.localidad}
                                            onChange={(e) =>
                                                cambiarPunto(
                                                    punto.indice,
                                                    "localidad",
                                                    e.target.value
                                                )
                                            }
                                            placeholder="Ej. Plaza de Armas"
                                            disabled={procesando}
                                        />
                                    </label>

                                    {/* ORDEN AUTOMÁTICO */}
                                    <label>
                                        <span className="formulario-padron__label-text formulario-padron__label-text--opcional">
                                            Orden
                                        </span>

                                        <input
                                            type="number"
                                            value={punto.orden_punto}
                                            readOnly
                                            title="El orden se asigna automáticamente."
                                            style={{
                                                background: "#f1f5f9",
                                                color: "#64748b",
                                                fontWeight: 700,
                                                cursor: "default"
                                            }}
                                        />
                                    </label>
                                </div>
                            </div>
                        );
                    })}
                </div>

                {/* AGREGAR PUNTO */}
                <button
                    type="button"
                    className="formulario-padron__ruta"
                    onClick={() => agregarPunto(tipo)}
                    disabled={procesando || cargandoDistritos}
                >
                    + Agregar punto de {esOrigen ? "origen" : "destino"}
                </button>
            </div>
        );
    };

    // =====================================================
    // RENDER PRINCIPAL
    // =====================================================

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
                            ? "Actualizar padrón de trabajadores"
                            : "Registrar padrón de trabajadores"}
                    </h2>

                    <p>
                        {esEdicion
                            ? "Modifica la información y los puntos del padrón seleccionado."
                            : "Completa los datos de la empresa, autorización y puntos del servicio."}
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
            {(error || errorLocal) && (
                <div className="formulario-padron__error">
                    {errorLocal || error}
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
                                placeholder="Ej. TRA-001"
                                required
                                disabled={procesando}
                            />
                        </label>

                        <label>
                            <span className="formulario-padron__label-text formulario-padron__label-text--opcional">
                                Código anterior
                            </span>

                            <input
                                type="text"
                                maxLength={20}
                                value={formulario.codigo_anterior}
                                onChange={(e) =>
                                    cambiarCampo("codigo_anterior", e.target.value)
                                }
                                placeholder="Código anterior (opcional)"
                                disabled={procesando}
                            />
                        </label>

                        {!esEdicion ? (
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
                                    disabled={procesando}
                                >
                                    <option value="">
                                        Seleccione empresa
                                    </option>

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
                        ) : (
                            <label>
                                <span className="formulario-padron__label-text">
                                    Empresa
                                </span>

                                <input
                                    type="text"
                                    value={padron?.razon_social || ""}
                                    disabled
                                />
                            </label>
                        )}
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
                                disabled={procesando}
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
                                    cambiarCampo(
                                        "fecha_emision",
                                        e.target.value
                                    )
                                }
                                required
                                disabled={procesando}
                            />
                        </label>
                        {/* ESTADO DEL PADRÓN: SOLO EDICIÓN */}
                        {esEdicion && (

                            <label>
                                <span className="formulario-padron__label-text">
                                    Estado
                                </span>

                                <select
                                    value={formulario.estado ? "true" : "false"}
                                    onChange={(e) =>
                                        cambiarCampo(
                                            "estado",
                                            e.target.value === "true"
                                        )
                                    }
                                    disabled={procesando}
                                >
                                    <option value="true">Activo</option>
                                    <option value="false">Inactivo</option>
                                </select>
                            </label>

                        )}

                    </div>
                </div>

                {/* PUNTOS DEL SERVICIO */}
                <div className="formulario-padron__seccion">
                    <div className="formulario-padron__titulo-rutas">
                        <div>
                            <h3>Puntos del servicio</h3>

                            <p>
                                Registra los lugares de origen y destino del servicio.
                                Puedes agregar varios puntos para cada grupo.
                            </p>
                        </div>

                        <span>
                            {formulario.puntos.length} puntos
                        </span>
                    </div>

                    <div className="formulario-padron__nota-rutas">
                        <strong>Importante:</strong>

                        <p>
                            Debes registrar como mínimo un punto de origen y uno
                            de destino. Selecciona un distrito de La Libertad
                            para cada punto. La localidad es opcional y el orden
                            se asigna automáticamente.
                        </p>
                    </div>

                    {cargandoDistritos ? (
                        <p className="formulario-padron__cargando">
                            Cargando distritos de La Libertad...
                        </p>
                    ) : distritos.length === 0 ? (
                        <p className="formulario-padron__error">
                            {errorLocal ||
                                "No se encontraron distritos disponibles de La Libertad. Verifica el servicio de ubicaciones."}
                        </p>
                    ) : (
                        <>
                            {renderPuntos("ORIGEN")}
                            {renderPuntos("DESTINO")}
                        </>
                    )}
                </div>

                {/* OBSERVACIONES */}
                <div className="formulario-padron__seccion">
                    <h3>Observaciones</h3>

                    <label>
                        <span className="formulario-padron__label-text formulario-padron__label-text--opcional">
                            Observación
                        </span>

                        <textarea
                            rows={3}
                            value={formulario.observacion}
                            onChange={(e) =>
                                cambiarCampo("observacion", e.target.value)
                            }
                            placeholder="Información adicional (opcional)"
                            disabled={procesando}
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
                        disabled={
                            procesando ||
                            cargandoDistritos ||
                            loadingDatos ||
                            cargando
                        }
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

export default FormularioPadronTrabajadores;
