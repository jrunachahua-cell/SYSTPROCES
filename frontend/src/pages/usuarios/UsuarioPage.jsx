import { useMemo, useState } from "react";
import UsuarioHeader from "../../components/usuarios/UsuarioHeader";
import UsuarioSearch from "../../components/usuarios/UsuarioSearch";
import UsuarioTable from "../../components/usuarios/UsuarioTable";
import UsuarioModal from "../../components/usuarios/UsuarioModal";
import UsuarioDeleteDialog from "../../components/usuarios/UsuarioDeleteDialog";
import UsuarioViewModal from "../../components/usuarios/UsuarioViewModal";
import useUsuarios from "../../hooks/useUsuarios";
import usuarioService from "../../services/usuarioService";


function UsuarioPage() {

    const {
        usuarios,
        loading,
        cargarUsuarios
    } = useUsuarios();


    const [openModal, setOpenModal] = useState(false);

    const [usuarioEditar, setUsuarioEditar] = useState(null);

    const [usuarioEliminar, setUsuarioEliminar] = useState(null);
    const [
        openViewModal,
        setOpenViewModal
    ] = useState(false);


    const [
        usuarioVer,
        setUsuarioVer
    ] = useState(null);

    const [search, setSearch] = useState("");

    const [estado, setEstado] = useState("");


    // =====================================================
    // FILTRAR USUARIOS
    // =====================================================

    const usuariosFiltrados = useMemo(() => {

        return usuarios.filter((u) => {

            const texto = (

                `${u.usuario} ${u.nombres} ${u.apellidos}`

            ).toLowerCase();


            const coincideBusqueda = texto.includes(

                search.toLowerCase()

            );


            const coincideEstado =

                estado === ""

                    ? true

                    : String(u.estado) === estado;


            return coincideBusqueda && coincideEstado;

        });

    }, [

        usuarios,
        search,
        estado

    ]);

    // =====================================================
    // VER USUARIO
    // =====================================================
    const abrirVerUsuario = (usuario) => {

        setUsuarioVer(usuario);

        setOpenViewModal(true);

    };
    const cerrarViewModal = () => {

        setOpenViewModal(false);

        setUsuarioVer(null);

    };
    // =====================================================
    // CAMBIAR ESTADO
    // =====================================================

    const handleEstado = async (usuario) => {

        try {

            await usuarioService.cambiarEstado(

                usuario.id_usuario,

                !usuario.estado

            );

            await cargarUsuarios();

        }

        catch (error) {

            console.error(
                "Error al cambiar estado:",
                error
            );

            alert(
                error.response?.data?.detail ||
                "No se pudo cambiar el estado del usuario."
            );

        }

    };


    // =====================================================
    // ELIMINAR
    // =====================================================

    const handleEliminar = (usuario) => {

        setUsuarioEliminar(usuario);

    };


    return (

        <>


            {/* =================================================
                HEADER
            ================================================= */}

            <UsuarioHeader

                total={usuarios.length}

                activos={
                    usuarios.filter(
                        u => u.estado
                    ).length
                }

                inactivos={
                    usuarios.filter(
                        u => !u.estado
                    ).length
                }

                onNuevo={() => {

                    setUsuarioEditar(null);

                    setOpenModal(true);

                }}

            />


            {/* =================================================
                BUSCADOR
            ================================================= */}

            <UsuarioSearch

                search={search}

                setSearch={setSearch}

                estado={estado}

                setEstado={setEstado}

                onRefresh={cargarUsuarios}

            />


            {/* =================================================
                TABLA
            ================================================= */}

            <UsuarioTable

                usuarios={usuariosFiltrados}

                loading={loading}


                // EDITAR
                onEditar={(usuario) => {

                    setUsuarioEditar(usuario);

                    setOpenModal(true);

                }}


                // VER
                onVer={abrirVerUsuario}
                // ESTADO
                onEstado={handleEstado}


                // ELIMINAR
                onEliminar={handleEliminar}

            />


            {/* =================================================
                MODAL CREAR / EDITAR
            ================================================= */}

            <UsuarioModal

                open={openModal}

                onClose={() =>
                    setOpenModal(false)
                }

                usuario={usuarioEditar}

                onSuccess={cargarUsuarios}

            />
            {/* =================================================
                MOSTRAR Y CERRAR DETALLE USURIO
            ================================================= */}
            <UsuarioViewModal

                open={openViewModal}

                onClose={cerrarViewModal}

                usuario={usuarioVer}

            />
            {/* =================================================
                DIALOG ELIMINAR
            ================================================= */}
            <UsuarioDeleteDialog

                usuario={usuarioEliminar}

                onClose={() =>
                    setUsuarioEliminar(null)
                }

                onSuccess={cargarUsuarios}

            />

        </>

    );

}


export default UsuarioPage;