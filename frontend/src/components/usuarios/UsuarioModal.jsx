import Modal from "../common/Modal";
import UsuarioForm from "./UsuarioForm";

function UsuarioModal({
    open,
    onClose,
    usuario = null,
    onSuccess
}) {

    return (

        <Modal
            open={open}
            onClose={onClose}
            title={
                usuario
                    ? "Editar Usuario"
                    : "Nuevo Usuario"
            }
            width="850px"
        >

            <UsuarioForm
                usuario={usuario}
                onClose={onClose}
                onSuccess={onSuccess}
            />

        </Modal>

    );

}

export default UsuarioModal;