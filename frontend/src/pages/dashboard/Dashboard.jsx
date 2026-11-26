
import {
    useCallback,
    useRef
} from "react";

import WelcomeCard from "../../components/dashboard/WelcomeCard";
import StatsGrid from "../../components/dashboard/StatsGrid";
import QuickActions from "../../components/dashboard/QuickActions";
import DashboardChart from "../../components/dashboard/DashboardChart";
import DashboardEmpresasChart from "../../components/dashboard/DashboardEmpresasChart";
import DashboardCodigoEmpresaChart from "../../components/dashboard/DashboardCodigoEmpresaChart";
import ActivityTable from "../../components/dashboard/ActivityTable";
import ServerStatus from "../../components/dashboard/ServerStatus";
import DashboardTarjetasTUCChart from "../../components/dashboard/DashboardTarjetasTUCChart";
import DashboardBajaNominaChart from "../../components/dashboard/DashboardBajaNominaChart";

import useDashboardResumen from "../../hooks/useDashboardResumen";

import "../../styles/dashboard/dashboard.css";

function Dashboard() {

    // =========================================
    // RESUMEN GENERAL
    // =========================================

    const {
        resumen,
        loading,
        error
    } = useDashboardResumen();

    // =========================================
    // REFERENCIAS DE LAS SECCIONES
    // =========================================

    const empresasRef = useRef(null);
    const codigosRef = useRef(null);
    const tucRef = useRef(null);
    const bajasRef = useRef(null);

    // =========================================
    // NAVEGACIÓN DESDE LAS TARJETAS
    // =========================================

    const seleccionarEstadistica = useCallback((id) => {

        const destinos = {
            empresas: empresasRef,
            codigos: codigosRef,
            tuc: tucRef,
            bajas: bajasRef
        };

        const destino = destinos[id];

        if (destino?.current) {
            destino.current.scrollIntoView({
                behavior: "smooth",
                block: "start"
            });
        }

    }, []);

    return (
        <>
            <h1 className="dashboard-title">
                Dashboard
            </h1>

            <WelcomeCard />

            {/* ESTADÍSTICAS GENERALES */}

            {error && (
                <p className="dashboard-error">
                    {error}
                </p>
            )}

            <StatsGrid
                resumen={resumen}
                loading={loading}
                error={error}
                onSelect={seleccionarEstadistica}
            />

            <QuickActions />

            {/* EMPRESAS ACTIVAS POR DEPARTAMENTO */}

            <div ref={empresasRef}>
                <DashboardEmpresasChart />
            </div>

            {/* CÓDIGOS DE EMPRESA POR TIPO DE SERVICIO */}

            <div ref={codigosRef}>
                <DashboardCodigoEmpresaChart />
            </div>

            {/* TARJETAS TUC */}

            <div ref={tucRef} id="dashboard-tuc">
                <DashboardTarjetasTUCChart />
            </div>

            {/* BAJAS DE NÓMINA */}

            <div ref={bajasRef} id="dashboard-bajas-nomina">
                <DashboardBajaNominaChart />
            </div>

            {/* GRÁFICO EXISTENTE DE DOCUMENTOS */}

            <DashboardChart />

            <ActivityTable />

            {/* ESTADO DEL SISTEMA */}

            <ServerStatus />
        </>
    );
}

export default Dashboard;

