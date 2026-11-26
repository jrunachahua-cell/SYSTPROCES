
import { useEffect, useState } from "react";
import { FaSort } from "react-icons/fa";

import Pagination from "./Pagination";
import "../../styles/common/dataTable.css";

function DataTable({
    columns = [],
    data = [],
    loading = false,
    emptyMessage = "No existen registros.",
    rowKey = "id",
    renderRow,
    pageSize = 4,

    // Nuevas opciones opcionales
    scrollable = false,
    maxHeight = 500,
    pagination = true,
    loadingMessage = "Cargando información...",
    tableClassName = "",
    containerClassName = ""
}) {
    const [currentPage, setCurrentPage] = useState(1);

    const totalPages = Math.max(
        1,
        Math.ceil(data.length / pageSize)
    );

    useEffect(() => {
        setCurrentPage(1);
    }, [data.length]);

    useEffect(() => {
        if (currentPage > totalPages) {
            setCurrentPage(totalPages);
        }
    }, [currentPage, totalPages]);

    const inicio = (currentPage - 1) * pageSize;

    const datosVisibles = pagination
        ? data.slice(inicio, inicio + pageSize)
        : data;

    if (loading) {
        return (
            <div className="datatable-loading">
                {loadingMessage}
            </div>
        );
    }

    const alturaTabla = typeof maxHeight === "number"
        ? `${maxHeight}px`
        : maxHeight;

    return (
        <div className="datatable-wrapper">
            <div
                className={[
                    "datatable-container",
                    scrollable ? "datatable-container--scroll" : "",
                    containerClassName
                ].filter(Boolean).join(" ")}
                style={
                    scrollable
                        ? {
                            maxHeight: alturaTabla,
                            overflowY: "auto",
                            overflowX: "auto"
                        }
                        : undefined
                }
            >
                <table
                    className={[
                        "datatable",
                        tableClassName
                    ].filter(Boolean).join(" ")}
                >
                    <thead>
                        <tr>
                            {columns.map((column) => (
                                <th key={column.key}>
                                    <div className="datatable-head">
                                        <span>{column.title}</span>
                                        <FaSort />
                                    </div>
                                </th>
                            ))}
                        </tr>
                    </thead>

                    <tbody>
                        {data.length === 0 ? (
                            <tr>
                                <td
                                    colSpan={columns.length || 1}
                                    className="datatable-empty"
                                >
                                    {emptyMessage}
                                </td>
                            </tr>
                        ) : (
                            datosVisibles.map((row, index) => (
                                renderRow ? (
                                    renderRow(row, index)
                                ) : (
                                    <tr key={row[rowKey]}>
                                        {columns.map((column) => (
                                            <td key={column.key}>
                                                {row[column.key]}
                                            </td>
                                        ))}
                                    </tr>
                                )
                            ))
                        )}
                    </tbody>
                </table>
            </div>

            {pagination && data.length > 0 && (
                <Pagination
                    currentPage={currentPage}
                    totalPages={totalPages}
                    totalItems={data.length}
                    pageSize={pageSize}
                    onPageChange={setCurrentPage}
                />
            )}
        </div>
    );
}

export default DataTable;
