import "../../styles/common/modal.css";

function Modal({

    open,

    title,

    children,

    onClose,

    width = "700px"

}) {

    if (!open) return null;

    return (

        <div

            className="modal-overlay"

            onClick={onClose}

        >

            <div

                className="modal-window"

                style={{ maxWidth: width }}

                onClick={(e) => e.stopPropagation()}

            >

                <div className="modal-header">

                    <h2>

                        {title}

                    </h2>

                    <button

                        onClick={onClose}

                    >

                        ✕

                    </button>

                </div>

                <div className="modal-body">

                    {children}

                </div>

            </div>

        </div>

    );

}

export default Modal;