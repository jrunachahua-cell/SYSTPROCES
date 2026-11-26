
import {
    useCallback,
    useEffect,
    useState
} from "react";

import usuarioService from "../services/usuarioService";

function useUsuarios() {

    const [usuarios, setUsuarios] = useState([]);
    const [loading, setLoading] = useState(true);

    // =====================================================
    // CARGAR USUARIOS
    // =====================================================

    const cargarUsuarios = useCallback(
        async (forzar = false) => {
            setLoading(true);

            try {
                const data = await usuarioService.listar({
                    forzar
                });

                setUsuarios(
                    Array.isArray(data) ? data : []
                );

                return data;
            } catch (error) {
                console.error(
                    "Error al cargar usuarios:",
                    error
                );

                // No borrar los datos que ya estaban cargados.
                throw error;
            } finally {
                setLoading(false);
            }
        },
        []
    );

    // =====================================================
    // CARGA INICIAL Y SINCRONIZACIÓN
    // =====================================================

    useEffect(() => {
        let activo = true;

        const cargarInicial = async () => {
            try {
                const data = await usuarioService.listar();

                if (activo) {
                    setUsuarios(
                        Array.isArray(data) ? data : []
                    );
                }
            } catch (error) {
                console.error(
                    "Error al cargar usuarios:",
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
                const data = await usuarioService.listar({
                    forzar: true
                });

                if (activo) {
                    setUsuarios(
                        Array.isArray(data) ? data : []
                    );
                }
            } catch (error) {
                console.error(
                    "Error al actualizar usuarios:",
                    error
                );
            }
        };

        window.addEventListener(
            usuarioService.eventoActualizacion,
            manejarActualizacion
        );

        cargarInicial();

        return () => {
            activo = false;

            window.removeEventListener(
                usuarioService.eventoActualizacion,
                manejarActualizacion
            );
        };
    }, []);

    // =====================================================
    // RETORNO
    // =====================================================

    return {
        usuarios,
        loading,
        cargarUsuarios
    };
}

export default useUsuarios;
