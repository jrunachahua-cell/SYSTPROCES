import "../../styles/empresa/empresaHeader.css";

import {
    FaBuilding,
    FaCheckCircle,
    FaTimesCircle,
    FaPlus,
    FaFileExcel
} from "react-icons/fa";


function EmpresaHeader({
    total = 0,
    activos = 0,
    inactivos = 0,
    puedeCrear = false,
    onNuevo,
    onCargaMasiva
}) {

    return (
        <section className="empresa-header">

            <div className="empresa-header-title">

                <div className="empresa-title-icon">
                    <FaBuilding />
                </div>

                <div>
                    <h1>
                        Gestión de Empresas
                    </h1>

                    <p>
                        Administra las empresas del Sistema Documental.
                    </p>
                </div>

            </div>

            <div className="empresa-header-right">

                <div className="empresa-resumen">

                    <div className="empresa-stat">
                        <div className="empresa-stat-icon total">
                            <FaBuilding />
                        </div>

                        <div>
                            <strong>{total}</strong>
                            <span>Total</span>
                        </div>
                    </div>

                    <div className="empresa-stat">
                        <div className="empresa-stat-icon activo">
                            <FaCheckCircle />
                        </div>

                        <div>
                            <strong className="activo">
                                {activos}
                            </strong>
                            <span>Activas</span>
                        </div>
                    </div>

                    <div className="empresa-stat">
                        <div className="empresa-stat-icon inactivo">
                            <FaTimesCircle />
                        </div>

                        <div>
                            <strong className="inactivo">
                                {inactivos}
                            </strong>
                            <span>Inactivas</span>
                        </div>
                    </div>

                </div>

                {/* Solo usuarios con permiso de creación */}

                {puedeCrear && (
                    <>
                        <button
                            type="button"
                            className="empresa-btn-carga"
                            onClick={onCargaMasiva}
                        >
                            <FaFileExcel />
                            <span>Carga Masiva</span>
                        </button>

                        <button
                            type="button"
                            className="empresa-btn-nuevo"
                            onClick={onNuevo}
                        >
                            <FaPlus />
                            <span>Nueva Empresa</span>
                        </button>
                    </>
                )}

            </div>

        </section>
    );
}

export default EmpresaHeader;