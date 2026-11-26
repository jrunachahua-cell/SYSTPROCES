import {
    createContext,
    useCallback,
    useContext,
    useEffect,
    useMemo,
    useRef,
    useState,
} from "react";

import useAuth from "../hooks/useAuth";
import PermisosService from "../services/permisosService";

const PermisosContext = createContext(null);

function convertirBooleano(valor) {
    if (typeof valor === "boolean") return valor;
    if (typeof valor === "number") return valor === 1;

    if (typeof valor === "string") {
        return ["true", "1", "si", "sí"].includes(
            valor.trim().toLowerCase()
        );
    }

    return false;
}

function normalizarPermiso(item) {
    return {
        modulo: item.Modulo ?? item.modulo,
        ver: convertirBooleano(
            item.PuedeVer ?? item.puede_ver
        ),
        crear: convertirBooleano(
            item.PuedeCrear ?? item.puede_crear
        ),
        editar: convertirBooleano(
            item.PuedeEditar ?? item.puede_editar
        ),
    };
}

export function PermisosProvider({ children }) {
    const { token, logout } = useAuth();

    const [permisos, setPermisos] = useState([]);
    const [cargando, setCargando] = useState(Boolean(token));
    const [error, setError] = useState(false);

    const tokenCargadoRef = useRef(null);
    const peticionRef = useRef(null);

    const cargarPermisos = useCallback(async (forzar = false) => {
        if (!token) {
            tokenCargadoRef.current = null;
            peticionRef.current = null;

            setPermisos([]);
            setError(false);
            setCargando(false);

            return;
        }

        if (
            !forzar &&
            tokenCargadoRef.current === token
        ) {
            return;
        }

        // Reutilizar una petición que ya está en curso
        // para el mismo token.
        if (
            !forzar &&
            peticionRef.current?.token === token
        ) {
            return peticionRef.current.promise;
        }

        setCargando(true);
        setError(false);

        const promesa = (async () => {
            try {
                const data =
                    await PermisosService.obtenerMisPermisos();

                // Ignorar resultados de una sesión anterior.
                if (token !== localStorage.getItem("token")) {
                    return;
                }

                const lista = Array.isArray(data)
                    ? data
                    : data?.permisos ?? data?.items ?? [];

                setPermisos(lista.map(normalizarPermiso));
                tokenCargadoRef.current = token;
                setError(false);
            } catch (err) {
                if (token !== localStorage.getItem("token")) {
                    return;
                }

                setPermisos([]);
                tokenCargadoRef.current = null;
                setError(true);

                if (err.response?.status === 401) {
                    logout();
                }
            } finally {
                if (peticionRef.current?.token === token) {
                    peticionRef.current = null;
                }

                if (token === localStorage.getItem("token")) {
                    setCargando(false);
                }
            }
        })();

        peticionRef.current = {
            token,
            promise: promesa,
        };

        return promesa;
    }, [token, logout]);

    useEffect(() => {
        if (!token) {
            tokenCargadoRef.current = null;
            peticionRef.current = null;

            setPermisos([]);
            setError(false);
            setCargando(false);

            return;
        }

        if (tokenCargadoRef.current === token) {
            setCargando(false);
            return;
        }

        cargarPermisos();
    }, [token, cargarPermisos]);

    const tienePermiso = useCallback(
        (modulo, accion = "ver") => {
            const permiso = permisos.find(
                (item) => item.modulo === modulo
            );

            return permiso
                ? Boolean(permiso[accion])
                : false;
        },
        [permisos]
    );

    const recargarPermisos = useCallback(
        () => cargarPermisos(true),
        [cargarPermisos]
    );

    const valor = useMemo(
        () => ({
            permisos,
            cargando,
            error,
            tienePermiso,
            recargarPermisos,
        }),
        [
            permisos,
            cargando,
            error,
            tienePermiso,
            recargarPermisos,
        ]
    );

    return (
        <PermisosContext.Provider value={valor}>
            {children}
        </PermisosContext.Provider>
    );
}

export function usePermisosContext() {
    const contexto = useContext(PermisosContext);

    if (!contexto) {
        throw new Error(
            "usePermisos debe utilizarse dentro de PermisosProvider."
        );
    }

    return contexto;
}
