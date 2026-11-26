import {
    useState
} from "react";

import "../../styles/codigoEmpresa/codigoEmpresaModal.css";

import Modal from "../common/Modal";

import CodigoEmpresaForm
    from "./CodigoEmpresaForm";

import SuccessDialog
    from "../common/SuccessDialog";


function CodigoEmpresaModal({

    open,

    onClose,

    codigoEmpresa = null,

    empresas = [],

    tiposServicio = [],

    condiciones = [],

    loadingDatos = false,
    puedeCrear = false,
    puedeEditar = false,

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
    // ÉXITO
    // =====================================================

    const handleSuccess = async () => {

        if (onSuccess) {

            await onSuccess();

        }


        setMensajeExito(

            codigoEmpresa

                ?

                "El código de empresa fue actualizado correctamente."

                :

                "El código de empresa fue creado correctamente."

        );


        setMostrarExito(true);

    };


    // =====================================================
    // CERRAR ÉXITO
    // =====================================================

    const cerrarExito = () => {

        setMostrarExito(false);

    };


    return (

        <>

            {/* =================================================
                MODAL PRINCIPAL
            ================================================= */}

            <Modal

                open={

                    open &&

                    !mostrarExito

                }

                onClose={onClose}

                title={

                    codigoEmpresa

                        ?

                        "Editar Código de Empresa"

                        :

                        "Nuevo Código de Empresa"

                }

                width="950px"

            >

                <div className="codigo-empresa-modal-content">


                    {loadingDatos ? (

                        <div className="codigo-empresa-loading">

                            Cargando información...

                        </div>

                    ) : (

                        <CodigoEmpresaForm

                            codigoEmpresa={
                                codigoEmpresa
                            }

                            empresas={
                                empresas
                            }

                            tiposServicio={
                                tiposServicio
                            }

                            condiciones={
                                condiciones
                            }

                            onClose={
                                onClose
                            }
                            puedeCrear={puedeCrear}
                            puedeEditar={puedeEditar}

                            onSuccess={
                                handleSuccess
                            }

                        />

                    )}

                </div>

            </Modal>


            {/* =================================================
                MENSAJE DE ÉXITO
            ================================================= */}

            <SuccessDialog

                open={
                    mostrarExito
                }

                title={

                    codigoEmpresa

                        ?

                        "Código actualizado"

                        :

                        "Código creado"

                }

                message={
                    mensajeExito
                }

                onClose={
                    cerrarExito
                }

            />

        </>

    );

}


export default CodigoEmpresaModal;