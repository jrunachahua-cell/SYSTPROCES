import EmpresaCargaForm
    from "./EmpresaCargaForm";

import "../../styles/empresa/empresaCarga.css";
function EmpresaCargaModal({
    open,
    onClose,
    onSuccess,
    onImportar,
    cargandoMasivo
}) {

    if (!open) {

        return null;

    }


    return (

        <div className="empresa-carga-overlay">

            <div className="empresa-carga-modal">


                {/* ================================================= */}
                {/* HEADER */}
                {/* ================================================= */}

                <div className="empresa-carga-header">

                    <div>

                        <h2>
                            Carga Masiva de Empresas
                        </h2>

                        <p>
                            Registra varias empresas mediante
                            una plantilla Excel.
                        </p>

                    </div>


                    <button

                        type="button"

                        className="empresa-carga-close"

                        onClick={onClose}

                    >

                        ×

                    </button>

                </div>


                {/* ================================================= */}
                {/* FORMULARIO */}
                {/* ================================================= */}
                <EmpresaCargaForm

                    onClose={
                        onClose
                    }

                    onSuccess={
                        onSuccess
                    }

                    onImportar={
                        onImportar
                    }

                    cargandoMasivo={
                        cargandoMasivo
                    }

                />
            </div>

        </div>

    );

}


export default EmpresaCargaModal;