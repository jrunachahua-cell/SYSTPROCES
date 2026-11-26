
import {
    useMemo,
    useState
} from "react";

import CodigoEmpresaHeader from "../../components/CodigoEmpresa/CodigoEmpresaHeader";
import CodigoEmpresaSearch from "../../components/CodigoEmpresa/CodigoEmpresaSearch";
import CodigoEmpresaTable from "../../components/CodigoEmpresa/CodigoEmpresaTable";
import CodigoEmpresaModal from "../../components/CodigoEmpresa/CodigoEmpresaModal";

import useCodigoEmpresa from "../../hooks/useCodigoEmpresa";
import usePermisos from "../../hooks/usePermisos";

function CodigoEmpresaPage() {
    // =====================================================
    // PERMISOS
    // =====================================================

    const {
        cargando: cargandoPermisos,
        error: errorPermisos,
        tienePermiso
    } = usePermisos();

    const puedeVer = tienePermiso("codigoEmpresa", "ver");
    const puedeCrear = tienePermiso("codigoEmpresa", "crear");
    const puedeEditar = tienePermiso("codigoEmpresa", "editar");

    // =====================================================
    // HOOK
    // Evita cargar datos si el usuario no tiene permiso
    // para ver el módulo.
    // =====================================================

    const {
        codigosEmpresa,
        empresas,
        tiposServicio,
        condiciones,
        loading,
        loadingDatos,
        cargarCodigosEmpresa,
        cargarDatosFormulario
    } = useCodigoEmpresa({
        habilitado: !cargandoPermisos && !errorPermisos && puedeVer
    });

    // =====================================================
    // MODAL
    // =====================================================

    const [openModal, setOpenModal] = useState(false);
    const [codigoEditar, setCodigoEditar] = useState(null);

    // =====================================================
    // BÚSQUEDA Y FILTROS
    // =====================================================

    const [search, setSearch] = useState("");
    const [estado, setEstado] = useState("");
    const [tipoServicio, setTipoServicio] = useState("");

    // =====================================================
    // FILTRAR CÓDIGOS
    // =====================================================

    const codigosFiltrados = useMemo(() => {
        const textoBusqueda = search.trim().toLowerCase();

        return codigosEmpresa.filter((codigo) => {
            const empresa = empresas.find(
                (item) => item.id_empresa === codigo.id_empresa
            );

            const textoEmpresa = (
                `${empresa?.razon_social || ""} ` +
                `${empresa?.nombre_comercial || ""}`
            ).toLowerCase();

            const coincideBusqueda =
                textoEmpresa.includes(textoBusqueda);

            const coincideEstado =
                estado === "" ||
                String(Boolean(codigo.estado)) === estado;

            const coincideTipoServicio =
                tipoServicio === "" ||
                String(codigo.id_tipo_servicio) === tipoServicio;

            return (
                coincideBusqueda &&
                coincideEstado &&
                coincideTipoServicio
            );
        });
    }, [
        codigosEmpresa,
        empresas,
        search,
        estado,
        tipoServicio
    ]);

    // =====================================================
    // ABRIR NUEVO
    // =====================================================

    const abrirNuevoCodigo = async () => {
        if (!puedeVer || !puedeCrear) return;

        setCodigoEditar(null);

        try {
            await cargarDatosFormulario();
            setOpenModal(true);
        } catch (error) {
            console.error(
                "No se pudieron cargar los datos para crear el código:",
                error
            );
        }
    };

    // =====================================================
    // ABRIR EDICIÓN
    // =====================================================

    const abrirEditarCodigo = async (codigo) => {
        if (!puedeVer || !puedeEditar) return;

        setCodigoEditar(codigo);

        try {
            await cargarDatosFormulario();
            setOpenModal(true);
        } catch (error) {
            console.error(
                "No se pudieron cargar los datos para editar el código:",
                error
            );
        }
    };

    // =====================================================
    // CERRAR MODAL
    // =====================================================

    const cerrarModal = () => {
        setOpenModal(false);
        setCodigoEditar(null);
    };

    // =====================================================
    // ESTADOS DE PERMISOS
    // =====================================================

    if (cargandoPermisos) {
        return (
            <div className="codigo-empresa-loading">
                Verificando permisos...
            </div>
        );
    }

    if (errorPermisos) {
        return (
            <div className="codigo-empresa-loading" role="alert">
                No se pudieron verificar tus permisos. Intenta
                recargar la página.
            </div>
        );
    }

    if (!puedeVer) {
        return (
            <div className="codigo-empresa-loading" role="alert">
                No tienes permiso para acceder al módulo Códigos de Empresa.
            </div>
        );
    }

    // =====================================================
    // RENDER
    // =====================================================

    return (
        <>
            <CodigoEmpresaHeader
                total={codigosEmpresa.length}
                activos={
                    codigosEmpresa.filter(
                        (codigo) => Boolean(codigo.estado)
                    ).length
                }
                inactivos={
                    codigosEmpresa.filter(
                        (codigo) => !codigo.estado
                    ).length
                }
                onNuevo={abrirNuevoCodigo}
                puedeCrear={puedeCrear}
            />

            <CodigoEmpresaSearch
                search={search}
                setSearch={setSearch}
                estado={estado}
                setEstado={setEstado}
                tiposServicio={tiposServicio}
                tipoServicio={tipoServicio}
                setTipoServicio={setTipoServicio}
                onRefresh={cargarCodigosEmpresa}
            />

            <CodigoEmpresaTable
                codigosEmpresa={codigosFiltrados}
                empresas={empresas}
                tiposServicio={tiposServicio}
                condiciones={condiciones}
                loading={loading}
                onEditar={abrirEditarCodigo}
                puedeEditar={puedeEditar}
            />

            {((openModal && puedeCrear && !codigoEditar) ||
                (openModal && puedeEditar && Boolean(codigoEditar))) && (
                    <CodigoEmpresaModal
                        open={openModal}
                        onClose={cerrarModal}
                        codigoEmpresa={codigoEditar}
                        empresas={empresas}
                        tiposServicio={tiposServicio}
                        condiciones={condiciones}
                        loadingDatos={loadingDatos}
                        puedeCrear={puedeCrear}
                        puedeEditar={puedeEditar}
                        onSuccess={cargarCodigosEmpresa}
                    />
                )}
        </>
    );
}

export default CodigoEmpresaPage;
