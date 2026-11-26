import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/header.css";
import useAuth from "../hooks/useAuth";
import { useLayout } from "../context/LayoutContext";
import {
    FaSearch,
    FaChevronDown,
    FaUser,
    FaUserCircle,
    FaCog,
    FaSignOutAlt
} from "react-icons/fa";

import AsistenteFlotante from "../components/Asistente/AsistenteFlotante";

function Header() {

    const { toggleSidebar } = useLayout();

    const { user, logout } = useAuth();

    const navigate = useNavigate();

    const [menuOpen, setMenuOpen] = useState(false);
    const [asistenteOpen, setAsistenteOpen] = useState(false);

    // =========================================
    // CERRAR SESIÓN
    // =========================================

    const handleLogout = () => {

        setMenuOpen(false);

        logout();

        navigate("/");

    };


    return (

        <header className="header">

            {/* =========================================
                IZQUIERDA
            ========================================= */}

            <div className="header-left">

                <h2>
                    Bienvenidos al ATFSTT
                </h2>

            </div>


            {/* =========================================
                BUSCADOR
            ========================================= */}

            <div className="header-center">

                <div className="search-box">

                    <FaSearch />

                    <input
                        type="text"
                        placeholder="Buscar..."
                    />

                </div>

            </div>


            {/* =========================================
                DERECHA
            ========================================= */}

            <div className="header-right">

                {/* ASISTENTE IA */}
                <div className="assistant-container">
                    <button
                        type="button"
                        className={`assistant-trigger ${asistenteOpen ? "assistant-trigger-active" : ""
                            }`}
                        onClick={() => setAsistenteOpen(prev => !prev)}
                        aria-expanded={asistenteOpen}
                    >
                        <FaUserCircle />
                        <span>Asistente IA</span>
                    </button>

                    <AsistenteFlotante
                        abierto={asistenteOpen}
                        onClose={() => setAsistenteOpen(false)}
                    />
                </div>

                {/* =====================================
                    USUARIO
                ===================================== */}

                <div className="user-menu">

                    <button
                        className="user-info"
                        onClick={() => setMenuOpen(!menuOpen)}
                    >

                        <div className="avatar">

                            {
                                user?.usuario
                                    ?.charAt(0)
                                    .toUpperCase()
                                || "U"
                            }

                        </div>


                        <div className="user-text">

                            <strong>

                                {
                                    user?.usuario
                                    || "Usuario"
                                }

                            </strong>

                            <small>

                                {
                                    user?.rol
                                    || "Sin rol"
                                }

                            </small>

                        </div>


                        <FaChevronDown
                            className={
                                menuOpen
                                    ? "chevron-open"
                                    : ""
                            }
                        />

                    </button>


                    {/* =================================
                        DROPDOWN
                    ================================= */}

                    {
                        menuOpen && (

                            <div className="user-dropdown">

                                {/* PERFIL */}

                                <button
                                    onClick={() => {

                                        setMenuOpen(false);

                                        // Por ahora mostramos
                                        // una acción temporal

                                        console.log(
                                            "Mi perfil"
                                        );

                                    }}
                                >

                                    <FaUser />

                                    <span>
                                        Mi perfil
                                    </span>

                                </button>


                                {/* CONFIGURACIÓN */}

                                <button
                                    onClick={() => {

                                        setMenuOpen(false);

                                        navigate(
                                            "/configuracion"
                                        );

                                    }}
                                >

                                    <FaCog />

                                    <span>
                                        Configuración
                                    </span>

                                </button>


                                <div className="dropdown-divider" />


                                {/* CERRAR SESIÓN */}

                                <button
                                    className="logout-button"
                                    onClick={handleLogout}
                                >

                                    <FaSignOutAlt />

                                    <span>
                                        Cerrar sesión
                                    </span>

                                </button>

                            </div>

                        )

                    }

                </div>

            </div>

        </header>

    );

}

export default Header;