import "../../styles/dashboard/dashboardCards.css";
import useAuth from "../../hooks/useAuth";

function WelcomeCard() {

    const { usuario } = useAuth();

    const hora = new Date().getHours();

    let saludo = "Buenas noches";

    if (hora < 12) {

        saludo = "Buenos días";

    }

    else if (hora < 19) {

        saludo = "Buenas tardes";

    }

    return (

        <div className="welcome-card">

            <div>

                <h2>

                    👋 {saludo},

                    {" "}

                    {usuario?.sub || "Usuario"}

                </h2>

                <p>

                    Bienvenido nuevamente a

                    <strong>

                        {" "}SystProces

                    </strong>

                </p>

            </div>

        </div>

    );

}

export default WelcomeCard;