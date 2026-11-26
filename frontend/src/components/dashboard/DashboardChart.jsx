import {
    ResponsiveContainer,
    AreaChart,
    Area,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip
} from "recharts";

import "../../styles/dashboard/dashboardChart.css";

const data = [
    { mes: "Ene", documentos: 85 },
    { mes: "Feb", documentos: 110 },
    { mes: "Mar", documentos: 140 },
    { mes: "Abr", documentos: 180 },
    { mes: "May", documentos: 230 },
    { mes: "Jun", documentos: 310 },
    { mes: "Jul", documentos: 380 }
];

function DashboardChart() {

    return (

        <section className="chart-card">

            <div className="chart-header">

                <div>

                    <h2>

                        Documentos Procesados

                    </h2>

                    <p>

                        Últimos 7 meses

                    </p>

                </div>

                <div className="chart-info">

                    <span>

                        +18%

                    </span>

                    <small>

                        Este mes

                    </small>

                </div>

            </div>

            <div className="chart-container">

                <ResponsiveContainer width="100%" height={360}>

                    <AreaChart data={data}>

                        <defs>

                            <linearGradient
                                id="colorDocs"
                                x1="0"
                                y1="0"
                                x2="0"
                                y2="1"
                            >

                                <stop
                                    offset="5%"
                                    stopColor="#1976D2"
                                    stopOpacity={0.45}
                                />

                                <stop
                                    offset="95%"
                                    stopColor="#1976D2"
                                    stopOpacity={0}
                                />

                            </linearGradient>

                        </defs>

                        <CartesianGrid
                            strokeDasharray="4 4"
                            stroke="#E2E8F0"
                        />

                        <XAxis
                            dataKey="mes"
                            tick={{
                                fill: "#64748B"
                            }}
                        />

                        <YAxis
                            tick={{
                                fill: "#64748B"
                            }}
                        />

                        <Tooltip />

                        <Area
                            type="monotone"
                            dataKey="documentos"
                            stroke="#1976D2"
                            strokeWidth={4}
                            fill="url(#colorDocs)"
                        />

                    </AreaChart>

                </ResponsiveContainer>

            </div>

            <div className="chart-footer">

                <div className="legend">

                    <span className="legend-dot"></span>

                    Documentos procesados

                </div>

                <div className="chart-total">

                    Total:

                    <strong>

                        1,435

                    </strong>

                </div>

            </div>

        </section>

    );

}

export default DashboardChart;