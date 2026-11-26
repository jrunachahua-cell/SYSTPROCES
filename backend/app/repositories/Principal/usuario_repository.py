"""
=========================================================
Repository de Usuarios

Responsabilidad:
- Acceder a SQL Server.
- Ejecutar consultas SQL.
- NO contiene lógica de negocio.
=========================================================
"""

from sqlalchemy import text

from app.database.connection import engine


class UsuarioRepository:
    """
    Repositorio encargado de todas las operaciones
    sobre la tabla Usuario.
    """

    # =====================================================
    # Obtener todos los usuarios
    # =====================================================
    @staticmethod
    def obtener_todos():

        with engine.connect() as conn:

            sql = text("""
                SELECT
                    U.IdUsuario,
                    U.Usuario,
                    U.Nombres,
                    U.Apellidos,
                    U.DNI,
                    U.Correo,
                    U.IdRol,
                    R.NombreRol,
                    U.Estado,
                    U.Eliminado,
                    U.FechaRegistro,
                    U.UltimoAcceso
                FROM Usuario U
                INNER JOIN Rol R
                    ON U.IdRol = R.IdRol
                WHERE U.Eliminado = 0
                ORDER BY
                    U.Nombres,
                    U.Apellidos
            """)

            resultado = conn.execute(sql)

            return resultado.mappings().all()

    # =====================================================
    # Obtener un usuario por ID
    # =====================================================
    @staticmethod
    def obtener_por_id(id_usuario: int):

        with engine.connect() as conn:

            sql = text("""
                SELECT
                    U.IdUsuario,
                    U.Usuario,
                    U.Nombres,
                    U.Apellidos,
                    U.DNI,
                    U.Correo,
                    U.IdRol,
                    R.NombreRol,
                    U.Estado,
                    U.Eliminado,
                    U.FechaRegistro,
                    U.UltimoAcceso

                FROM Usuario U

                INNER JOIN Rol R
                    ON U.IdRol = R.IdRol

                WHERE
                    U.IdUsuario = :id_usuario
                    AND U.Eliminado = 0
            """)

            resultado = conn.execute(
                sql,
                {
                    "id_usuario": id_usuario
                }
            )

            return resultado.mappings().first()
    # =====================================================
    # Obtener PasswordHash
    # =====================================================

    @staticmethod
    def obtener_password(id_usuario: int):

        with engine.connect() as conn:

            sql = text("""
                SELECT PasswordHash
                FROM Usuario
                WHERE IdUsuario = :id_usuario
            """)

            resultado = conn.execute(
                sql,
                {
                    "id_usuario": id_usuario
                }
            )

            return resultado.mappings().first()
    # =====================================================
    # Buscar usuario por nombre de usuario
    # =====================================================

    @staticmethod
    def obtener_por_usuario(usuario: str):

        with engine.connect() as conn:

            sql = text("""
                SELECT *
                FROM Usuario
                WHERE Usuario = :usuario
            """)

            resultado = conn.execute(
                sql,
                {
                    "usuario": usuario
                }
            )

            return resultado.mappings().first()

    # =====================================================
    # Buscar usuario por DNI
    # =====================================================
    @staticmethod
    def obtener_por_dni(dni: str):

        with engine.connect() as conn:

            sql = text("""
                SELECT *
                FROM Usuario
                WHERE DNI = :dni
            """)

            resultado = conn.execute(
                sql,
                {
                    "dni": dni
                }
            )

            return resultado.mappings().first()
    # =====================================================
    # Crear usuario
    # =====================================================

    @staticmethod
    def crear(datos: dict):

        with engine.begin() as conn:

            sql = text("""
                INSERT INTO Usuario
                (
                    Usuario,
                    PasswordHash,
                    Nombres,
                    Apellidos,
                    DNI,
                    Correo,
                    IdRol,
                    Estado
                )

                OUTPUT INSERTED.IdUsuario

                VALUES
                (
                    :usuario,
                    :password_hash,
                    :nombres,
                    :apellidos,
                    :dni,
                    :correo,
                    :id_rol,
                    1
                )
            """)

            id_usuario = conn.execute(
                sql,
                datos
            ).scalar_one()

            return id_usuario
    # =====================================================
    # Actualizar usuario
    # =====================================================

    @staticmethod
    def actualizar(id_usuario: int, datos: dict):

        with engine.begin() as conn:

            datos["id_usuario"] = id_usuario

            sql = text("""
                UPDATE Usuario
                SET
                    Usuario = :usuario,
                    Nombres = :nombres,
                    Apellidos = :apellidos,
                    DNI = :dni,
                    Correo = :correo,
                    IdRol = :id_rol,
                    FechaActualizacion = GETDATE()

                WHERE IdUsuario = :id_usuario
            """)

            conn.execute(sql, datos)
    # =====================================================
    # Cambiar estado
    # =====================================================

    @staticmethod
    def cambiar_estado(id_usuario: int, estado: bool):

        with engine.begin() as conn:

            sql = text("""
                UPDATE Usuario
                SET
                    Estado = :estado,
                    FechaActualizacion = GETDATE()

                WHERE IdUsuario = :id_usuario
            """)

            conn.execute(
                sql,
                {
                    "estado": estado,
                    "id_usuario": id_usuario
                }
            )
    # =====================================================
    # Actualizar contraseña
    # =====================================================

    @staticmethod
    def actualizar_password(
        id_usuario: int,
        password_hash: str
    ):

        with engine.begin() as conn:

            sql = text("""
                UPDATE Usuario
                SET
                    PasswordHash = :password_hash,
                    FechaActualizacion = GETDATE()

                WHERE IdUsuario = :id_usuario
            """)

            conn.execute(
                sql,
                {
                    "password_hash": password_hash,
                    "id_usuario": id_usuario
                }
            )
    # =====================================================
    # Eliminación lógica
    # =====================================================

    @staticmethod
    def eliminar_logico(id_usuario: int):

        with engine.begin() as conn:

            sql = text("""
                UPDATE Usuario
                SET
                    Estado = 0,
                    Eliminado = 1,
                    FechaActualizacion = GETDATE()

                WHERE IdUsuario = :id_usuario
            """)

            conn.execute(
                sql,
                {
                    "id_usuario": id_usuario
                }
            )
    # =====================================================
    # Verificar correo existente
    # =====================================================

    @staticmethod
    def existe_correo(correo: str):

        with engine.connect() as conn:

            sql = text("""
                SELECT COUNT(*)
                FROM Usuario
                WHERE Correo = :correo
            """)

            return conn.execute(
                sql,
                {
                    "correo": correo
                }
            ).scalar_one() > 0
    # =====================================================
    # Buscar por correo
    # =====================================================

    @staticmethod
    def obtener_por_correo(correo: str):

        with engine.connect() as conn:

            sql = text("""
                SELECT *
                FROM Usuario
                WHERE Correo = :correo
            """)

            resultado = conn.execute(
                sql,
                {
                    "correo": correo
                }
            )

            return resultado.mappings().first()
    # =====================================================
    # Actualizar último acceso
    # =====================================================

    @staticmethod
    def actualizar_ultimo_acceso(id_usuario: int):

        with engine.begin() as conn:

            sql = text("""
                UPDATE Usuario
                SET
                    UltimoAcceso = GETDATE()

                WHERE IdUsuario = :id_usuario
            """)

            conn.execute(
                sql,
                {
                    "id_usuario": id_usuario
                }
            )
