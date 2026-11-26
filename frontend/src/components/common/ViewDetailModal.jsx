import {
    FaTimes
} from "react-icons/fa";

import "../../styles/common/viewDetailModal.css";


function ViewDetailModal({

    open,

    onClose,

    title,

    subtitle,

    icon,

    sections = []

}) {

    if (!open) {

        return null;

    }


    return (

        <div className="view-detail-overlay">

            <div className="view-detail-modal">


                {/* ================================================= */}
                {/* HEADER */}
                {/* ================================================= */}

                <div className="view-detail-header">

                    <div className="view-detail-title">

                        <div className="view-detail-icon">

                            {icon}

                        </div>


                        <div>

                            <h2>
                                {title}
                            </h2>

                            {
                                subtitle && (

                                    <p>
                                        {subtitle}
                                    </p>

                                )
                            }

                        </div>

                    </div>


                    <button

                        type="button"

                        className="view-detail-close"

                        onClick={onClose}

                    >

                        <FaTimes />

                    </button>

                </div>


                {/* ================================================= */}
                {/* CONTENIDO */}
                {/* ================================================= */}

                <div className="view-detail-body">

                    {

                        sections.map(
                            (section, index) => (

                                <section

                                    className="view-detail-section"

                                    key={
                                        section.title ||
                                        index
                                    }

                                >

                                    {

                                        section.title && (

                                            <div className="view-detail-section-title">

                                                <h3>
                                                    {
                                                        section.title
                                                    }
                                                </h3>

                                            </div>

                                        )

                                    }


                                    <div className="view-detail-grid">

                                        {

                                            section.fields?.map(
                                                (field, fieldIndex) => (

                                                    <div

                                                        className={
                                                            `view-detail-field ${field.full
                                                                ? "full"
                                                                : ""
                                                            }`
                                                        }

                                                        key={
                                                            field.key ||
                                                            fieldIndex
                                                        }

                                                    >

                                                        <span className="view-detail-label">

                                                            {
                                                                field.label
                                                            }

                                                        </span>


                                                        <div className="view-detail-value">

                                                            {
                                                                field.value ??
                                                                "-"
                                                            }

                                                        </div>

                                                    </div>

                                                )
                                            )

                                        }

                                    </div>

                                </section>

                            )

                        )

                    }

                </div>


                {/* ================================================= */}
                {/* FOOTER */}
                {/* ================================================= */}

                <div className="view-detail-footer">

                    <button

                        type="button"

                        className="view-detail-btn-close"

                        onClick={onClose}

                    >

                        Cerrar

                    </button>

                </div>

            </div>

        </div>

    );

}


export default ViewDetailModal;