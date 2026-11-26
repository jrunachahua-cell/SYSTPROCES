import {
    useEffect,
    useRef,
    useState
} from "react";

import {
    FaFolderOpen,
    FaUser,
    FaSave,
    FaIdCard,
    FaEnvelope,
    FaFileAlt,
    FaBuilding,
    FaSearch
} from "react-icons/fa";

import "../../styles/bajaNomina/bajaNominaForm.css";
import MessageDialog from "../common/MessageDialog";
import bajaNominaService
    from "../../services/bajaNominaService";

import DatePicker
    from "../common/DatePicker";


function BajaNominaForm({
    onClose,
    onSuccess,
    modo = "crear",
    bajaNomina = null,
    empresas = []
}) {

    const esEdicion =
        modo === "editar";
    const bloqueado =
        esEdicion &&
        (
            bajaNomina?.estado !== "EN PROCESO" ||
            Boolean(bajaNomina?.id_observado)
        );


    // =========================================================
    // FORMULARIO
    // =========================================================

    const [
        form,
        setForm
    ] = useState({

        expediente: "",
        nombres: "",
        dni: "",
        correo_destinatario: "",
        proveido: "",
        fecha_proveido: "",
        id_empresa: ""

    });


    // =========================================================
    // ESTADO DE GUARDADO
    // =========================================================

    const [
        guardando,
        setGuardando
    ] = useState(false);

    // =========================================================
    // DIÁLOGO DE MENSAJES
    // =========================================================

    const [dialogo, setDialogo] = useState({
        open: false,
        title: "Mensaje",
        message: "",
        tipo: "error"
    });

    const mostrarMensaje = (
        message,
        title = "Mensaje",
        tipo = "error"
    ) => {
        setDialogo({
            open: true,
            title,
            message,
            tipo
        });
    };

    const cerrarDialogo = () => {
        setDialogo((anterior) => ({
            ...anterior,
            open: false
        }));
    };
    // =========================================================
    // AUTOCOMPLETE EMPRESA
    // =========================================================

    const empresaRef =
        useRef(null);


    const [
        empresaTexto,
        setEmpresaTexto
    ] = useState("");


    const [
        mostrarSugerencias,
        setMostrarSugerencias
    ] = useState(false);


    // =========================================================
    // CERRAR SUGERENCIAS AL HACER CLIC FUERA
    // =========================================================

    useEffect(() => {

        const handleClickFuera = (e) => {

            if (
                empresaRef.current &&
                !empresaRef.current.contains(e.target)
            ) {

                setMostrarSugerencias(false);

            }

        };


        document.addEventListener(
            "mousedown",
            handleClickFuera
        );


        return () => {

            document.removeEventListener(
                "mousedown",
                handleClickFuera
            );

        };

    }, []);


    // =========================================================
    // CARGAR DATOS AL EDITAR
    // =========================================================

    useEffect(() => {

        if (
            esEdicion &&
            bajaNomina
        ) {

            setForm({

                expediente:
                    bajaNomina.expediente || "",

                nombres:
                    bajaNomina.nombres || "",

                dni:
                    bajaNomina.dni || "",

                correo_destinatario:
                    bajaNomina.correo_destinatario || "",

                proveido:
                    bajaNomina.proveido || "",

                fecha_proveido:
                    bajaNomina.fecha_proveido || "",

                id_empresa:
                    bajaNomina.id_empresa
                        ? String(bajaNomina.id_empresa)
                        : ""

            });


            // =================================================
            // BUSCAR EMPRESA PARA MOSTRARLA EN EL AUTOCOMPLETE
            // =================================================

            const empresaEncontrada =
                empresas.find(

                    (empresa) =>

                        Number(
                            empresa.id_empresa
                        ) === Number(
                            bajaNomina.id_empresa
                        )

                );


            if (empresaEncontrada) {

                setEmpresaTexto(

                    `${empresaEncontrada.ruc || ""} - ` +

                    `${empresaEncontrada.razon_social ||

                    empresaEncontrada.nombre_comercial ||

                    ""

                    }`

                );

            }

            else {

                setEmpresaTexto("");

            }

        }

        else {

            setForm({
                expediente: "",
                nombres: "",
                dni: "",
                correo_destinatario: "",
                proveido: "",
                fecha_proveido: "",
                id_empresa: ""

            });

            setEmpresaTexto("");

            setMostrarSugerencias(false);

        }

    }, [
        esEdicion,
        bajaNomina,
        empresas
    ]);


    // =========================================================
    // FILTRAR EMPRESAS
    // =========================================================

    const empresasFiltradas =
        empresas.filter(

            (empresa) => {

                const textoBusqueda =

                    empresaTexto
                        .toLowerCase()
                        .trim();


                if (!textoBusqueda) {

                    return false;

                }


                const textoEmpresa = (

                    `${empresa.ruc || ""} ` +

                    `${empresa.razon_social || ""} ` +

                    `${empresa.nombre_comercial || ""}`

                ).toLowerCase();


                return textoEmpresa.includes(
                    textoBusqueda
                );

            }

        ).slice(
            0,
            6
        );


    // =========================================================
    // CAMBIAR EMPRESA
    // =========================================================

    const handleEmpresaChange = (e) => {

        const valor =
            e.target.value;


        setEmpresaTexto(
            valor
        );


        // -----------------------------------------------------
        // AL ESCRIBIR SE DESSELECCIONA LA EMPRESA ANTERIOR
        // -----------------------------------------------------

        setForm(
            (anterior) => ({

                ...anterior,

                id_empresa: ""

            })
        );


        setMostrarSugerencias(
            true
        );

    };


    // =========================================================
    // SELECCIONAR EMPRESA
    // =========================================================

    const seleccionarEmpresa = (
        empresa
    ) => {

        setForm(
            (anterior) => ({

                ...anterior,

                id_empresa:
                    String(
                        empresa.id_empresa
                    )

            })
        );


        setEmpresaTexto(

            `${empresa.ruc || ""} - ` +

            `${empresa.razon_social ||

            empresa.nombre_comercial ||

            ""

            }`

        );


        setMostrarSugerencias(
            false
        );

    };


    // =========================================================
    // CAMBIAR CAMPO
    // =========================================================

    const handleChange = (e) => {

        const {
            name,
            value
        } = e.target;


        setForm(
            (anterior) => ({

                ...anterior,

                [name]: value

            })
        );

    };


    // =========================================================
    // GUARDAR
    // =========================================================

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (guardando) {
            return;
        }

        // =====================================================
        // VALIDAR EMPRESA
        // =====================================================

        if (!form.id_empresa) {
            mostrarMensaje(
                "Debe seleccionar una empresa de la lista de sugerencias.",
                "Empresa requerida"
            );
            return;
        }

        try {
            setGuardando(true);

            const datos = {
                expediente: form.expediente.trim(),
                nombres: form.nombres.trim(),
                dni: form.dni.trim(),
                correo_destinatario:
                    form.correo_destinatario.trim(),
                proveido: form.proveido.trim(),
                fecha_proveido: form.fecha_proveido,
                id_empresa: Number(form.id_empresa)
            };

            // =================================================
            // ACTUALIZAR
            // =================================================

            if (esEdicion) {
                await bajaNominaService.actualizar(
                    bajaNomina.id_baja_nomina,
                    datos
                );
            }

            // =================================================
            // CREAR
            // =================================================

            else {
                await bajaNominaService.crear(datos);
            }

            // =================================================
            // ACTUALIZAR LISTADO
            // =================================================

            if (onSuccess) {
                await onSuccess();
            }

            // =================================================
            // MOSTRAR ÉXITO
            // =================================================

            mostrarMensaje(
                esEdicion
                    ? "Baja de nómina actualizada correctamente."
                    : "Baja de nómina registrada correctamente.",
                esEdicion
                    ? "Actualización exitosa"
                    : "Registro exitoso",
                "exito"
            );

        } catch (error) {
            console.error(
                "Error al guardar baja de nómina:",
                error
            );

            const mensaje =
                error?.response?.data?.detail ||
                "No se pudo guardar la baja de nómina.";

            mostrarMensaje(
                mensaje,
                esEdicion
                    ? "Error al actualizar"
                    : "Error al registrar"
            );

        } finally {
            setGuardando(false);
        }
    };


    // =========================================================
    // RENDER
    // =========================================================

    return (

        <form
            className="baja-nomina-form"
            onSubmit={handleSubmit}
        >

            <div className="form-grid">

                {/* =================================================
                    EXPEDIENTE
                ================================================= */}

                <div className="col-6">

                    <div className="floating-group">

                        <FaFolderOpen
                            className="field-icon"
                        />

                        <input
                            type="text"
                            name="expediente"
                            placeholder=" "
                            value={
                                form.expediente
                            }
                            onChange={
                                handleChange
                            }
                            maxLength={50}
                            required
                        />

                        <label>
                            Expediente
                        </label>

                    </div>

                </div>


                {/* =================================================
                    EMPRESA
                ================================================= */}

                <div className="col-12">

                    <div
                        className="floating-group"
                        ref={empresaRef}
                    >

                        <FaBuilding
                            className="field-icon"
                        />


                        <input
                            type="text"
                            name="empresa"
                            placeholder=" "
                            value={
                                empresaTexto
                            }
                            onChange={
                                handleEmpresaChange
                            }
                            onFocus={() => {

                                if (
                                    empresaTexto.trim()
                                ) {

                                    setMostrarSugerencias(
                                        true
                                    );

                                }

                            }}
                            autoComplete="off"
                            required
                        />


                        <label>
                            Empresa que perteneció
                        </label>


                        <FaSearch
                            className="empresa-search-icon"
                        />


                        {/* =================================================
                            SUGERENCIAS
                        ================================================= */}

                        {mostrarSugerencias && (

                            <div className="empresa-sugerencias">

                                {empresasFiltradas.length > 0 ? (

                                    empresasFiltradas.map(

                                        (empresa) => (

                                            <button
                                                type="button"
                                                key={
                                                    empresa.id_empresa
                                                }
                                                className="empresa-sugerencia"
                                                onClick={() =>
                                                    seleccionarEmpresa(
                                                        empresa
                                                    )
                                                }
                                            >

                                                <div className="empresa-sugerencia-icon">

                                                    <FaBuilding />

                                                </div>


                                                <div className="empresa-sugerencia-info">

                                                    <strong>

                                                        {
                                                            empresa.razon_social ||
                                                            "Sin razón social"
                                                        }

                                                    </strong>


                                                    {empresa.nombre_comercial && (

                                                        <small>

                                                            {
                                                                empresa.nombre_comercial
                                                            }

                                                        </small>

                                                    )}


                                                    <span>

                                                        RUC: {
                                                            empresa.ruc
                                                        }

                                                    </span>

                                                </div>

                                            </button>

                                        )

                                    )

                                ) : (

                                    <div className="empresa-sin-resultados">

                                        No se encontraron empresas.

                                    </div>

                                )}

                            </div>

                        )}

                    </div>

                </div>


                {/* =================================================
                    NOMBRES
                ================================================= */}

                <div className="col-12">

                    <div className="floating-group">

                        <FaUser
                            className="field-icon"
                        />

                        <input
                            type="text"
                            name="nombres"
                            placeholder=" "
                            value={
                                form.nombres
                            }
                            onChange={
                                handleChange
                            }
                            maxLength={250}
                            required
                        />

                        <label>
                            Nombres del conductor
                        </label>

                    </div>

                </div>


                {/* =================================================
                    DNI
                ================================================= */}

                <div className="col-6">

                    <div className="floating-group">

                        <FaIdCard
                            className="field-icon"
                        />

                        <input
                            type="text"
                            name="dni"
                            placeholder=" "
                            value={
                                form.dni
                            }
                            onChange={
                                handleChange
                            }
                            maxLength={8}
                            inputMode="numeric"
                            required
                        />

                        <label>
                            DNI
                        </label>

                    </div>

                </div>


                {/* =================================================
                    CORREO
                ================================================= */}

                <div className="col-6">

                    <div className="floating-group">

                        <FaEnvelope
                            className="field-icon"
                        />

                        <input
                            type="email"
                            name="correo_destinatario"
                            placeholder=" "
                            value={
                                form.correo_destinatario
                            }
                            onChange={
                                handleChange
                            }
                            maxLength={250}
                            required
                        />

                        <label>
                            Correo destinatario
                        </label>

                    </div>

                </div>


                {/* =================================================
                    PROVEÍDO
                ================================================= */}

                <div className="col-6">

                    <div className="floating-group">

                        <FaFileAlt
                            className="field-icon"
                        />

                        <input
                            type="text"
                            name="proveido"
                            placeholder=" "
                            value={
                                form.proveido
                            }
                            onChange={
                                handleChange
                            }
                            maxLength={100}
                            required
                        />

                        <label>
                            Proveído
                        </label>

                    </div>

                </div>


                {/* =================================================
                    FECHA DE PROVEÍDO
                ================================================= */}

                <div className="col-6">

                    <DatePicker
                        name="fecha_proveido"
                        value={
                            form.fecha_proveido
                        }
                        onChange={(valor) =>
                            setForm(
                                (anterior) => ({

                                    ...anterior,

                                    fecha_proveido:
                                        valor

                                })
                            )
                        }
                        label="Fecha de proveído"
                        placeholder="Seleccionar fecha"
                        required
                    />

                </div>

            </div>


            {/* =====================================================
                INFORMACIÓN
            ===================================================== */}

            {!esEdicion && (

                <div className="baja-nomina-form-info">

                    <span className="baja-nomina-form-info-dot">
                        ●
                    </span>

                    <span>

                        El registro se creará inicialmente con estado{" "}

                        <strong>
                            EN PROCESO
                        </strong>.

                    </span>

                </div>

            )}


            {/* =====================================================
                BOTONES
            ===================================================== */}

            <div className="form-buttons">

                <button
                    type="button"
                    className="btn-cancel"
                    onClick={onClose}
                    disabled={guardando || bloqueado}
                >

                    Cancelar

                </button>


                <button
                    type="submit"
                    className="btn-save"
                    disabled={guardando}
                >

                    <FaSave />

                    {
                        guardando

                            ?

                            "Guardando..."

                            :

                            esEdicion

                                ?

                                "Actualizar"

                                :

                                "Guardar"
                    }

                </button>

            </div>
            <MessageDialog
                open={dialogo.open}
                onClose={() => {
                    const fueExito = dialogo.tipo === "exito";

                    cerrarDialogo();

                    if (fueExito) {
                        onClose();
                    }
                }}
                title={dialogo.title}
                message={dialogo.message}
            />

        </form>

    );

}


export default BajaNominaForm;