import {
    BrowserRouter,
    Routes,
    Route,
    Navigate,
} from "react-router-dom";

import Login from "../pages/auth/Login";
import UsuarioPage from "../pages/usuarios/UsuarioPage";
import Dashboard from "../pages/dashboard/Dashboard";
import EmpresaPage from "../pages/empresas/EmpresaPage";
import ReportesPage from "../pages/reportes/ReportesPage";
import CodigoEmpresaPage from "../pages/CodigoEmpresa/CodigoEmpresaPage";
import TarjetaTucPage from "../pages/tarjetaTuc/TarjetaTucPage";
import Inicio from "../pages/inicio/InicioPage";
import BajaNomina from "../pages/bajaNomina/BajaNominaPage";
import GestionPadrones from "../pages/padrones/GestionPadrones";
import ProtectedRoute from "./ProtectedRoute";
import MainLayout from "../layouts/MainLayout";

function AppRoutes() {
    return (
        <BrowserRouter>
            <Routes>
                <Route
                    path="/login"
                    element={<Login />}
                />

                <Route
                    path="/"
                    element={<Navigate to="/login" replace />}
                />

                <Route element={<ProtectedRoute />}>
                    <Route element={<MainLayout />}>
                        <Route
                            path="/inicio"
                            element={
                                <ProtectedRoute modulo="Inicio">
                                    <Inicio />
                                </ProtectedRoute>
                            }
                        />

                        <Route
                            path="/baja-nomina"
                            element={
                                <ProtectedRoute modulo="BajaNomina">
                                    <BajaNomina />
                                </ProtectedRoute>
                            }
                        />

                        <Route
                            path="/dashboard"
                            element={
                                <ProtectedRoute modulo="dashboar">
                                    <Dashboard />
                                </ProtectedRoute>
                            }
                        />

                        <Route
                            path="/usuarios"
                            element={
                                <ProtectedRoute modulo="Usuarios">
                                    <UsuarioPage />
                                </ProtectedRoute>
                            }
                        />
                        <Route
                            path="/gestion-padrones"
                            element={
                                <ProtectedRoute modulo="PadronFlotaTuristica">
                                    <GestionPadrones />
                                </ProtectedRoute>
                            }
                        />

                        <Route
                            path="/codigo-empresa"
                            element={
                                <ProtectedRoute modulo="codigoEmpresa">
                                    <CodigoEmpresaPage />
                                </ProtectedRoute>
                            }
                        />

                        <Route
                            path="/tarjetas-tuc"
                            element={
                                <ProtectedRoute modulo="tarjetaTUC">
                                    <TarjetaTucPage />
                                </ProtectedRoute>
                            }
                        />

                        <Route
                            path="/empresas"
                            element={
                                <ProtectedRoute modulo="Empresa">
                                    <EmpresaPage />
                                </ProtectedRoute>
                            }
                        />

                        <Route
                            path="/reportes/baja-nomina"
                            element={
                                <ProtectedRoute modulo="reportes">
                                    <ReportesPage />
                                </ProtectedRoute>
                            }
                        />
                    </Route>
                </Route>

                <Route
                    path="*"
                    element={<Navigate to="/inicio" replace />}
                />
            </Routes>
        </BrowserRouter>
    );
}

export default AppRoutes;
