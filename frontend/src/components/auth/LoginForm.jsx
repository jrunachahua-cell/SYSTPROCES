import { useState } from "react";
import "../../styles/loginForm.css";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import Swal from "sweetalert2";

import {

    FaUser,
    FaLock,
    FaEye,
    FaEyeSlash,
    FaSignInAlt

} from "react-icons/fa";

import AuthService from "../../services/authService";

import useAuth from "../../hooks/useAuth";

function LoginForm() {

    const navigate = useNavigate();

    const { login } = useAuth();

    const [usuario, setUsuario] = useState("");

    const [password, setPassword] = useState("");

    const [mostrarPassword, setMostrarPassword] = useState(false);

    const [loading, setLoading] = useState(false);

    const ingresar = async (e) => {

        e.preventDefault();

        setLoading(true);

        try {

            const data = await AuthService.login(

                usuario,

                password

            );

            login(data.access_token);

            Swal.fire({

                icon: "success",

                title: "Bienvenido",

                text: "Inicio de sesión correcto",

                timer: 1200,

                showConfirmButton: false

            });

            navigate("/inicio");

        }

        catch (error) {

            Swal.fire({

                icon: "error",

                title: "Error",

                text:

                    error.response?.data?.detail ||

                    "Usuario o contraseña incorrectos."

            });

        }

        finally {

            setLoading(false);

        }

    };

    return (

        <motion.form

            className="login-form"

            onSubmit={ingresar}

            initial={{ opacity: 0 }}

            animate={{ opacity: 1 }}

            transition={{ delay: .6 }}

        >

            <motion.div

                initial={{ opacity: 0, y: -20 }}

                animate={{ opacity: 1, y: 0 }}

                transition={{ delay: .2 }}

            >

                <h2>Iniciar Sesión</h2>

                <p>Bienvenido nuevamente</p>

            </motion.div>

            <motion.div

                initial={{ opacity: 0, y: 20 }}

                animate={{ opacity: 1, y: 0 }}

                transition={{ delay: .4 }}

                className="input-group"

            >

                <FaUser className="input-icon" />

                <input

                    type="text"

                    required

                    value={usuario}

                    onChange={(e) => setUsuario(e.target.value)}

                />

                <label>Usuario</label>

            </motion.div>

            <motion.div

                initial={{ opacity: 0, y: 20 }}

                animate={{ opacity: 1, y: 0 }}

                transition={{ delay: .6 }}

                className="input-group"

            >

                <FaLock className="input-icon" />

                <input

                    type={mostrarPassword ? "text" : "password"}

                    required

                    value={password}

                    onChange={(e) => setPassword(e.target.value)}

                />

                <label>Contraseña</label>

                <button

                    type="button"

                    className="show-password"

                    onClick={() =>

                        setMostrarPassword(!mostrarPassword)

                    }

                >

                    {

                        mostrarPassword

                            ? <FaEyeSlash />

                            : <FaEye />

                    }

                </button>

            </motion.div>

            <motion.div

                className="login-options"

                initial={{ opacity: 0 }}

                animate={{ opacity: 1 }}

                transition={{ delay: .8 }}

            >

                <label>

                    <input type="checkbox" />

                    Recordarme

                </label>

                <a href="#">

                    ¿Olvidó su contraseña?

                </a>

            </motion.div>

            <motion.button

                className="btn-login"

                disabled={loading}

                initial={{ opacity: 0, y: 20 }}

                animate={{ opacity: 1, y: 0 }}

                transition={{ delay: 1 }}

            >

                {

                    loading

                        ? "Ingresando..."

                        :

                        <>

                            <FaSignInAlt />

                            &nbsp;

                            Ingresar

                        </>

                }

            </motion.button>

        </motion.form>

    );

}

export default LoginForm;