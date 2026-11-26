
import {
    useCallback,
    useEffect,
    useState
} from "react";

import bajaNominaService from "../services/bajaNominaService";
import empresaService from "../services/empresaService";

function useBajaNomina() {

    // =====================================================
    // BAJAS DE NÓMINA
    // =====================================================

    const [bajasNomina, setBajasNomina] = useState([]);

    // =====================================================
    // EMPRESAS
    // =====================================================

    const [empresas, setEmpresas] = useState([]);

    // =====================================================
    // OBSERVADOS
    // =====================================================

    const [observados, setObservados] = useState([]);

    // =====================================================
    // ESTADOS DE CARGA
    // =====================================================

    const [loading, setLoading] = useState(true);
    const [loadingDatos, setLoadingDatos] = useState(false);
    const [loadingObservados, setLoadingObservados] = useState(false);
    const [procesando, setProcesando] = useState(false);
    const [completando, setCompletando] = useState(false);

    // =====================================================
    // CARGAR BAJAS DE NÓMINA
    // =====================================================

    const cargarBajasNomina = useCallback(
        async (forzar = false) => {
            setLoading(true);

            try {
                const datos = await bajaNominaService.listar({
                    forzar
                });

                setBajasNomina(datos);

                return datos;
            } catch (error) {
                console.error(
                    "Error al cargar bajas de nómina:",
                    error
                );

                // Conservamos los datos que ya estaban cargados.
                throw error;
            } finally {
                setLoading(false);
            }
        },
        []
    );

    // =====================================================
    // CARGAR EMPRESAS PARA EL FORMULARIO
    // Utiliza la caché compartida de Empresa.
    // =====================================================

    const cargarDatosFormulario = useCallback(
        async (forzar = false) => {
            setLoadingDatos(true);

            try {
                const datos = await bajaNominaService.listarEmpresas({
                    forzar
                });

                setEmpresas(datos);

                return datos;
            } catch (error) {
                console.error(
                    "Error al cargar datos del formulario:",
                    error
                );

                throw error;
            } finally {
                setLoadingDatos(false);
            }
        },
        []
    );

    // =====================================================
    // CARGAR OBSERVADOS
    // =====================================================

    const cargarObservados = useCallback(
        async (forzar = false) => {
            setLoadingObservados(true);

            try {
                const datos = await bajaNominaService.listarObservados({
                    forzar
                });

                setObservados(datos);

                return datos;
            } catch (error) {
                console.error(
                    "Error al cargar observaciones:",
                    error
                );

                throw error;
            } finally {
                setLoadingObservados(false);
            }
        },
        []
    );

    // =====================================================
    // PROCESAR BAJA DE NÓMINA
    // =====================================================

    const procesarBajaNomina = useCallback(
        async (idBajaNomina, idObservado) => {
            setProcesando(true);

            try {
                const resultado = await bajaNominaService.procesar(
                    idBajaNomina,
                    idObservado
                );

                // Actualización inmediata del registro en pantalla.
                setBajasNomina((anteriores) =>
                    anteriores.map((baja) =>
                        baja.id_baja_nomina ===
                            resultado.id_baja_nomina
                            ? resultado
                            : baja
                    )
                );

                return resultado;
            } catch (error) {
                console.error(
                    "Error al procesar baja de nómina:",
                    error
                );

                throw error;
            } finally {
                setProcesando(false);
            }
        },
        []
    );

    // =====================================================
    // COMPLETAR BAJA DE NÓMINA
    // =====================================================

    const completarBajaNomina = useCallback(
        async (idBajaNomina, numeroRecepcion) => {
            setCompletando(true);

            try {
                const resultado = await bajaNominaService.completar(
                    idBajaNomina,
                    numeroRecepcion
                );

                setBajasNomina((actuales) =>
                    actuales.map((baja) =>
                        baja.id_baja_nomina === idBajaNomina
                            ? resultado
                            : baja
                    )
                );

                return resultado;
            } catch (error) {
                console.error(
                    "Error al completar baja de nómina:",
                    error
                );

                throw error;
            } finally {
                setCompletando(false);
            }
        },
        []
    );

    // =====================================================
    // CARGAR TODO
    // Reutiliza la caché de cada listado.
    // =====================================================

    const cargarTodo = useCallback(
        async (forzar = false) => {
            const resultados = await Promise.allSettled([
                cargarBajasNomina(forzar),
                cargarDatosFormulario(forzar),
                cargarObservados(forzar)
            ]);

            // Los errores individuales ya se registraron.
            // No impedimos cargar los otros listados.
            return resultados;
        },
        [
            cargarBajasNomina,
            cargarDatosFormulario,
            cargarObservados
        ]
    );

    // =====================================================
    // CARGA INICIAL Y SINCRONIZACIÓN
    // =====================================================

    useEffect(() => {
        let activo = true;

        const cargarInicial = async () => {
            const resultados = await Promise.allSettled([
                bajaNominaService.listar(),
                bajaNominaService.listarEmpresas(),
                bajaNominaService.listarObservados()
            ]);

            if (!activo) {
                return;
            }

            const [resultadoBajas, resultadoEmpresas, resultadoObservados] =
                resultados;

            if (resultadoBajas.status === "fulfilled") {
                setBajasNomina(resultadoBajas.value);
            }

            if (resultadoEmpresas.status === "fulfilled") {
                setEmpresas(resultadoEmpresas.value);
            }

            if (resultadoObservados.status === "fulfilled") {
                setObservados(resultadoObservados.value);
            }

            setLoading(false);
        };

        const manejarActualizacionBajas = async () => {
            try {
                const datos = await bajaNominaService.listar({
                    forzar: true
                });

                if (activo) {
                    setBajasNomina(datos);
                }
            } catch (error) {
                console.error(
                    "Error al actualizar bajas de nómina:",
                    error
                );
            }
        };

        const manejarActualizacionEmpresas = async () => {
            try {
                const datos = await bajaNominaService.listarEmpresas({
                    forzar: true
                });

                if (activo) {
                    setEmpresas(datos);
                }
            } catch (error) {
                console.error(
                    "Error al actualizar empresas del formulario:",
                    error
                );
            }
        };

        window.addEventListener(
            bajaNominaService.eventoActualizacion,
            manejarActualizacionBajas
        );

        window.addEventListener(
            empresaService.eventoActualizacion,
            manejarActualizacionEmpresas
        );

        cargarInicial();

        return () => {
            activo = false;

            window.removeEventListener(
                bajaNominaService.eventoActualizacion,
                manejarActualizacionBajas
            );

            window.removeEventListener(
                empresaService.eventoActualizacion,
                manejarActualizacionEmpresas
            );
        };
    }, []);

    // =====================================================
    // RETORNO
    // =====================================================

    return {
        bajasNomina,
        empresas,
        observados,

        loading,
        loadingDatos,
        loadingObservados,
        procesando,
        completando,

        cargarBajasNomina,
        cargarDatosFormulario,
        cargarObservados,
        procesarBajaNomina,
        completarBajaNomina,
        cargarTodo
    };
}

export default useBajaNomina;
