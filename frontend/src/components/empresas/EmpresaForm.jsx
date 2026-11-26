import {
    useEffect,
    useState
} from "react";

import {
    FaBuilding,
    FaIdCard,
    FaMapMarkerAlt,
    FaPhone,
    FaMobileAlt,
    FaEnvelope,
    FaUser,
    FaCalendarAlt,
    FaSave
} from "react-icons/fa";

import "../../styles/empresa/empresaForm.css";
import consultaDocumentoService
    from "../../services/consultaDocumentoService";
import empresaService
    from "../../services/empresaService";

import ubicacionService
    from "../../services/ubicacionService";

import condicionService
    from "../../services/condicionService";

import DatePicker
    from "../common/DatePicker";

import MessageDialog
    from "../common/MessageDialog";


function EmpresaForm({
    empresa = null,
    onClose,
    onSuccess
}) {

    // =====================================================
    // FORMULARIO INICIAL
    // =====================================================

    const formularioInicial = {
        ruc: "",
        razon_social: "",
        nombre_comercial: "",
        partida_sunarp: "",
        fecha_inscripcion_sunarp: "",
        telefono: "",
        celular: "",
        correo: "",
        direccion: "",
        id_departamento: "",
        id_provincia: "",
        id_distrito: "",
        pais: "PERÚ",
        representante_legal: "",
        dni_representante: "",
        cargo_representante: "",
        id_condicion: "",
        fecha_inicio: "",
        observacion: ""
    };
    const [
        form,
        setForm
    ] = useState(formularioInicial);


    // =====================================================
    // CATÁLOGOS
    // =====================================================

    const [
        departamentos,
        setDepartamentos
    ] = useState([]);

    const [
        provincias,
        setProvincias
    ] = useState([]);

    const [
        distritos,
        setDistritos
    ] = useState([]);

    const [
        condiciones,
        setCondiciones
    ] = useState([]);
    const [consultandoRUC, setConsultandoRUC] = useState(false);
    const [consultandoDNI, setConsultandoDNI] = useState(false);

    // =====================================================
    // ESTADOS DE CARGA
    // =====================================================

    const [
        cargandoDepartamentos,
        setCargandoDepartamentos
    ] = useState(false);

    const [
        cargandoProvincias,
        setCargandoProvincias
    ] = useState(false);

    const [
        cargandoDistritos,
        setCargandoDistritos
    ] = useState(false);

    const [
        cargandoCondiciones,
        setCargandoCondiciones
    ] = useState(false);

    const [
        guardando,
        setGuardando
    ] = useState(false);


    // =====================================================
    // MESSAGE DIALOG
    // =====================================================

    const [
        mostrarMensaje,
        setMostrarMensaje
    ] = useState(false);

    const [
        tituloMensaje,
        setTituloMensaje
    ] = useState("Mensaje");

    const [
        mensaje,
        setMensaje
    ] = useState("");


    // =====================================================
    // MOSTRAR MENSAJE
    // =====================================================

    const mostrarError = (texto) => {

        setTituloMensaje("Error");

        setMensaje(texto);

        setMostrarMensaje(true);

    };


    // =====================================================
    // CARGAR CATÁLOGOS
    // =====================================================

    useEffect(() => {

        const cargarCatalogos = async () => {

            try {

                setCargandoDepartamentos(true);
                setCargandoCondiciones(true);


                const [
                    datosDepartamentos,
                    datosCondiciones
                ] = await Promise.all([

                    ubicacionService.listarDepartamentos(),

                    condicionService.listar()

                ]);


                setDepartamentos(
                    Array.isArray(datosDepartamentos)
                        ? datosDepartamentos
                        : []
                );


                setCondiciones(
                    Array.isArray(datosCondiciones)
                        ? datosCondiciones
                        : []
                );

            }

            catch (error) {

                console.error(
                    "Error al cargar catálogos de Empresa:",
                    error
                );


                setDepartamentos([]);

                setCondiciones([]);


                mostrarError(
                    "No se pudieron cargar los catálogos necesarios para el formulario."
                );

            }

            finally {

                setCargandoDepartamentos(false);

                setCargandoCondiciones(false);

            }

        };


        cargarCatalogos();

    }, []);


    // =====================================================
    // CARGAR EMPRESA PARA EDITAR
    // =====================================================

    useEffect(() => {

        if (!empresa) {

            setForm(formularioInicial);

            setProvincias([]);

            setDistritos([]);

            return;

        }


        setForm({

            ruc:
                empresa.ruc || "",

            razon_social:
                empresa.razon_social || "",

            nombre_comercial:
                empresa.nombre_comercial || "",

            partida_sunarp:
                empresa.partida_sunarp || "",

            fecha_inscripcion_sunarp:
                empresa.fecha_inscripcion_sunarp || "",

            direccion:
                empresa.direccion || "",

            id_departamento:
                empresa.id_departamento
                    ? String(empresa.id_departamento)
                    : "",

            id_provincia:
                empresa.id_provincia
                    ? String(empresa.id_provincia)
                    : "",

            id_distrito:
                empresa.id_distrito
                    ? String(empresa.id_distrito)
                    : "",

            pais:
                empresa.pais || "PERÚ",

            telefono:
                empresa.telefono || "",

            celular:
                empresa.celular || "",

            correo:
                empresa.correo || "",
            representante_legal:
                empresa.representante_legal || "",

            dni_representante:
                empresa.dni_representante || "",

            cargo_representante:
                empresa.cargo_representante || "",

            id_condicion:
                empresa.id_condicion
                    ? String(empresa.id_condicion)
                    : "",
            fecha_inicio:
                empresa.fecha_inicio || "",
            observacion:
                empresa.observacion || ""

        });

    }, [empresa]);


    // =====================================================
    // CARGAR PROVINCIAS
    // =====================================================

    useEffect(() => {

        const cargarProvincias = async () => {

            if (!form.id_departamento) {

                setProvincias([]);

                setDistritos([]);

                return;

            }


            try {

                setCargandoProvincias(true);


                const data =
                    await ubicacionService.listarProvincias(
                        form.id_departamento
                    );


                setProvincias(
                    Array.isArray(data)
                        ? data
                        : []
                );

            }

            catch (error) {

                console.error(
                    "Error al cargar provincias:",
                    error
                );


                setProvincias([]);


                mostrarError(
                    "No se pudieron cargar las provincias."
                );

            }

            finally {

                setCargandoProvincias(false);

            }

        };


        cargarProvincias();

    }, [form.id_departamento]);


    // =====================================================
    // CARGAR DISTRITOS
    // =====================================================

    useEffect(() => {

        const cargarDistritos = async () => {

            if (!form.id_provincia) {

                setDistritos([]);

                return;

            }


            try {

                setCargandoDistritos(true);


                const data =
                    await ubicacionService.listarDistritos(
                        form.id_provincia
                    );


                setDistritos(
                    Array.isArray(data)
                        ? data
                        : []
                );

            }

            catch (error) {

                console.error(
                    "Error al cargar distritos:",
                    error
                );


                setDistritos([]);


                mostrarError(
                    "No se pudieron cargar los distritos."
                );

            }

            finally {

                setCargandoDistritos(false);

            }

        };


        cargarDistritos();

    }, [form.id_provincia]);


    // =====================================================
    // CAMBIO DE INPUT GENERAL
    // =====================================================

    const handleChange = (e) => {

        const {
            name,
            value
        } = e.target;


        setForm(
            anterior => ({
                ...anterior,
                [name]: value
            })
        );

    };


    // =====================================================
    // SOLO LETRAS Y ESPACIOS
    // =====================================================

    const handleSoloLetras = (e) => {

        const {
            name,
            value
        } = e.target;


        const valorLimpio =
            value.replace(
                /[^A-Za-zÁÉÍÓÚáéíóúÑñÜü\s]/g,
                ""
            );


        setForm(
            anterior => ({
                ...anterior,
                [name]: valorLimpio
            })
        );

    };

    // =====================================================
    // CONSULTAR RUC
    // =====================================================
    // =====================================================
    // CONSULTAR RUC Y COMPLETAR UBICACIÓN AUTOMÁTICAMENTE
    // =====================================================

    const consultarEmpresaRUC = async () => {
        const ruc = form.ruc.trim();

        if (!/^\d{11}$/.test(ruc)) {
            mostrarError("Ingresa un RUC válido de 11 dígitos.");
            return;
        }

        try {
            setConsultandoRUC(true);

            // =============================================
            // 1. CONSULTAR DATOS DE LA EMPRESA
            // =============================================

            const datos =
                await consultaDocumentoService.consultarRUC(ruc);

            if (datos?.success === false || datos?.error) {
                mostrarError(
                    datos?.message ||
                    "No se encontraron datos para el RUC consultado."
                );
                return;
            }

            const razonSocial = String(
                datos?.razon_social ??
                datos?.razonSocial ??
                datos?.nombre_o_razon_social ??
                ""
            ).trim();

            const nombreComercial = String(
                datos?.nombre_comercial ??
                datos?.nombreComercial ??
                ""
            ).trim();

            const direccion = String(
                datos?.direccion ??
                datos?.direccion_completa ??
                ""
            ).trim();

            if (!razonSocial) {
                mostrarError(
                    "La consulta no devolvió una razón social válida."
                );
                return;
            }

            // =============================================
            // 2. OBTENER LOS NOMBRES DE UBICACIÓN
            // =============================================

            const nombreDepartamento = String(
                datos?.departamento ?? ""
            ).trim();

            const nombreProvincia = String(
                datos?.provincia ?? ""
            ).trim();

            const nombreDistrito = String(
                datos?.distrito ?? ""
            ).trim();

            // Normaliza los nombres para comparar sin
            // distinguir mayúsculas, tildes o espacios externos.
            const normalizarNombre = (nombre) =>
                String(nombre ?? "")
                    .normalize("NFD")
                    .replace(/[\u0300-\u036f]/g, "")
                    .trim()
                    .toUpperCase();

            // =============================================
            // 3. BUSCAR EL DEPARTAMENTO
            // =============================================

            let idDepartamento = "";
            let idProvincia = "";
            let idDistrito = "";

            let listaProvincias = [];
            let listaDistritos = [];

            if (
                nombreDepartamento &&
                nombreProvincia &&
                nombreDistrito
            ) {
                // Usamos el catálogo que ya está cargado.
                let listaDepartamentos = departamentos;

                // Si todavía no está disponible, lo consultamos.
                if (!listaDepartamentos.length) {
                    const respuesta =
                        await ubicacionService.listarDepartamentos();

                    listaDepartamentos = Array.isArray(respuesta)
                        ? respuesta
                        : [];

                    setDepartamentos(listaDepartamentos);
                }

                const departamentoEncontrado =
                    listaDepartamentos.find(
                        (item) =>
                            normalizarNombre(
                                item.nombre_departamento
                            ) === normalizarNombre(nombreDepartamento)
                    );

                if (departamentoEncontrado) {
                    idDepartamento = String(
                        departamentoEncontrado.id_departamento
                    );

                    // =====================================
                    // 4. BUSCAR LA PROVINCIA
                    // =====================================

                    const respuestaProvincias =
                        await ubicacionService.listarProvincias(
                            idDepartamento
                        );

                    listaProvincias = Array.isArray(
                        respuestaProvincias
                    )
                        ? respuestaProvincias
                        : [];

                    const provinciaEncontrada =
                        listaProvincias.find(
                            (item) =>
                                normalizarNombre(
                                    item.nombre_provincia
                                ) === normalizarNombre(nombreProvincia)
                        );

                    if (provinciaEncontrada) {
                        idProvincia = String(
                            provinciaEncontrada.id_provincia
                        );

                        // ================================
                        // 5. BUSCAR EL DISTRITO
                        // ================================

                        const respuestaDistritos =
                            await ubicacionService.listarDistritos(
                                idProvincia
                            );

                        listaDistritos = Array.isArray(
                            respuestaDistritos
                        )
                            ? respuestaDistritos
                            : [];

                        const distritoEncontrado =
                            listaDistritos.find(
                                (item) =>
                                    normalizarNombre(
                                        item.nombre_distrito
                                    ) === normalizarNombre(nombreDistrito)
                            );

                        if (distritoEncontrado) {
                            idDistrito = String(
                                distritoEncontrado.id_distrito
                            );
                        }
                    }
                }
            }

            // =============================================
            // 6. ACTUALIZAR LOS CATÁLOGOS
            // =============================================

            setProvincias(listaProvincias);
            setDistritos(listaDistritos);

            // =============================================
            // 7. COMPLETAR LOS CAMPOS DEL FORMULARIO
            // =============================================

            setForm((anterior) => ({
                ...anterior,

                ruc,

                razon_social: razonSocial,

                nombre_comercial:
                    nombreComercial || anterior.nombre_comercial,

                direccion:
                    direccion || anterior.direccion,

                id_departamento: idDepartamento,

                id_provincia: idProvincia,

                id_distrito: idDistrito
            }));

            // =============================================
            // 8. MOSTRAR EL RESULTADO
            // =============================================

            if (
                idDepartamento &&
                idProvincia &&
                idDistrito
            ) {
                setTituloMensaje("Consulta exitosa");

                setMensaje(
                    "Se encontraron los datos de la empresa y se completaron automáticamente el departamento, la provincia y el distrito. Revisa la información antes de guardar."
                );
            } else {
                setTituloMensaje("Consulta parcialmente exitosa");

                setMensaje(
                    "Se encontraron los datos de la empresa, pero no se pudo identificar completamente su ubicación en los catálogos. Revisa y selecciona manualmente el departamento, la provincia y el distrito."
                );
            }

            setMostrarMensaje(true);

        } catch (error) {
            console.error(
                "Error al consultar RUC o ubicación:",
                error.response?.data || error.message
            );

            mostrarError(
                error.response?.data?.detail ||
                "No se pudo completar la consulta del RUC. Verifica tu conexión e inténtalo nuevamente."
            );

        } finally {
            setConsultandoRUC(false);
        }
    };
    // =====================================================
    // CONSULTAR DNI DEL REPRESENTANTE LEGAL
    // =====================================================

    const consultarDNIRepresentante = async () => {
        const dni = form.dni_representante.trim();

        if (!/^\d{8}$/.test(dni)) {
            mostrarError("Ingresa un DNI válido de 8 dígitos.");
            return;
        }

        try {
            setConsultandoDNI(true);

            const datos = await consultaDocumentoService.consultarDNI(dni);

            if (datos?.success === false || datos?.error) {
                mostrarError(
                    datos?.message ||
                    "No se encontraron datos para el DNI consultado."
                );
                return;
            }

            const nombres = String(datos?.nombres ?? "").trim();
            const apellidos = String(datos?.apellidos ?? "").trim();

            const nombreCompleto = String(
                datos?.nombre_completo ??
                [nombres, apellidos].filter(Boolean).join(" ")
            ).trim();

            if (!nombreCompleto) {
                mostrarError(
                    "La consulta no devolvió el nombre del representante. Puedes ingresarlo manualmente."
                );
                return;
            }

            setForm((anterior) => ({
                ...anterior,
                dni_representante: dni,
                representante_legal: nombreCompleto
            }));

            setTituloMensaje("Consulta exitosa");
            setMensaje(
                "Se encontraron los datos del representante legal. Verifica que sean correctos antes de guardar."
            );
            setMostrarMensaje(true);
        } catch (error) {
            console.error(
                "Error al consultar DNI del representante:",
                error.response?.data || error.message
            );

            mostrarError(
                error.response?.data?.detail ||
                error.message ||
                "No se pudo consultar el DNI. Puedes ingresar los datos manualmente."
            );
        } finally {
            setConsultandoDNI(false);
        }
    };
    // =====================================================
    // RUC
    // =====================================================

    const handleRuc = (e) => {

        const valor =
            e.target.value
                .replace(/\D/g, "")
                .slice(0, 11);


        setForm(
            anterior => ({
                ...anterior,
                ruc: valor
            })
        );

    };


    // =====================================================
    // DNI
    // =====================================================

    const handleDni = (e) => {

        const valor =
            e.target.value
                .replace(/\D/g, "")
                .slice(0, 8);


        setForm(
            anterior => ({
                ...anterior,
                dni_representante: valor
            })
        );

    };


    // =====================================================
    // TELÉFONO
    // =====================================================

    const handleTelefono = (e) => {

        const valor =
            e.target.value.replace(/\D/g, "");


        setForm(
            anterior => ({
                ...anterior,
                telefono: valor
            })
        );

    };


    // =====================================================
    // CELULAR
    // =====================================================

    const handleCelular = (e) => {

        const valor =
            e.target.value.replace(/\D/g, "");


        setForm(
            anterior => ({
                ...anterior,
                celular: valor
            })
        );

    };


    // =====================================================
    // FECHA
    // =====================================================

    const handleFechaChange = (value) => {

        setForm(
            anterior => ({
                ...anterior,
                fecha_inscripcion_sunarp: value
            })
        );

    };


    // =====================================================
    // DEPARTAMENTO
    // =====================================================

    const handleDepartamentoChange = (e) => {

        const idDepartamento =
            e.target.value;


        setForm(
            anterior => ({
                ...anterior,

                id_departamento:
                    idDepartamento,

                id_provincia: "",

                id_distrito: ""

            })
        );


        setProvincias([]);

        setDistritos([]);

    };


    // =====================================================
    // PROVINCIA
    // =====================================================

    const handleProvinciaChange = (e) => {

        const idProvincia =
            e.target.value;


        setForm(
            anterior => ({
                ...anterior,

                id_provincia:
                    idProvincia,

                id_distrito: ""

            })
        );


        setDistritos([]);

    };

    // -------------------------------------------------
    // CORREOS ELECTRÓNICOS
    // -------------------------------------------------

    const validarCorreo = (correo) => {

        if (!correo.trim()) {
            return true;
        }

        const correoValido =
            /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        return correoValido.test(correo.trim());
    };
    // =====================================================
    // VALIDAR FORMULARIO
    // =====================================================

    const validarFormulario = () => {

        // -------------------------------------------------
        // RUC
        // -------------------------------------------------

        if (!form.ruc.trim()) {

            mostrarError(
                "El RUC es obligatorio."
            );

            return false;

        }


        if (!/^\d{11}$/.test(form.ruc)) {

            mostrarError(
                "El RUC debe contener exactamente 11 dígitos."
            );

            return false;

        }


        // -------------------------------------------------
        // RAZÓN SOCIAL
        // -------------------------------------------------

        if (!form.razon_social.trim()) {

            mostrarError(
                "La razón social es obligatoria."
            );

            return false;

        }


        if (
            !/^[A-Za-zÁÉÍÓÚáéíóúÑñÜü\s.&'/-]+$/.test(
                form.razon_social
            )
        ) {

            mostrarError(
                "La razón social solo puede contener letras, espacios y los caracteres . & ' / -."
            );

            return false;

        }


        // -------------------------------------------------
        // NOMBRE COMERCIAL
        // -------------------------------------------------

        if (
            form.nombre_comercial.trim() &&
            !/^[A-Za-zÁÉÍÓÚáéíóúÑñÜü\s.&'/-]+$/.test(
                form.nombre_comercial
            )
        ) {

            mostrarError(
                "El nombre comercial no puede contener números."
            );

            return false;

        }


        // -------------------------------------------------
        // PAÍS
        // -------------------------------------------------

        if (
            form.pais.trim() &&
            !/^[A-Za-zÁÉÍÓÚáéíóúÑñÜü\s]+$/.test(
                form.pais
            )
        ) {

            mostrarError(
                "El país solo puede contener letras y espacios."
            );

            return false;

        }


        // -------------------------------------------------
        // REPRESENTANTE LEGAL
        // -------------------------------------------------

        if (
            form.representante_legal.trim() &&
            !/^[A-Za-zÁÉÍÓÚáéíóúÑñÜü\s]+$/.test(
                form.representante_legal
            )
        ) {

            mostrarError(
                "El representante legal solo puede contener letras y espacios."
            );

            return false;

        }


        // -------------------------------------------------
        // DNI
        // -------------------------------------------------

        if (form.dni_representante.trim()) {

            if (
                !/^\d{8}$/.test(
                    form.dni_representante
                )
            ) {

                mostrarError(
                    "El DNI del representante debe contener exactamente 8 dígitos."
                );

                return false;

            }

        }


        // -------------------------------------------------
        // CARGO
        // -------------------------------------------------

        if (
            form.cargo_representante.trim() &&
            !/^[A-Za-zÁÉÍÓÚáéíóúÑñÜü\s]+$/.test(
                form.cargo_representante
            )
        ) {

            mostrarError(
                "El cargo solo puede contener letras y espacios."
            );

            return false;

        }


        // -------------------------------------------------
        // TELÉFONO
        // -------------------------------------------------

        if (
            form.telefono.trim() &&
            !/^\d+$/.test(form.telefono)
        ) {

            mostrarError(
                "El teléfono solo puede contener números."
            );

            return false;

        }


        // -------------------------------------------------
        // CELULAR
        // -------------------------------------------------

        if (
            form.celular.trim() &&
            !/^\d+$/.test(form.celular)
        ) {

            mostrarError(
                "El celular solo puede contener números."
            );

            return false;

        }


        // -------------------------------------------------
        // TELÉFONO Y CELULAR
        // -------------------------------------------------

        if (
            form.telefono.trim() &&
            form.celular.trim() &&
            form.telefono === form.celular
        ) {

            mostrarError(
                "El teléfono y el celular no pueden ser iguales."
            );

            return false;

        }
        // -------------------------------------------------
        // CORREO PRINCIPAL
        // -------------------------------------------------

        if (!form.correo.trim()) {

            mostrarError(
                "El correo electrónico principal es obligatorio."
            );

            return false;
        }

        if (!validarCorreo(form.correo)) {

            mostrarError(
                "Ingrese un correo electrónico principal válido."
            );

            return false;
        }

        // -------------------------------------------------
        // DEPARTAMENTO
        // -------------------------------------------------

        if (!form.id_departamento) {

            mostrarError(
                "Debe seleccionar un departamento."
            );

            return false;

        }


        // -------------------------------------------------
        // PROVINCIA
        // -------------------------------------------------

        if (!form.id_provincia) {

            mostrarError(
                "Debe seleccionar una provincia."
            );

            return false;

        }


        // -------------------------------------------------
        // DISTRITO
        // -------------------------------------------------

        if (!form.id_distrito) {

            mostrarError(
                "Debe seleccionar un distrito."
            );

            return false;

        }


        // -------------------------------------------------
        // CONDICIÓN
        // -------------------------------------------------

        if (!form.id_condicion) {

            mostrarError(
                "Debe seleccionar una condición."
            );

            return false;

        }


        return true;

    };


    // =====================================================
    // PROCESAR ERROR DEL BACKEND
    // =====================================================

    const obtenerMensajeError = (error) => {

        const detail =
            error.response?.data?.detail;


        if (Array.isArray(detail)) {

            return detail
                .map((item) => {

                    const campo =
                        Array.isArray(item.loc)
                            ? item.loc
                                .filter(
                                    parte =>
                                        parte !== "body"
                                )
                                .join(".")
                            : "campo";


                    return `${campo}: ${item.msg}`;

                })
                .join("\n");

        }


        if (typeof detail === "string") {

            return detail;

        }


        return (
            error.response?.data?.message ||
            "No se pudo guardar la empresa."
        );

    };


    // =====================================================
    // GUARDAR
    // =====================================================

    const handleSubmit = async (e) => {

        e.preventDefault();


        if (!validarFormulario()) {

            return;

        }


        try {

            setGuardando(true);
            const datos = {
                ruc: form.ruc.trim(),
                razon_social: form.razon_social.trim(),
                nombre_comercial:
                    form.nombre_comercial.trim() || null,

                partida_sunarp:
                    form.partida_sunarp.trim() || null,

                fecha_inscripcion_sunarp:
                    form.fecha_inscripcion_sunarp || null,

                telefono:
                    form.telefono.trim() || null,

                celular:
                    form.celular.trim() || null,

                correo:
                    form.correo.trim(),

                direccion:
                    form.direccion.trim() || null,

                id_distrito:
                    Number(form.id_distrito),

                pais:
                    form.pais.trim() || "PERÚ",

                representante_legal:
                    form.representante_legal.trim() || null,

                dni_representante:
                    form.dni_representante.trim() || null,

                cargo_representante:
                    form.cargo_representante.trim() || null,

                id_condicion:
                    Number(form.id_condicion),

                fecha_inicio:
                    form.fecha_inicio || null,

                observacion:
                    form.observacion.trim() || null
            };
            // -------------------------------------------------
            // ACTUALIZAR
            // -------------------------------------------------

            if (empresa) {

                await empresaService.actualizar(

                    empresa.id_empresa,

                    datos

                );

            }

            // -------------------------------------------------
            // CREAR
            // -------------------------------------------------

            else {

                await empresaService.crear(
                    datos
                );

            }


            // -------------------------------------------------
            // AVISAR AL PADRE
            // -------------------------------------------------

            if (onSuccess) {

                await onSuccess(
                    Boolean(empresa)
                );

            }

        }

        catch (error) {

            console.error(
                "Error al guardar empresa:",
                error
            );


            console.error(
                "RESPUESTA DEL BACKEND:",
                error.response?.data
            );


            mostrarError(
                obtenerMensajeError(error)
            );

        }

        finally {

            setGuardando(false);

        }

    };


    // =====================================================
    // RENDER
    // =====================================================

    return (

        <>

            <form
                onSubmit={handleSubmit}
                className="empresa-form"
            >

                {/* =========================================
                    CONTENIDO CON SCROLL
                ========================================== */}

                <div className="form-grid">


                    {/* =====================================
                        INFORMACIÓN DE LA EMPRESA
                    ====================================== */}

                    <div className="form-section">

                        <h3 className="form-section-title">
                            Información de la empresa
                        </h3>
                        <div className="col-5">
                            <div className="document-search-row">
                                <div className="floating-group document-search-input">
                                    <FaIdCard className="field-icon" />

                                    <input
                                        name="ruc"
                                        maxLength={11}
                                        inputMode="numeric"
                                        placeholder=" "
                                        value={form.ruc}
                                        onChange={handleRuc}
                                        required
                                        disabled={guardando || consultandoRUC}
                                    />

                                    <label>RUC</label>
                                </div>

                                <button
                                    type="button"
                                    className="btn-save document-search-button"
                                    onClick={consultarEmpresaRUC}
                                    disabled={guardando || consultandoRUC}
                                >
                                    {consultandoRUC ? "Consultando..." : "Consultar"}
                                </button>
                            </div>
                        </div>

                        <div className="col-7">

                            <div className="floating-group">

                                <FaBuilding className="field-icon" />

                                <input
                                    name="razon_social"
                                    placeholder=" "
                                    value={form.razon_social}
                                    onChange={handleChange}
                                    required
                                    disabled={guardando}
                                />

                                <label>
                                    Razón Social
                                </label>

                            </div>

                        </div>


                        <div className="col-6">

                            <div className="floating-group">

                                <FaBuilding className="field-icon" />

                                <input
                                    name="nombre_comercial"
                                    placeholder=" "
                                    value={form.nombre_comercial}
                                    onChange={handleChange}
                                    disabled={guardando}
                                />

                                <label>
                                    Nombre Comercial
                                </label>

                            </div>

                        </div>


                        <div className="col-6">

                            <div className="floating-group">

                                <input
                                    name="partida_sunarp"
                                    placeholder=" "
                                    value={form.partida_sunarp}
                                    onChange={handleChange}
                                    disabled={guardando}
                                />

                                <label>
                                    Partida SUNARP
                                </label>

                            </div>

                        </div>


                        <div className="col-6">

                            <DatePicker
                                name="fecha_inscripcion_sunarp"
                                label="Fecha inscripción SUNARP"
                                value={
                                    form.fecha_inscripcion_sunarp
                                }
                                onChange={
                                    handleFechaChange
                                }

                                disabled={guardando}
                            />

                        </div>


                        <div className="col-4">

                            <div className="floating-group">

                                <input
                                    name="pais"
                                    placeholder=" "
                                    value={form.pais}
                                    onChange={handleSoloLetras}
                                    required
                                    disabled={guardando}
                                />

                                <label>
                                    PAÍS
                                </label>

                            </div>

                        </div>

                    </div>


                    {/* =====================================
                        UBICACIÓN
                    ====================================== */}

                    <div className="form-section">

                        <h3 className="form-section-title">
                            Ubicación
                        </h3>


                        <div className="col-12">

                            <div className="floating-group">

                                <FaMapMarkerAlt
                                    className="field-icon"
                                />

                                <input
                                    name="direccion"
                                    placeholder=" "
                                    value={form.direccion}
                                    onChange={handleChange}
                                    required
                                    disabled={guardando}
                                />

                                <label>
                                    Direccíon
                                </label>

                            </div>

                        </div>


                        <div className="col-4">

                            <div className="floating-group">

                                <select
                                    name="id_departamento"
                                    value={
                                        form.id_departamento
                                    }
                                    onChange={
                                        handleDepartamentoChange
                                    }
                                    required
                                    disabled={
                                        guardando ||
                                        cargandoDepartamentos
                                    }
                                >

                                    <option value="">
                                        Seleccione departamento
                                    </option>

                                    {departamentos.map(
                                        departamento => (

                                            <option
                                                key={
                                                    departamento.id_departamento
                                                }
                                                value={
                                                    departamento.id_departamento
                                                }
                                            >
                                                {
                                                    departamento.nombre_departamento
                                                }
                                            </option>

                                        )
                                    )}

                                </select>

                                <label>
                                    Departamento
                                </label>

                            </div>

                        </div>


                        <div className="col-4">

                            <div className="floating-group">

                                <select
                                    name="id_provincia"
                                    value={
                                        form.id_provincia
                                    }
                                    onChange={
                                        handleProvinciaChange
                                    }
                                    required
                                    disabled={
                                        guardando ||
                                        !form.id_departamento ||
                                        cargandoProvincias
                                    }
                                >

                                    <option value="">
                                        Seleccione provincia
                                    </option>

                                    {provincias.map(
                                        provincia => (

                                            <option
                                                key={
                                                    provincia.id_provincia
                                                }
                                                value={
                                                    provincia.id_provincia
                                                }
                                            >
                                                {
                                                    provincia.nombre_provincia
                                                }
                                            </option>

                                        )
                                    )}

                                </select>

                                <label>
                                    Provincia
                                </label>

                            </div>

                        </div>


                        <div className="col-4">

                            <div className="floating-group">

                                <select
                                    name="id_distrito"
                                    value={
                                        form.id_distrito
                                    }
                                    onChange={handleChange}

                                    disabled={
                                        guardando ||
                                        !form.id_provincia ||
                                        cargandoDistritos
                                    }
                                    required
                                >

                                    <option value="">
                                        Seleccione distrito
                                    </option>

                                    {distritos.map(
                                        distrito => (

                                            <option
                                                key={
                                                    distrito.id_distrito
                                                }
                                                value={
                                                    distrito.id_distrito
                                                }
                                            >
                                                {
                                                    distrito.nombre_distrito
                                                }
                                            </option>

                                        )
                                    )}

                                </select>

                                <label>
                                    Distrito
                                </label>

                            </div>

                        </div>

                    </div>
                    {/* =====================================
                        CONTACTO
                    ====================================== */}

                    <div className="form-section">

                        <h3 className="form-section-title">
                            Información de contacto
                        </h3>


                        {/* TELÉFONO */}

                        <div className="col-4">

                            <div className="floating-group">

                                <FaPhone className="field-icon" />

                                <input
                                    name="telefono"
                                    placeholder=" "
                                    value={form.telefono}
                                    onChange={handleTelefono}
                                    required
                                    disabled={guardando}
                                />

                                <label>
                                    Teléfono
                                </label>

                            </div>

                        </div>


                        {/* CELULAR */}

                        <div className="col-4">

                            <div className="floating-group">

                                <FaMobileAlt
                                    className="field-icon"
                                />

                                <input
                                    name="celular"
                                    placeholder=" "
                                    value={form.celular}
                                    onChange={handleCelular}
                                    disabled={guardando}
                                />

                                <label>
                                    Celular
                                </label>

                            </div>

                        </div>


                        {/* CORREO PRINCIPAL */}

                        <div className="col-6">

                            <div className="floating-group">

                                <FaEnvelope
                                    className="field-icon"
                                />

                                <input
                                    type="email"
                                    name="correo"
                                    placeholder=" "
                                    value={form.correo}
                                    onChange={handleChange}
                                    required
                                    disabled={guardando}
                                />

                                <label>
                                    Correo principal
                                </label>

                            </div>

                        </div>

                    </div>
                    {/* =====================================
                        REPRESENTANTE LEGAL
                    ====================================== */}

                    <div className="form-section">

                        <h3 className="form-section-title">
                            Representante legal
                        </h3>


                        {/* REPRESENTANTE */}

                        <div className="col-6">

                            <div className="floating-group">

                                <FaUser className="field-icon" />

                                <input
                                    name="representante_legal"
                                    placeholder=" "
                                    value={
                                        form.representante_legal
                                    }
                                    onChange={handleSoloLetras}
                                    required
                                    disabled={guardando}
                                />

                                <label>
                                    Representante Legal
                                </label>

                            </div>

                        </div>


                        {/* DNI */}
                        <div className="col-6">
                            <div className="document-search-row">
                                <div className="floating-group document-search-input">
                                    <FaIdCard className="field-icon" />

                                    <input
                                        name="dni_representante"
                                        maxLength={8}
                                        inputMode="numeric"
                                        placeholder=" "
                                        value={form.dni_representante}
                                        onChange={handleDni}
                                        required
                                        disabled={guardando || consultandoDNI}
                                    />

                                    <label>DNI</label>
                                </div>

                                <button
                                    type="button"
                                    className="btn-save document-search-button"
                                    onClick={consultarDNIRepresentante}
                                    disabled={guardando || consultandoDNI}
                                >
                                    {consultandoDNI ? "Consultando..." : "Consultar"}
                                </button>
                            </div>
                        </div>
                        {/* CARGO */}
                        <div className="col-4">
                            <div className="floating-group">
                                <input
                                    name="cargo_representante"
                                    placeholder=" "
                                    value={form.cargo_representante}
                                    onChange={handleSoloLetras}
                                    required
                                    disabled={guardando}
                                />

                                <label>Cargo</label>
                            </div>
                        </div>

                        {/* CONDICIÓN */}
                        <div className="col-4">
                            <div className="floating-group">
                                <select
                                    name="id_condicion"
                                    value={form.id_condicion}
                                    onChange={handleChange}
                                    required
                                    disabled={guardando}
                                >
                                    <option value="">Seleccione condición</option>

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

                        {/* FECHA DE INICIO */}
                        <div className="col-4">
                            <div className="floating-group">
                                <FaCalendarAlt className="field-icon" />

                                <input
                                    type="date"
                                    name="fecha_inicio"
                                    value={form.fecha_inicio}
                                    onChange={handleChange}
                                    disabled={guardando}
                                />

                                <label className="date-label">
                                    Fecha de inicio
                                </label>
                            </div>
                        </div>

                    </div>
                    {/* =====================================
                        OBSERVACIÓN
                    ====================================== */}

                    <div className="form-section">

                        <h3 className="form-section-title">
                            Observación
                        </h3>


                        <div className="col-12">

                            <div className="floating-group">

                                <textarea
                                    name="observacion"
                                    placeholder=" "
                                    value={
                                        form.observacion
                                    }
                                    onChange={handleChange}
                                    rows={3}
                                    disabled={guardando}
                                />

                                <label>
                                    Observación
                                </label>

                            </div>

                        </div>

                    </div>

                </div>


                {/* =========================================
                    BOTONES
                ========================================== */}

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
                            : empresa
                                ? "Actualizar"
                                : "Guardar"
                        }

                    </button>

                </div>

            </form>


            {/* =============================================
                MENSAJE
            ============================================== */}

            <MessageDialog

                open={mostrarMensaje}

                onClose={() =>
                    setMostrarMensaje(false)
                }

                title={tituloMensaje}

                message={mensaje}

            />

        </>

    );

}


export default EmpresaForm;