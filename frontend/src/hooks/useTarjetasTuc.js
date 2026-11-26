
import {
    useCallback,
    useEffect,
    useState
} from "react";

import tarjetaTucService from "../services/tarjetaTucService";

function useTarjetasTuc() {

    const [tarjetas, setTarjetas] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // =====================================================
    // CARGAR TARJETAS TUC
    // =====================================================

    const cargarTarjetas = useCallback(
        async (forzar = false) => {
            setLoading(true);
            setError("");

            try {
                const data = await tarjetaTucService.listar({
                    forzar
                });

                setTarjetas(
                    Array.isArray(data) ? data : []
                );

                return data;
            } catch (err) {
                console.error(
                    "Error al cargar tarjetas TUC:",
                    err
                );

                setError(
                    err?.response?.data?.detail ||
                    "No se pudieron cargar las tarjetas TUC."
                );

                // No borrar los datos que ya estaban cargados.
                throw err;
            } finally {
                setLoading(false);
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
                const data = await tarjetaTucService.listar();

                if (activo) {
                    setTarjetas(
                        Array.isArray(data) ? data : []
                    );
                    setError("");
                }
            } catch (err) {
                if (activo) {
                    console.error(
                        "Error al cargar tarjetas TUC:",
                        err
                    );

                    setError(
                        err?.response?.data?.detail ||
                        "No se pudieron cargar las tarjetas TUC."
                    );
                }
            } finally {
                if (activo) {
                    setLoading(false);
                }
            }
        };

        const manejarActualizacion = async () => {
            try {
                const data = await tarjetaTucService.listar({
                    forzar: true
                });

                if (activo) {
                    setTarjetas(
                        Array.isArray(data) ? data : []
                    );
                    setError("");
                }
            } catch (err) {
                if (activo) {
                    console.error(
                        "Error al actualizar tarjetas TUC:",
                        err
                    );

                    setError(
                        err?.response?.data?.detail ||
                        "No se pudieron actualizar las tarjetas TUC."
                    );
                }
            }
        };

        window.addEventListener(
            tarjetaTucService.eventoActualizacion,
            manejarActualizacion
        );

        cargarInicial();

        return () => {
            activo = false;

            window.removeEventListener(
                tarjetaTucService.eventoActualizacion,
                manejarActualizacion
            );
        };
    }, []);

    // =====================================================
    // TOTAL
    // =====================================================

    const total = tarjetas.length;

    // =====================================================
    // DEVUELTAS POR BAJA
    // =====================================================

    const devueltas = tarjetas.filter((tarjeta) => {
        const condicion = String(
            tarjeta.condicion_tarjeta || ""
        ).toLowerCase();

        return (
            condicion.includes("devuelta") &&
            condicion.includes("baja")
        );
    }).length;

    // =====================================================
    // ERRORES DE IMPRESIÓN
    // =====================================================

    const erroresImpresion = tarjetas.filter(
        (tarjeta) =>
            tarjeta.id_tipo_error_impresion !== null &&
            tarjeta.id_tipo_error_impresion !== undefined
    ).length;

    // =====================================================
    // RETORNO
    // =====================================================

    return {
        tarjetas,
        loading,
        error,
        total,
        devueltas,
        erroresImpresion,
        cargarTarjetas
    };
}

export default useTarjetasTuc;
