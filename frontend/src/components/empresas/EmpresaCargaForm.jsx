import {
    useState
} from "react";
import {
    FaFileExcel,
    FaDownload,
    FaUpload
} from "react-icons/fa";

import EmpresaCargaResultado
    from "./EmpresaCargaResultado";
function EmpresaCargaForm({

    onClose,

    onSuccess,

    onImportar,

    cargandoMasivo

}) {
    const [
        archivo,
        setArchivo
    ] = useState(null);

    const [
        resultado,
        setResultado
    ] = useState(null);

    const handleArchivo = (e) => {

        const archivoSeleccionado =
            e.target.files[0];

        if (!archivoSeleccionado) {

            return;

        }


        const extensionesPermitidas = [
            ".xlsx",
            ".xls"
        ];


        const extension =
            archivoSeleccionado.name
                .substring(
                    archivoSeleccionado.name.lastIndexOf(".")
                )
                .toLowerCase();


        if (
            !extensionesPermitidas.includes(
                extension
            )
        ) {

            alert(
                "Seleccione un archivo Excel válido."
            );

            e.target.value = "";

            return;

        }


        setArchivo(
            archivoSeleccionado
        );

        setResultado(null);

    };
    const handleImportar = async () => {

        if (!archivo) {

            alert(
                "Seleccione un archivo Excel."
            );

            return;
        }
        try {

            const resultado =
                await onImportar(
                    archivo
                );


            setResultado(
                resultado
            );

        }
        catch (error) {

            console.error(
                "ERROR COMPLETO:",
                error
            );

            console.error(
                "STATUS:",
                error?.response?.status
            );

            console.error(
                "DATA:",
                error?.response?.data
            );


            const mensaje =
                error?.response?.data?.detail
                ||
                "Ocurrió un error durante la carga masiva.";


            alert(
                mensaje
            );

        }

    };
    return (

        <>

            {

                resultado

                    ?

                    (

                        <EmpresaCargaResultado

                            resultado={resultado}

                            onClose={() => {

                                if (onSuccess) {

                                    onSuccess();

                                }

                                onClose();

                            }}

                        />

                    )

                    :

                    (

                        <div className="empresa-carga-form">


                            {/* ================================================= */}
                            {/* PLANTILLA */}
                            {/* ================================================= */}

                            <div className="empresa-carga-card">

                                <div className="empresa-carga-icon">

                                    <FaFileExcel />

                                </div>


                                <div className="empresa-carga-content">

                                    <h3>
                                        Plantilla de empresas
                                    </h3>


                                    <p>

                                        Descarga la plantilla Excel,
                                        completa los datos y luego
                                        vuelve a cargarla al sistema.

                                    </p>


                                    <button

                                        type="button"

                                        className="empresa-btn-descargar"

                                        onClick={() => {

                                            window.location.href =
                                                "/plantillas/DATOS_EMPRESAS_IMPORTACION.xlsx";

                                        }}

                                    >

                                        <FaDownload />

                                        Descargar plantilla

                                    </button>

                                </div>

                            </div>


                            {/* ================================================= */}
                            {/* CARGAR EXCEL */}
                            {/* ================================================= */}

                            <div className="empresa-carga-card">

                                <div className="empresa-carga-icon">

                                    <FaUpload />

                                </div>


                                <div className="empresa-carga-content">

                                    <h3>
                                        Seleccionar archivo
                                    </h3>


                                    <p>

                                        Selecciona el archivo Excel
                                        que contiene las empresas.

                                    </p>


                                    <input

                                        type="file"

                                        accept=".xlsx,.xls"

                                        onChange={handleArchivo}

                                    />


                                    {

                                        archivo && (

                                            <div className="empresa-archivo-seleccionado">

                                                <FaFileExcel />

                                                <span>
                                                    {archivo.name}
                                                </span>

                                            </div>

                                        )

                                    }

                                </div>

                            </div>


                            {/* ================================================= */}
                            {/* BOTONES */}
                            {/* ================================================= */}

                            <div className="empresa-carga-buttons">


                                <button

                                    type="button"

                                    className="empresa-carga-btn-cancelar"

                                    onClick={onClose}

                                >

                                    Cancelar

                                </button>


                                <button

                                    type="button"

                                    className="empresa-carga-btn-importar"

                                    onClick={handleImportar}

                                    disabled={
                                        !archivo ||
                                        cargandoMasivo
                                    }

                                >

                                    <FaUpload />

                                    {

                                        cargandoMasivo

                                            ?

                                            "Importando..."

                                            :

                                            "Importar empresas"

                                    }

                                </button>


                            </div>


                        </div>

                    )

            }

        </>

    );

}


export default EmpresaCargaForm;