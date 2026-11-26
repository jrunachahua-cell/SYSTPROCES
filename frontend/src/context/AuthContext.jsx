import {
    createContext,
    useCallback,
    useEffect,
    useState,
} from "react";

import { jwtDecode } from "jwt-decode";

export const AuthContext = createContext();

function obtenerSesion() {
    const token = localStorage.getItem("token");

    if (!token) {
        return {
            token: null,
            user: null,
        };
    }

    try {
        const decoded = jwtDecode(token);
        const fechaActual = Date.now() / 1000;

        if (!decoded.exp || decoded.exp <= fechaActual) {
            localStorage.removeItem("token");

            return {
                token: null,
                user: null,
            };
        }

        return {
            token,
            user: decoded,
        };
    } catch {
        localStorage.removeItem("token");

        return {
            token: null,
            user: null,
        };
    }
}

export function AuthProvider({ children }) {
    const [sesion, setSesion] = useState(obtenerSesion);

    const cerrarSesion = useCallback(() => {
        localStorage.removeItem("token");

        setSesion({
            token: null,
            user: null,
        });
    }, []);

    const login = useCallback((jwt) => {
        try {
            const decoded = jwtDecode(jwt);

            if (
                !decoded.exp ||
                decoded.exp <= Date.now() / 1000
            ) {
                throw new Error("El token está vencido.");
            }

            localStorage.setItem("token", jwt);

            setSesion({
                token: jwt,
                user: decoded,
            });
        } catch (error) {
            localStorage.removeItem("token");

            setSesion({
                token: null,
                user: null,
            });

            throw error;
        }
    }, []);

    useEffect(() => {
        if (!sesion.token) {
            return undefined;
        }

        const comprobarToken = () => {
            try {
                const decoded = jwtDecode(sesion.token);

                if (
                    !decoded.exp ||
                    decoded.exp <= Date.now() / 1000
                ) {
                    cerrarSesion();
                }
            } catch {
                cerrarSesion();
            }
        };

        comprobarToken();

        const intervalo = window.setInterval(
            comprobarToken,
            10000
        );

        window.addEventListener("focus", comprobarToken);

        return () => {
            window.clearInterval(intervalo);
            window.removeEventListener(
                "focus",
                comprobarToken
            );
        };
    }, [sesion.token, cerrarSesion]);

    useEffect(() => {
        const manejarSesionExpirada = () => {
            cerrarSesion();
        };

        window.addEventListener(
            "auth:unauthorized",
            manejarSesionExpirada
        );

        return () => {
            window.removeEventListener(
                "auth:unauthorized",
                manejarSesionExpirada
            );
        };
    }, [cerrarSesion]);


    return (
        <AuthContext.Provider
            value={{
                token: sesion.token,
                user: sesion.user,
                login,
                logout: cerrarSesion,
            }}
        >
            {children}
        </AuthContext.Provider>
    );
}
