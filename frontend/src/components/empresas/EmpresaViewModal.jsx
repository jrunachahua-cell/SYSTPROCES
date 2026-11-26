import { FaBuilding } from "react-icons/fa";

import ViewDetailModal from "../common/ViewDetailModal";

import "../../styles/empresa/empresaDetailModal.css";

function EmpresaViewModal({
    open,
    onClose,
    empresa = null
}) {
    if (!empresa) {
        return null;
    }

    const mostrar = (valor) => {
        if (
            valor === null ||
            valor === undefined ||
            valor === ""
        ) {
            return "-";
        }

        return valor;
    };

    const formatearFecha = (fecha) => {
        if (!fecha) {
            return "-";
        }

        const fechaLocal = new Date(`${fecha}T00:00:00`);

        if (Number.isNaN(fechaLocal.getTime())) {
            return fecha;
        }

        return fechaLocal.toLocaleDateString("es-PE");
    };

    const estado = empresa.estado ? "Activa" : "Inactiva";

    const condicion =
        empresa.condicion ??
        empresa.nombre_condicion ??
        empresa.condicion_nombre ??
        "-";

    const sections = [
        {
            title: "Información de la empresa",
            fields: [
                {
                    label: "RUC",
                    value: mostrar(empresa.ruc)
                },
                {
                    label: "Razón Social",
                    value: mostrar(empresa.razon_social)
                },
                {
                    label: "Nombre Comercial",
                    value: mostrar(empresa.nombre_comercial)
                },
                {
                    label: "Estado",
                    value: (
                        <span
                            className={
                                empresa.estado
                                    ? "empresa-detail-estado empresa-detail-estado-activa"
                                    : "empresa-detail-estado empresa-detail-estado-inactiva"
                            }
                        >
                            {estado}
                        </span>
                    )
                },
            ]
        },

        {
            title: "Información SUNARP",
            fields: [
                {
                    label: "Partida SUNARP",
                    value: mostrar(empresa.partida_sunarp)
                },
                {
                    label: "Fecha de inscripción",
                    value: formatearFecha(
                        empresa.fecha_inscripcion_sunarp
                    )
                }
            ]
        },

        {
            title: "Ubicación",
            fields: [
                {
                    label: "Departamento",
                    value: mostrar(empresa.departamento)
                },
                {
                    label: "Provincia",
                    value: mostrar(empresa.provincia)
                },
                {
                    label: "Distrito",
                    value: mostrar(empresa.distrito)
                },
                {
                    label: "Dirección",
                    value: mostrar(empresa.direccion),
                    full: true
                },
                {
                    label: "País",
                    value: mostrar(empresa.pais)
                }
            ]
        },

        {
            title: "Datos de contacto",
            fields: [
                {
                    label: "Teléfono",
                    value: mostrar(empresa.telefono)
                },
                {
                    label: "Celular",
                    value: mostrar(empresa.celular)
                },
                {
                    label: "Correo",
                    value: mostrar(empresa.correo),
                    full: true
                }
            ]
        },

        {
            title: "Representante legal",
            fields: [
                {
                    label: "Representante Legal",
                    value: mostrar(
                        empresa.representante_legal
                    )
                },
                {
                    label: "DNI",
                    value: mostrar(
                        empresa.dni_representante
                    )
                },
                {
                    label: "Cargo",
                    value: mostrar(
                        empresa.cargo_representante
                    )
                },
                {
                    label: "Condición",
                    value: mostrar(condicion)
                }
            ]
        },

        {
            title: "Observación",
            fields: [
                {
                    label: "Observación",
                    value: mostrar(empresa.observacion),
                    full: true
                }
            ]
        }
    ];

    return (
        <ViewDetailModal
            open={open}
            onClose={onClose}
            title="Detalle de Empresa"
            subtitle={empresa.razon_social}
            icon={<FaBuilding />}
            sections={sections}
        />
    );
}

export default EmpresaViewModal;