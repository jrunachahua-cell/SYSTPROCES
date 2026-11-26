import { useState }

    from "react";

import { useNavigate }

    from "react-router-dom";

import Swal

    from "sweetalert2";

import AuthService

    from "../../services/authService";

import useAuth

    from "../../hooks/useAuth";

function LoginForm() {

    const navigate = useNavigate();

    const { login } = useAuth();

    const [usuario, setUsuario] = useState("");

    const [password, setPassword] = useState("");

    const ingresar = async (e) => {

        e.preventDefault();

        try {

            const data = await AuthService.login(
                usuario,
                password
            );

            console.log("RESPUESTA:", data);

            login(data.access_token);

            navigate("/dashboard");

        }

        catch (error) {

            console.log("ERROR:", error);

            console.log("RESPONSE:", error.response);

            console.log("DATA:", error.response?.data);

            Swal.fire({
                icon: "error",
                title: "Error",
                text: error.response?.data?.detail || error.message
            });

        }

    };

    return (

        <form onSubmit={ingresar}>

            <input

                placeholder="Usuario"

                value={usuario}

                onChange={(e) =>

                    setUsuario(e.target.value)}

            />

            <br /><br />

            <input

                type="password"

                placeholder="Contraseña"

                value={password}

                onChange={(e) =>

                    setPassword(e.target.value)}

            />

            <br /><br />

            <button>

                Ingresar

            </button>

        </form>

    );

}

export default LoginForm;