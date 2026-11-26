import {
    useState
} from "react";

import "../../styles/empresa/empresaModal.css";

import Modal
    from "../common/Modal";

import EmpresaForm
    from "./EmpresaForm";

import SuccessDialog
    from "../common/SuccessDialog";


function EmpresaModal({

    open,

    onClose,

    empresa = null,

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


    // =====================================================
    // ÉXITO DEL FORMULARIO
    // =====================================================

    const handleSuccess = async (
        fueActualizacion
    ) => {

        try {

            // =================================================
            // ACTUALIZAR LISTADO
            // =================================================

            if (onSuccess) {

                await onSuccess();

            }


            // =================================================
            // MENSAJE
            // =================================================

            if (fueActualizacion) {

                setMensajeExito(
                    "La empresa fue actualizada correctamente."
                );

            }

            else {

                setMensajeExito(
                    "La empresa fue creada correctamente."
                );

            }


            setMostrarExito(true);

        }

        catch (error) {

            console.error(
                "Error al actualizar el listado:",
                error
            );

        }

    };


    // =====================================================
    // CERRAR ÉXITO
    // =====================================================

    const cerrarExito = () => {

        setMostrarExito(false);

        onClose();

    };


    // =====================================================
    // RENDER
    // =====================================================

    return (

        <>

            <Modal

                open={
                    open &&
                    !mostrarExito
                }

                onClose={onClose}

                title={

                    empresa

                        ? "Editar Empresa"

                        : "Nueva Empresa"

                }

                width="950px"

            >

                <div className="empresa-modal-content">

                    <EmpresaForm

                        empresa={empresa}

                        onClose={onClose}

                        onSuccess={handleSuccess}

                    />

                </div>

            </Modal>


            <SuccessDialog

                open={mostrarExito}

                title={

                    empresa

                        ? "Empresa actualizada"

                        : "Empresa creada"

                }

                message={mensajeExito}

                onClose={cerrarExito}

            />

        </>

    );

}


export default EmpresaModal;