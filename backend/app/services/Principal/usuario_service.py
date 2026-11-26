"""
=========================================================
Servicio de Usuarios

Responsabilidad:
- Contener la lógica del negocio.
- Validar información.
- Comunicarse con el Repository.
- NO ejecutar SQL directamente.
=========================================================
"""
from app.auth.password import (
    hash_password,
    verify_password
)
from app.repositories.Principal.usuario_repository import UsuarioRepository
from fastapi import HTTPException, status


class UsuarioService:
    """
    Servicio encargado de la lógica del módulo Usuarios.
    """

    # =====================================================
    # Listar todos los usuarios
    # =====================================================

    @staticmethod
    def listar():

        usuarios = UsuarioRepository.obtener_todos()

        return [

            {

                "id_usuario": u["IdUsuario"],

                "usuario": u["Usuario"],

                "nombres": u["Nombres"],

                "apellidos": u["Apellidos"],

                "dni": u["DNI"],

                "correo": u["Correo"],

                "id_rol": u["IdRol"],

                "rol": u["NombreRol"],

                "estado": u["Estado"],

                "fecha_registro": u["FechaRegistro"],

                "ultimo_acceso": u["UltimoAcceso"]

            }

            for u in usuarios
        ]

    # =====================================================
    # Obtener usuario por ID
    # =====================================================
    @staticmethod
    def obtener_por_id(id_usuario: int):

        usuario = UsuarioRepository.obtener_por_id(id_usuario)

        if usuario is None:

            raise HTTPException(
                status_code=404,
                detail="Usuario no encontrado."
            )

        return {

            "id_usuario": usuario["IdUsuario"],

            "usuario": usuario["Usuario"],

            "nombres": usuario["Nombres"],

            "apellidos": usuario["Apellidos"],

            "dni": usuario["DNI"],

            "correo": usuario["Correo"],

            "id_rol": usuario["IdRol"],

            "rol": usuario["NombreRol"],

            "estado": usuario["Estado"],

            "fecha_registro": usuario["FechaRegistro"],

            "ultimo_acceso": usuario["UltimoAcceso"]

        }

    # =====================================================
    # Validar si un usuario existe
    # =====================================================
    @staticmethod
    def existe_usuario(usuario: str):

        return UsuarioRepository.obtener_por_usuario(usuario)

    # =====================================================
    # Validar si un DNI ya existe
    # =====================================================
    @staticmethod
    def existe_dni(dni: str):

        if dni is None:
            return None

        return UsuarioRepository.obtener_por_dni(dni)
    # =====================================================
    # Crear usuario
    # =====================================================

    @staticmethod
    def crear(datos):

        if UsuarioRepository.obtener_por_usuario(
            datos.usuario
        ):

            raise HTTPException(
                status_code=400,
                detail="El usuario ya existe."
            )

        if datos.dni:

            if UsuarioRepository.obtener_por_dni(
                datos.dni
            ):

                raise HTTPException(
                    status_code=400,
                    detail="El DNI ya existe."
                )

        if datos.correo:

            if UsuarioRepository.obtener_por_correo(
                datos.correo
            ):

                raise HTTPException(
                    status_code=400,
                    detail="El correo ya existe."
                )

        password_hash = hash_password(
            datos.password
        )

        id_usuario = UsuarioRepository.crear(
            {
                "usuario": datos.usuario,
                "password_hash": password_hash,
                "nombres": datos.nombres,
                "apellidos": datos.apellidos,
                "dni": datos.dni,
                "correo": datos.correo,
                "id_rol": datos.id_rol
            }
        )

        return {

            "id_usuario": id_usuario,

            "usuario": datos.usuario,

            "mensaje": "Usuario registrado correctamente."
        }
    # =====================================================
    # Actualizar usuario
    # =====================================================

    @staticmethod
    def actualizar(
        id_usuario: int,
        datos
    ):

        usuario = UsuarioRepository.obtener_por_id(id_usuario)

        if usuario is None:

            raise HTTPException(
                status_code=404,
                detail="Usuario no encontrado."
            )

        datos_actualizados = {

            "usuario": (
                datos.usuario
                if datos.usuario is not None
                else usuario["Usuario"]
            ),

            "nombres": (
                datos.nombres
                if datos.nombres is not None
                else usuario["Nombres"]
            ),

            "apellidos": (
                datos.apellidos
                if datos.apellidos is not None
                else usuario["Apellidos"]
            ),

            "dni": (
                datos.dni
                if datos.dni is not None
                else usuario["DNI"]
            ),

            "correo": (
                datos.correo
                if datos.correo is not None
                else usuario["Correo"]
            ),

            "id_rol": (
                datos.id_rol
                if datos.id_rol is not None
                else usuario["IdRol"]
            )

        }

        # =====================================================
        # VALIDAR USUARIO
        # =====================================================

        if datos_actualizados["usuario"] != usuario["Usuario"]:

            existe = UsuarioRepository.obtener_por_usuario(
                datos_actualizados["usuario"]
            )

            if existe:

                raise HTTPException(
                    status_code=400,
                    detail="El usuario ya existe."
                )

        # =====================================================
        # VALIDAR DNI
        # =====================================================

        if datos_actualizados["dni"]:

            if datos_actualizados["dni"] != usuario["DNI"]:

                existe = UsuarioRepository.obtener_por_dni(
                    datos_actualizados["dni"]
                )

                if existe:

                    raise HTTPException(
                        status_code=400,
                        detail="El DNI ya existe."
                    )

        # =====================================================
        # VALIDAR CORREO
        # =====================================================

        if datos_actualizados["correo"]:

            if datos_actualizados["correo"] != usuario["Correo"]:

                existe = UsuarioRepository.obtener_por_correo(
                    datos_actualizados["correo"]
                )

                if existe:

                    raise HTTPException(
                        status_code=400,
                        detail="El correo ya existe."
                    )

        # =====================================================
        # ACTUALIZAR
        # =====================================================

        UsuarioRepository.actualizar(
            id_usuario,
            datos_actualizados
        )

        return {

            "mensaje": "Usuario actualizado correctamente."

        }
    # =====================================================
    # Cambiar estado
    # =====================================================

    @staticmethod
    def cambiar_estado(
        id_usuario: int,
        estado: bool
    ):

        usuario = UsuarioRepository.obtener_por_id(
            id_usuario
        )

        if usuario is None:

            raise HTTPException(
                status_code=404,
                detail="Usuario no encontrado."
            )
        if usuario["Estado"] == estado:

            raise HTTPException(
                status_code=400,
                detail="El usuario ya tiene ese estado."
            )
        UsuarioRepository.cambiar_estado(
            id_usuario,
            estado
        )

        return {

            "mensaje": "Estado actualizado correctamente."
        }
    # =====================================================
    # Cambiar contraseña
    # =====================================================

    @staticmethod
    def cambiar_password(
        id_usuario: int,
        datos
    ):

        usuario = UsuarioRepository.obtener_por_id(
            id_usuario
        )

        if usuario is None:

            raise HTTPException(
                status_code=404,
                detail="Usuario no encontrado."
            )

        usuario_bd = UsuarioRepository.obtener_password(id_usuario)

        if not verify_password(
            datos.password_actual,
            usuario_bd["PasswordHash"]
        ):

            raise HTTPException(
                status_code=400,
                detail="La contraseña actual es incorrecta."
            )

        nuevo_hash = hash_password(
            datos.password_nueva
        )
        if datos.password_actual == datos.password_nueva:

            raise HTTPException(
                status_code=400,
                detail="La nueva contraseña debe ser diferente."
            )
        UsuarioRepository.actualizar_password(
            id_usuario,
            nuevo_hash
        )

        return {

            "mensaje": "Contraseña actualizada correctamente."
        }
    # =====================================================
    # Eliminar usuario (lógico)
    # =====================================================

    @staticmethod
    def eliminar(id_usuario: int):

        usuario = UsuarioRepository.obtener_por_id(id_usuario)

        if usuario is None:

            raise HTTPException(
                status_code=404,
                detail="Usuario no encontrado."
            )

        UsuarioRepository.eliminar_logico(id_usuario)

        return {
            "mensaje": "Usuario eliminado correctamente."
        }
