import {
    FaCheckCircle
} from "react-icons/fa";

import "../../styles/common/successDialog.css";


function SuccessDialog({

    open,

    title = "Operación exitosa",

    message = "La operación se realizó correctamente.",

    onClose

}) {

    if (!open) {

        return null;

    }


    return (

        <div className="success-dialog-overlay">

            <div className="success-dialog">


                <div className="success-dialog-icon">

                    <FaCheckCircle />

                </div>


                <h2>

                    {title}

                </h2>


                <p>

                    {message}

                </p>


                <button

                    type="button"

                    className="success-dialog-button"

                    onClick={onClose}

                >

                    Aceptar

                </button>


            </div>

        </div>

    );

}


export default SuccessDialog;