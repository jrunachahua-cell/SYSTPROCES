import {
    useState
} from "react";

import "../../styles/tarjetaTuc/tarjetaTucModal.css";

import Modal from "../common/Modal";

import SuccessDialog
    from "../common/SuccessDialog";

import TarjetaTucForm
    from "./TarjetaTucForm";


function TarjetaTucModal({

    open,

    onClose,

    tarjeta = null,

    onSuccess

}) {

    const [
        mostrarExito,
        setMostrarExito
    ] = useState(false);


    const [
        mensajeExito,
        setMensajeExito
    ] = useState("");


    const handleSuccess = async (
        mensaje
    ) => {

        if (onSuccess) {

            await onSuccess();

        }


        setMensajeExito(

            mensaje ||

            (
                tarjeta

                    ? "La tarjeta TUC fue actualizada correctamente."

                    : "La tarjeta TUC fue creada correctamente."
            )

        );


        setMostrarExito(true);

    };


    const cerrarExito = () => {

        setMostrarExito(false);

        onClose();

    };


    return (

        <>

            <Modal

                open={
                    open &&
                    !mostrarExito
                }

                onClose={onClose}

                title={

                    tarjeta

                        ? "Editar Tarjeta TUC"

                        : "Nueva Tarjeta TUC"

                }

                width="950px"

            >

                <div className="tarjeta-tuc-modal-content">

                    <TarjetaTucForm

                        tarjeta={tarjeta}

                        onClose={onClose}

                        onSuccess={handleSuccess}

                    />

                </div>

            </Modal>


            <SuccessDialog

                open={mostrarExito}

                title={

                    tarjeta

                        ? "Tarjeta actualizada"

                        : "Tarjeta creada"

                }

                message={mensajeExito}

                onClose={cerrarExito}

            />

        </>

    );

}


export default TarjetaTucModal;