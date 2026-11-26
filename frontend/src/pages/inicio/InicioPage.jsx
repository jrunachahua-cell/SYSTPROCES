import WelcomeCard from "../../components/dashboard/WelcomeCard";

import InicioArea from "../../components/inicio/InicioArea";
import InicioServicios from "../../components/inicio/InicioServicios";
import InicioActividades from "../../components/inicio/InicioActividades";

import "../../styles/inicio/inicio.css";

function Inicio() {

    return (

        <>

            <WelcomeCard />

            <InicioArea />

            <InicioServicios />

            <InicioActividades />

        </>

    );

}

export default Inicio;
