import {
    useMemo,
    useState
} from "react";

import EmpresaHeader
    from "../../components/empresas/EmpresaHeader";

import EmpresaSearch
    from "../../components/empresas/EmpresaSearch";

import EmpresaTable
    from "../../components/empresas/EmpresaTable";

import EmpresaModal
    from "../../components/empresas/EmpresaModal";

import EmpresaCargaModal
    from "../../components/empresas/EmpresaCargaModal";

import EmpresaViewModal
    from "../../components/empresas/EmpresaViewModal";

import useEmpresas
    from "../../hooks/useEmpresas";

import usePermisos
    from "../../hooks/usePermisos";


function EmpresaPage() {

    const {
        empresas,
        loading,
        cargarEmpresas,
        cargarMasivo,
        cargandoMasivo
    } = useEmpresas();

    const {
        tienePermiso,
        cargando: cargandoPermisos
    } = usePermisos();

    // =====================================================
    // PERMISOS DEL MÓDULO EMPRESA
    // =====================================================

    const puedeVer = tienePermiso("Empresa", "ver");
    const puedeCrear = tienePermiso("Empresa", "crear");
    const puedeEditar = tienePermiso("Empresa", "editar");

    // =====================================================
    // ESTADOS
    // =====================================================

    const [openCargaMasiva, setOpenCargaMasiva] =
        useState(false);

    const [openModal, setOpenModal] =
        useState(false);

    const [empresaEditar, setEmpresaEditar] =
        useState(null);

    const [search, setSearch] =
        useState("");

    const [estado, setEstado] =
        useState("");

    const [openViewEmpresa, setOpenViewEmpresa] =
        useState(false);

    const [empresaVer, setEmpresaVer] =
        useState(null);

    // =====================================================
    // FILTRAR EMPRESAS
    // =====================================================

    const empresasFiltradas = useMemo(() => {

        return empresas.filter((empresa) => {

            const texto = (
                `${empresa.ruc || ""} ` +
                `${empresa.razon_social || ""} ` +
                `${empresa.nombre_comercial || ""} ` +
                `${empresa.representante_legal || ""}`
            ).toLowerCase();

            const coincideBusqueda =
                texto.includes(search.toLowerCase());

            const coincideEstado =
                estado === ""
                    ? true
                    : String(empresa.estado) === estado;

            return coincideBusqueda && coincideEstado;
        });

    }, [empresas, search, estado]);

    // =====================================================
    // CREAR EMPRESA
    // =====================================================

    const abrirNuevaEmpresa = () => {

        if (!puedeCrear) return;

        setEmpresaEditar(null);
        setOpenModal(true);
    };

    // =====================================================
    // VER DETALLES
    // Disponible para usuarios con permiso de consulta.
    // =====================================================

    const abrirVerEmpresa = (empresa) => {

        if (!puedeVer) return;

        setEmpresaVer(empresa);
        setOpenViewEmpresa(true);
    };

    const cerrarVerEmpresa = () => {

        setOpenViewEmpresa(false);
        setEmpresaVer(null);
    };

    // =====================================================
    // EDITAR EMPRESA
    // =====================================================

    const abrirEditarEmpresa = (empresa) => {

        if (!puedeEditar) return;

        setEmpresaEditar(empresa);
        setOpenModal(true);
    };

    // =====================================================
    // CARGA MASIVA
    // =====================================================

    const abrirCargaMasiva = () => {

        if (!puedeCrear) return;

        setOpenCargaMasiva(true);
    };

    // =====================================================
    // CERRAR MODAL
    // =====================================================

    const cerrarModal = () => {

        setOpenModal(false);
        setEmpresaEditar(null);
    };

    // =====================================================
    // VALIDAR PERMISOS ANTES DE MOSTRAR EL MÓDULO
    // =====================================================

    if (cargandoPermisos) {
        return (
            <div className="empresa-loading-permisos">
                Verificando permisos...
            </div>
        );
    }

    if (!puedeVer) {
        return (
            <div className="empresa-sin-permiso">
                No tienes permiso para consultar el módulo
                de Empresas.
            </div>
        );
    }

    // =====================================================
    // RENDERIZADO
    // =====================================================

    return (
        <>
            <EmpresaHeader
                total={empresas.length}
                activos={
                    empresas.filter(
                        empresa => empresa.estado
                    ).length
                }
                inactivos={
                    empresas.filter(
                        empresa => !empresa.estado
                    ).length
                }
                puedeCrear={puedeCrear}
                onNuevo={abrirNuevaEmpresa}
                onCargaMasiva={abrirCargaMasiva}
            />

            <EmpresaSearch
                search={search}
                setSearch={setSearch}
                estado={estado}
                setEstado={setEstado}
                onRefresh={cargarEmpresas}
            />

            <EmpresaTable
                empresas={empresasFiltradas}
                loading={loading}
                puedeEditar={puedeEditar}
                onEditar={abrirEditarEmpresa}
                onVer={abrirVerEmpresa}
            />

            {/* =============================================
                MODAL DE CREACIÓN O EDICIÓN
                ============================================= */}

            {(
                (openModal && !empresaEditar && puedeCrear) ||
                (openModal && empresaEditar && puedeEditar)
            ) && (
                    <EmpresaModal
                        open={openModal}
                        onClose={cerrarModal}
                        empresa={empresaEditar}
                        onSuccess={cargarEmpresas}
                    />
                )}

            {/* =============================================
                MODAL DE CARGA MASIVA
                ============================================= */}

            {puedeCrear && (
                <EmpresaCargaModal
                    open={openCargaMasiva}
                    onClose={() => setOpenCargaMasiva(false)}
                    onSuccess={cargarEmpresas}
                    onImportar={cargarMasivo}
                    cargandoMasivo={cargandoMasivo}
                />
            )}

            {/* =============================================
                MODAL DE VISUALIZACIÓN
                ============================================= */}

            <EmpresaViewModal
                open={openViewEmpresa}
                onClose={cerrarVerEmpresa}
                empresa={empresaVer}
            />
        </>
    );
}

export default EmpresaPage;