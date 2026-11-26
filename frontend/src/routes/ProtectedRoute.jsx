
import {
    Navigate,
    Outlet,
    useLocation,
} from "react-router-dom";

import useAuth from "../hooks/useAuth";
import usePermisos from "../hooks/usePermisos";

function ProtectedRoute({
    modulo,
    accion = "ver",
    children,
}) {
    const { token, user } = useAuth();
    const location = useLocation();

    const {
        cargando,
        error,
        tienePermiso,
    } = usePermisos();

    if (!token || !user) {
        return (
            <Navigate
                to="/login"
                replace
                state={{ from: location }}
            />
        );
    }

    if (modulo && cargando) {
        return (
            <div className="route-loading">
                <div className="route-loading-spinner" />
                <p>Verificando permisos...</p>
            </div>
        );
    }

    if (modulo && error) {
        return <Navigate to="/login" replace />;
    }

    if (
        modulo &&
        !tienePermiso(modulo, accion)
    ) {
        return (
            <Navigate
                to={
                    location.pathname === "/inicio"
                        ? "/login"
                        : "/inicio"
                }
                replace
            />
        );
    }

    return children ?? <Outlet />;
}

export default ProtectedRoute;
