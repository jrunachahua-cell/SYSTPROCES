import {
    FaChevronLeft,
    FaChevronRight
} from "react-icons/fa";

import "../../styles/common/pagination.css";


function Pagination({

    currentPage = 1,

    totalPages = 1,

    onPageChange,

    totalItems = 0,

    pageSize = 4

}) {

    if (totalItems === 0) {

        return null;

    }


    const paginas = [];

    /*
    =====================================================
    MOSTRAR PÁGINAS
    =====================================================
    */

    let inicio = Math.max(
        1,
        currentPage - 2
    );

    let fin = Math.min(
        totalPages,
        currentPage + 2
    );


    /*
    =====================================================
    AJUSTAR PARA MOSTRAR HASTA 5 PÁGINAS
    =====================================================
    */

    if (currentPage <= 3) {

        inicio = 1;

        fin = Math.min(
            totalPages,
            5
        );

    }


    if (currentPage >= totalPages - 2) {

        fin = totalPages;

        inicio = Math.max(
            1,
            totalPages - 4
        );

    }


    for (
        let i = inicio;
        i <= fin;
        i++
    ) {

        paginas.push(i);

    }


    /*
    =====================================================
    INFORMACIÓN
    =====================================================
    */

    const inicioRegistro =
        (currentPage - 1) * pageSize + 1;

    const finRegistro =
        Math.min(
            currentPage * pageSize,
            totalItems
        );


    return (

        <div className="pagination-container">


            {/* =================================================
                INFORMACIÓN
            ================================================= */}

            <div className="pagination-info">

                Mostrando{" "}

                <strong>
                    {inicioRegistro}
                </strong>

                {" "} - {" "}

                <strong>
                    {finRegistro}
                </strong>

                {" "} de {" "}

                <strong>
                    {totalItems}
                </strong>

                {" "} registros

            </div>


            {/* =================================================
                CONTROLES
            ================================================= */}

            <div className="pagination-controls">


                {/* ANTERIOR */}

                <button

                    type="button"

                    className="pagination-arrow"

                    disabled={
                        currentPage === 1
                    }

                    onClick={() =>
                        onPageChange(
                            currentPage - 1
                        )
                    }

                    title="Página anterior"

                >

                    <FaChevronLeft />

                </button>


                {/* =================================================
                    PRIMERA PÁGINA
                ================================================= */}

                {

                    inicio > 1 && (

                        <>

                            <button

                                type="button"

                                className="pagination-page"

                                onClick={() =>
                                    onPageChange(1)
                                }

                            >

                                1

                            </button>


                            {

                                inicio > 2 && (

                                    <span className="pagination-dots">

                                        ...

                                    </span>

                                )

                            }

                        </>

                    )

                }


                {/* =================================================
                    PÁGINAS
                ================================================= */}

                {

                    paginas.map(

                        (pagina) => (

                            <button

                                key={pagina}

                                type="button"

                                className={

                                    `pagination-page ${pagina === currentPage
                                        ? "active"
                                        : ""
                                    }`

                                }

                                onClick={() =>
                                    onPageChange(
                                        pagina
                                    )
                                }

                            >

                                {pagina}

                            </button>

                        )

                    )

                }


                {/* =================================================
                    ÚLTIMA PÁGINA
                ================================================= */}

                {

                    fin < totalPages && (

                        <>

                            {

                                fin < totalPages - 1 && (

                                    <span className="pagination-dots">

                                        ...

                                    </span>

                                )

                            }


                            <button

                                type="button"

                                className="pagination-page"

                                onClick={() =>
                                    onPageChange(
                                        totalPages
                                    )
                                }

                            >

                                {totalPages}

                            </button>

                        </>

                    )

                }


                {/* SIGUIENTE */}

                <button

                    type="button"

                    className="pagination-arrow"

                    disabled={
                        currentPage === totalPages
                    }

                    onClick={() =>
                        onPageChange(
                            currentPage + 1
                        )
                    }

                    title="Página siguiente"

                >

                    <FaChevronRight />

                </button>


            </div>

        </div>

    );

}


export default Pagination;