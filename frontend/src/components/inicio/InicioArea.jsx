import { FaBuilding } from "react-icons/fa";

function InicioArea() {

    return (

        <section className="inicio-section">

            <div className="inicio-info-card">

                <div className="inicio-card-icon inicio-blue">
                    <FaBuilding />
                </div>

                <div className="inicio-card-content">

                    <h2>
                        Área Técnica Funcional de Servicios de Transportes Terrestres
                    </h2>

                    <p>

                        El Área Técnica Funcional de Servicios de Transportes
                        Terrestres es responsable de la gestión, evaluación y
                        control de los procedimientos relacionados con los
                        servicios de transporte terrestre.

                    </p>

                    <p>

                        A través de <strong>SystProces</strong> se centraliza
                        la información y documentación necesaria para el
                        seguimiento de los procedimientos gestionados por el área.

                    </p>

                </div>

            </div>

        </section>

    );

}

export default InicioArea;