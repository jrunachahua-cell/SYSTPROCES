
import { useState } from "react";
import "../../styles/reportes/ReporteTarjetaTUC.css";
import DataTable from "../common/DataTable";
import {
    FaIdCard,
    FaSearch,
    FaEraser,
    FaFileExcel,
    FaFilePdf,
    FaSyncAlt,
    FaSpinner
} from "react-icons/fa";

function ReporteTarjetaTUC({
    datos = [],
    condiciones = [],
    loading = false,
    error = null,
    onGenerar,
    onLimpiar,
    onRefresh,
    onExportar
}) {
    const [anio, setAnio] = useState("");
    const [idCondicion, setIdCondicion] = useState("");
    const [exportando, setExportando] = useState(false);

    const filtros = () => ({
        anio: anio ? Number(anio) : undefined,
        id_condicion_tarjeta: idCondicion
            ? Number(idCondicion)
            : undefined
    });

    const generar = () => {
        onGenerar?.(filtros());
    };

    const limpiar = () => {
        setAnio("");
        setIdCondicion("");
        onLimpiar?.();
    };

    const descargar = async (formato) => {
        if (!onExportar || exportando || loading) return;

        try {
            setExportando(true);

            const archivo = await onExportar(filtros(), formato);
            const blob = archivo instanceof Blob
                ? archivo
                : new Blob([archivo]);

            const url = window.URL.createObjectURL(blob);
            const enlace = document.createElement("a");

            enlace.href = url;
            enlace.download = formato === "pdf"
                ? "reporte_tarjetas_tuc.pdf"
                : "reporte_tarjetas_tuc.xlsx";

            document.body.appendChild(enlace);
            enlace.click();
            enlace.remove();

            window.setTimeout(() => {
                window.URL.revokeObjectURL(url);
            }, 1000);
        } catch (err) {
            console.error("Error al descargar reporte TUC:", err);
        } finally {
            setExportando(false);
        }
    };

    const formatearFecha = (fecha) => {
        if (!fecha) return "—";

        const valor = String(fecha).slice(0, 10);
        const partes = valor.split("-");

        return partes.length === 3
            ? `${partes[2]}/${partes[1]}/${partes[0]}`
            : valor;
    };

    return (
        <section className="reporte-card reporte-tuc">
            <div className="reporte-card__header">
                <div className="reporte-card__title">
                    <span className="reporte-card__icon">
                        <FaIdCard />
                    </span>

                    <div>
                        <h2>Reporte de Tarjetas TUC</h2>
                        <p>
                            Consulta, filtra y exporta el listado
                            de tarjetas registradas.
                        </p>
                    </div>
                </div>

                <div className="reporte-tuc__total">
                    <span>Registros consultados</span>
                    <strong>{datos.length}</strong>
                </div>
            </div>

            <div className="reporte-card__body">
                <div className="reporte-tuc__filters">
                    <div className="reporte-tuc__field">
                        <label htmlFor="reporte-tuc-anio">
                            Año de emisión
                        </label>

                        <select
                            id="reporte-tuc-anio"
                            value={anio}
                            onChange={(e) => setAnio(e.target.value)}
                            disabled={loading || exportando}
                        >
                            <option value="">Todos los años</option>

                            {Array.from(
                                {
                                    length: new Date().getFullYear() - 2019 + 1
                                },
                                (_, i) => new Date().getFullYear() - i
                            ).map((valor) => (
                                <option key={valor} value={valor}>
                                    {valor}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="reporte-tuc__field">
                        <label htmlFor="reporte-tuc-condicion">
                            Condición de tarjeta
                        </label>

                        <select
                            id="reporte-tuc-condicion"
                            value={idCondicion}
                            onChange={(e) => setIdCondicion(e.target.value)}
                            disabled={loading || exportando}
                        >
                            <option value="">Todas las condiciones</option>

                            {condiciones.map((condicion) => {
                                const id =
                                    condicion.id_condicion_tarjeta ??
                                    condicion.IdCondicionTarjeta;

                                const nombre =
                                    condicion.nombre ??
                                    condicion.Nombre ??
                                    condicion.descripcion ??
                                    condicion.Descripcion;

                                return (
                                    <option key={id} value={id}>
                                        {nombre}
                                    </option>
                                );
                            })}
                        </select>
                    </div>
                </div>

                <div className="reporte-tuc__actions">
                    <button
                        type="button"
                        className="reporte-btn reporte-btn--primary"
                        onClick={generar}
                        disabled={loading || exportando}
                    >
                        {loading
                            ? <FaSpinner className="reporte-spin" />
                            : <FaSearch />}
                        Consultar
                    </button>

                    <button
                        type="button"
                        className="reporte-btn reporte-btn--secondary"
                        onClick={limpiar}
                        disabled={loading || exportando}
                    >
                        <FaEraser />
                        Limpiar
                    </button>

                    <button
                        type="button"
                        className="reporte-btn reporte-btn--secondary"
                        onClick={() => onRefresh?.(filtros())}
                        disabled={loading || exportando}
                    >
                        <FaSyncAlt />
                        Actualizar
                    </button>

                    <span className="reporte-tuc__action-spacer" />

                    <button
                        type="button"
                        className="reporte-btn reporte-btn--excel"
                        onClick={() => descargar("xlsx")}
                        disabled={loading || exportando}
                    >
                        <FaFileExcel />
                        Excel
                    </button>

                    <button
                        type="button"
                        className="reporte-btn reporte-btn--pdf"
                        onClick={() => descargar("pdf")}
                        disabled={loading || exportando}
                    >
                        <FaFilePdf />
                        PDF
                    </button>
                </div>

                {error && (
                    <div className="reporte-error" role="alert">
                        {error}
                    </div>
                )}
            </div>

            <DataTable
                columns={[
                    { key: "serie", title: "Serie" },
                    { key: "placa", title: "Placa" },
                    { key: "fecha", title: "Fecha" },
                    { key: "empresa_ruc", title: "RUC" },
                    { key: "empresa_razon_social", title: "Empresa" },
                    { key: "tipo_servicio", title: "Tipo de servicio" },
                    { key: "condicion_tarjeta", title: "Condición" },
                    { key: "error_impresion", title: "Error de impresión" }
                ]}
                data={datos}
                loading={loading}
                loadingMessage="Consultando tarjetas TUC..."
                emptyMessage="No hay registros consultados. Selecciona los filtros y pulsa Consultar."
                rowKey="id_tarjeta_tuc"
                scrollable={true}
                maxHeight={490}
                pagination={false}
                containerClassName="reporte-tuc__table-wrapper"
                tableClassName="reporte-tuc__table"
                renderRow={(item) => (
                    <tr
                        key={
                            item.id_tarjeta_tuc ??
                            `${item.serie}-${item.placa}`
                        }
                    >
                        <td>{item.serie ?? "—"}</td>
                        <td>{item.placa ?? "—"}</td>
                        <td>{formatearFecha(item.fecha)}</td>
                        <td>{item.empresa_ruc ?? "—"}</td>
                        <td>{item.empresa_razon_social ?? "—"}</td>
                        <td>{item.tipo_servicio ?? "—"}</td>
                        <td>{item.condicion_tarjeta ?? "—"}</td>
                        <td>{item.error_impresion ?? "—"}</td>
                    </tr>
                )}
            />


            <div className="reporte-tuc__footer">
                {datos.length} registro(s) en la consulta actual.
            </div>
        </section>
    );
}

export default ReporteTarjetaTUC;
