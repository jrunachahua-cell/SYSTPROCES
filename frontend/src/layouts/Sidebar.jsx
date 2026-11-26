import { useState } from "react";
import { NavLink } from "react-router-dom";

import {
    FaHome,
    FaIdCard,
    FaUsers,
    FaBuilding,
    FaChartBar,
    FaCog,
    FaListAlt
} from "react-icons/fa";

import usePermisos from "../hooks/usePermisos";
import "../styles/sidebar.css";

function Sidebar() {
    const [isHovered, setIsHovered] = useState(false);

    const { cargando, tienePermiso } = usePermisos();

    const sidebarClass = [
        "sidebar",
        isHovered ? "expanded" : "collapsed"
    ].join(" ");

    const handleMouseEnter = () => {
        setIsHovered(true);
    };

    const handleMouseLeave = () => {
        setIsHovered(false);
    };

    return (
        <aside
            className={sidebarClass}
            onMouseEnter={handleMouseEnter}
            onMouseLeave={handleMouseLeave}
            aria-label="Menú principal"
        >
            <div className="sidebar-content">

                {/* LOGO INSTITUCIONAL */}
                <div className="logo">
                    <img
                        src="/logo.png"
                        alt="Logo institucional"
                        className="logo-img"
                    />

                    <div className="logo-text">
                        <h1>SGi</h1>
                        <span>Sistema Documental</span>
                    </div>
                </div>

                {/* NAVEGACIÓN */}
                {!cargando && (
                    <nav aria-label="Navegación principal">

                        {tienePermiso("Inicio", "ver") && (
                            <NavLink
                                to="/inicio"
                                title="INICIO"
                            >
                                <FaHome className="menu-icon" />
                                <span>INICIO</span>
                            </NavLink>
                        )}

                        {tienePermiso("PadronFlotaTuristica", "ver") && (
                            <NavLink
                                to="/gestion-padrones"
                                title="PADRÓN FLOTA VEHICULAR"
                            >
                                <FaListAlt className="menu-icon" />
                                <span>PADRÓN FLOTA VEHICULAR</span>
                            </NavLink>
                        )}

                        {tienePermiso("codigoEmpresa", "ver") && (
                            <NavLink
                                to="/codigo-empresa"
                                title="CÓDIGO EMPRESA"
                            >
                                <FaListAlt className="menu-icon" />
                                <span>CÓDIGO EMPRESA</span>
                            </NavLink>
                        )}

                        {tienePermiso("Empresa", "ver") && (
                            <NavLink
                                to="/empresas"
                                title="EMPRESAS"
                            >
                                <FaBuilding className="menu-icon" />
                                <span>EMPRESAS</span>
                            </NavLink>
                        )}

                        {tienePermiso("BajaNomina", "ver") && (
                            <NavLink
                                to="/baja-nomina"
                                title="BAJA NÓMINA CONDUCTORES"
                            >
                                <FaUsers className="menu-icon" />
                                <span>BAJA NÓMINA CONDUCTORES</span>
                            </NavLink>
                        )}

                        {tienePermiso("tarjetaTUC", "ver") && (
                            <NavLink
                                to="/tarjetas-tuc"
                                title="TARJETA TUC"
                            >
                                <FaIdCard className="menu-icon" />
                                <span>TARJETA TUC</span>
                            </NavLink>
                        )}

                        {tienePermiso("Usuarios", "ver") && (
                            <NavLink
                                to="/usuarios"
                                title="USUARIOS"
                            >
                                <FaUsers className="menu-icon" />
                                <span>USUARIOS</span>
                            </NavLink>
                        )}

                        {tienePermiso("dashboar", "ver") && (
                            <NavLink
                                to="/dashboard"
                                title="DASHBOARD"
                            >
                                <FaChartBar className="menu-icon" />
                                <span>DASHBOARD</span>
                            </NavLink>
                        )}

                        {tienePermiso("reportes", "ver") && (
                            <NavLink
                                to="/reportes/baja-nomina"
                                title="REPORTES"
                            >
                                <FaChartBar className="menu-icon" />
                                <span>REPORTES</span>
                            </NavLink>
                        )}

                    </nav>
                )}
            </div>

            {/* PIE DEL SIDEBAR */}
            <div className="sidebar-user">
                <p>V.1.0.0</p>
            </div>
        </aside>
    );
}

export default Sidebar;