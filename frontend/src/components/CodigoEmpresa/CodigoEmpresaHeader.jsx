
import "../../styles/codigoEmpresa/codigoEmpresaHeader.css";

import {
    FaCheckCircle,
    FaTimesCircle,
    FaPlus,
    FaListAlt
} from "react-icons/fa";

function CodigoEmpresaHeader({
    total = 0,
    activos = 0,
    inactivos = 0,
    onNuevo,
    puedeCrear = false
}) {
    return (
        <section className="codigo-empresa-header">
            <div className="codigo-empresa-header-title">
                <div className="codigo-empresa-title-icon">
                    <FaListAlt />
                </div>

                <div>
                    <h1>Gestión de Códigos de Empresa</h1>
                    <p>
                        Administra los códigos asignados a las empresas.
                    </p>
                </div>
            </div>

            <div className="codigo-empresa-header-right">
                <div className="codigo-empresa-resumen">
                    <div className="codigo-empresa-stat">
                        <div className="codigo-empresa-stat-icon total">
                            <FaListAlt />
                        </div>

                        <div>
                            <strong>{total}</strong>
                            <span>Total</span>
                        </div>
                    </div>

                    <div className="codigo-empresa-stat">
                        <div className="codigo-empresa-stat-icon activo">
                            <FaCheckCircle />
                        </div>

                        <div>
                            <strong className="activo">{activos}</strong>
                            <span>Activos</span>
                        </div>
                    </div>

                    <div className="codigo-empresa-stat">
                        <div className="codigo-empresa-stat-icon inactivo">
                            <FaTimesCircle />
                        </div>

                        <div>
                            <strong className="inactivo">{inactivos}</strong>
                            <span>Inactivos</span>
                        </div>
                    </div>
                </div>

                {puedeCrear && (
                    <button
                        type="button"
                        className="codigo-empresa-btn-nuevo"
                        onClick={onNuevo}
                    >
                        <FaPlus />
                        <span>Nuevo Código</span>
                    </button>
                )}
            </div>
        </section>
    );
}

export default CodigoEmpresaHeader;
