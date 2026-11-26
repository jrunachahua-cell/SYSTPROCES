import Modal from "./Modal";
import "../../styles/common/messageDialog.css";
function MessageDialog({
    open,
    onClose,
    title = "Mensaje",
    message
}) {

    return (

        <Modal
            open={open}
            onClose={onClose}
            title={title}
            width="420px"
        >

            <div className="message-dialog">

                <div className="message-dialog-icon">
                    ⚠
                </div>

                <div className="message-dialog-content">

                    <p>
                        {message}
                    </p>

                </div>

                <div className="message-dialog-actions">

                    <button
                        type="button"
                        className="message-dialog-button"
                        onClick={onClose}
                    >
                        Entendido
                    </button>

                </div>

            </div>

        </Modal>

    );

}

export default MessageDialog;