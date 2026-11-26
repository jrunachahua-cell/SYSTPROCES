
import {
    useCallback,
    useEffect,
    useState
} from "react";

import empresaService from "../services/empresaService";

function useEmpresas() {

    const [empresas, setEmpresas] = useState([]);

    const [loading, setLoading] = useState(true);

    const [cargandoMasivo, setCargandoMasivo] = useState(false);

    // =====================================================
    // CARGAR EMPRESAS
    // Por defecto utiliza la caché.
    // forzar = true consulta nuevamente la API.
    // =====================================================

    const cargarEmpresas = useCallback(
        async (forzar = false) => {

            setLoading(true);

            try {
                const data = await empresaService.listar({
                    forzar
                });

                setEmpresas(
                    Array.isArray(data) ? data : []
                );

                return data;
            } catch (error) {
                console.error(
                    "Error al cargar empresas:",
                    error
                );

                // No borrar los datos anteriores si falla la consulta.
                throw error;
            } finally {
                setLoading(false);
            }
        },
        []
    );

    // =====================================================
    // CARGA MASIVA DE EMPRESAS
    // El servicio invalida la caché al terminar.
    // El evento actualizará la tabla automáticamente.
    // =====================================================

    const cargarMasivo = useCallback(
        async (archivo) => {

            try {
                setCargandoMasivo(true);

                return await empresaService.cargarMasivo(
                    archivo
                );
            } catch (error) {
                console.error(
                    "Error en carga masiva de empresas:",
                    error
                );

                throw error;
            } finally {
                setCargandoMasivo(false);
            }
        },
        []
    );

    // =====================================================
    // CARGA INICIAL Y ACTUALIZACIONES
    // =====================================================

    useEffect(() => {
        let activo = true;

        const cargarInicial = async () => {
            try {
                const data = await empresaService.listar();

                if (activo) {
                    setEmpresas(
                        Array.isArray(data) ? data : []
                    );
                }
            } catch (error) {
                console.error(
                    "Error al cargar empresas:",
                    error
                );
            } finally {
                if (activo) {
                    setLoading(false);
                }
            }
        };

        const manejarActualizacion = async () => {
            try {
                await cargarEmpresas(true);
            } catch {
                // Se conservan los datos anteriores si falla la API.
            }
        };

        window.addEventListener(
            empresaService.eventoActualizacion,
            manejarActualizacion
        );

        cargarInicial();

        return () => {
            activo = false;

            window.removeEventListener(
                empresaService.eventoActualizacion,
                manejarActualizacion
            );
        };
    }, [cargarEmpresas]);

    return {
        empresas,
        loading,
        cargandoMasivo,
        cargarEmpresas,
        cargarMasivo
    };
}

export default useEmpresas;
