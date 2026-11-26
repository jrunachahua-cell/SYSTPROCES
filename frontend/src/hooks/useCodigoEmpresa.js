
import {
    useCallback,
    useEffect,
    useState
} from "react";

import codigoEmpresaService from "../services/codigoEmpresaService";
import empresaService from "../services/empresaService";

function useCodigoEmpresa({ habilitado = true } = {}) {
    const [codigosEmpresa, setCodigosEmpresa] = useState([]);
    const [empresas, setEmpresas] = useState([]);
    const [tiposServicio, setTiposServicio] = useState([]);
    const [condiciones, setCondiciones] = useState([]);

    const [loading, setLoading] = useState(habilitado);
    const [loadingDatos, setLoadingDatos] = useState(false);

    // =====================================================
    // CARGAR CÓDIGOS DE EMPRESA
    // =====================================================

    const cargarCodigosEmpresa = useCallback(
        async (forzar = false) => {
            if (!habilitado) return [];

            setLoading(true);

            try {
                const datos = await codigoEmpresaService.listar({
                    forzar
                });

                setCodigosEmpresa(datos);

                return datos;
            } catch (error) {
                console.error(
                    "Error al cargar códigos de empresa:",
                    error
                );

                throw error;
            } finally {
                setLoading(false);
            }
        },
        [habilitado]
    );

    // =====================================================
    // CARGAR DATOS PARA FORMULARIO
    // =====================================================

    const cargarDatosFormulario = useCallback(
        async (forzar = false) => {
            if (!habilitado) {
                return {
                    empresas: [],
                    tiposServicio: [],
                    condiciones: []
                };
            }

            setLoadingDatos(true);

            try {
                const resultados = await Promise.allSettled([
                    codigoEmpresaService.listarEmpresas({ forzar }),
                    codigoEmpresaService.listarTiposServicio({ forzar }),
                    codigoEmpresaService.listarCondiciones({ forzar })
                ]);

                const [
                    resultadoEmpresas,
                    resultadoTipos,
                    resultadoCondiciones
                ] = resultados;

                if (resultadoEmpresas.status === "fulfilled") {
                    setEmpresas(resultadoEmpresas.value);
                }

                if (resultadoTipos.status === "fulfilled") {
                    setTiposServicio(resultadoTipos.value);
                }

                if (resultadoCondiciones.status === "fulfilled") {
                    setCondiciones(resultadoCondiciones.value);
                }

                const error = resultados.find(
                    (resultado) => resultado.status === "rejected"
                );

                if (error) {
                    throw error.reason;
                }

                return {
                    empresas: resultadoEmpresas.value,
                    tiposServicio: resultadoTipos.value,
                    condiciones: resultadoCondiciones.value
                };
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
        [habilitado]
    );

    // =====================================================
    // CARGAR TODO
    // =====================================================

    const cargarTodo = useCallback(
        async (forzar = false) => {
            if (!habilitado) return [];

            return Promise.allSettled([
                cargarCodigosEmpresa(forzar),
                cargarDatosFormulario(forzar)
            ]);
        },
        [
            habilitado,
            cargarCodigosEmpresa,
            cargarDatosFormulario
        ]
    );

    // =====================================================
    // CARGA INICIAL Y SINCRONIZACIÓN
    // =====================================================

    useEffect(() => {
        let activo = true;

        if (!habilitado) {
            setCodigosEmpresa([]);
            setEmpresas([]);
            setTiposServicio([]);
            setCondiciones([]);
            setLoading(false);
            setLoadingDatos(false);

            return () => {
                activo = false;
            };
        }

        setLoading(true);

        const cargarInicial = async () => {
            const resultados = await Promise.allSettled([
                codigoEmpresaService.listar(),
                codigoEmpresaService.listarEmpresas(),
                codigoEmpresaService.listarTiposServicio(),
                codigoEmpresaService.listarCondiciones()
            ]);

            if (!activo) return;

            const [
                resultadoCodigos,
                resultadoEmpresas,
                resultadoTipos,
                resultadoCondiciones
            ] = resultados;

            if (resultadoCodigos.status === "fulfilled") {
                setCodigosEmpresa(resultadoCodigos.value);
            } else {
                console.error(
                    "Error al cargar códigos de empresa:",
                    resultadoCodigos.reason
                );
            }

            if (resultadoEmpresas.status === "fulfilled") {
                setEmpresas(resultadoEmpresas.value);
            } else {
                console.error(
                    "Error al cargar empresas:",
                    resultadoEmpresas.reason
                );
            }

            if (resultadoTipos.status === "fulfilled") {
                setTiposServicio(resultadoTipos.value);
            } else {
                console.error(
                    "Error al cargar tipos de servicio:",
                    resultadoTipos.reason
                );
            }

            if (resultadoCondiciones.status === "fulfilled") {
                setCondiciones(resultadoCondiciones.value);
            } else {
                console.error(
                    "Error al cargar condiciones:",
                    resultadoCondiciones.reason
                );
            }

            setLoading(false);
        };

        const manejarCambioCodigos = async () => {
            try {
                const datos = await codigoEmpresaService.listar({
                    forzar: true
                });

                if (activo) {
                    setCodigosEmpresa(datos);
                }
            } catch (error) {
                console.error(
                    "Error al actualizar códigos de empresa:",
                    error
                );
            }
        };

        const manejarCambioEmpresas = async () => {
            try {
                const datos = await codigoEmpresaService.listarEmpresas({
                    forzar: true
                });

                if (activo) {
                    setEmpresas(datos);
                }
            } catch (error) {
                console.error(
                    "Error al actualizar empresas:",
                    error
                );
            }
        };

        window.addEventListener(
            codigoEmpresaService.eventoActualizacion,
            manejarCambioCodigos
        );

        window.addEventListener(
            empresaService.eventoActualizacion,
            manejarCambioEmpresas
        );

        cargarInicial();

        return () => {
            activo = false;

            window.removeEventListener(
                codigoEmpresaService.eventoActualizacion,
                manejarCambioCodigos
            );

            window.removeEventListener(
                empresaService.eventoActualizacion,
                manejarCambioEmpresas
            );
        };
    }, [habilitado]);

    return {
        codigosEmpresa,
        empresas,
        tiposServicio,
        condiciones,
        loading,
        loadingDatos,
        cargarCodigosEmpresa,
        cargarDatosFormulario,
        cargarTodo
    };
}

export default useCodigoEmpresa;
