import logo from "../../assets/images/logo.png";

import "../../styles/logo.css";

function Logo() {

    return (

        <div className="login-logo">

            <img
                src={logo}
                alt="Logo"
            />

            <h1>SystProces</h1>

            <p>

                Sistema Documental

            </p>

        </div>

    );

}

export default Logo;