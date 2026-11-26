
"""
Repository de Permisos

Responsabilidad:
- Consultar SQL Server.
- Obtener los permisos vigentes del usuario.
- No contiene lógica de negocio.
"""

from sqlalchemy import text

from app.database.connection import engine


class PermisoRepository:

    # Columnas permitidas para comprobar acciones.
    COLUMNAS_ACCION = {
        "ver": "PuedeVer",
        "crear": "PuedeCrear",
        "editar": "PuedeEditar",
    }

    @staticmethod
    def obtener_por_usuario(id_usuario: int):

        with engine.connect() as conn:

            sql = text("""
                SELECT
                    PM.Modulo,
                    PM.PuedeVer,
                    PM.PuedeCrear,
                    PM.PuedeEditar
                FROM dbo.Usuario AS U
                INNER JOIN dbo.Rol AS R
                    ON R.IdRol = U.IdRol
                INNER JOIN dbo.PermisoModulo AS PM
                    ON PM.IdRol = R.IdRol
                WHERE
                    U.IdUsuario = :id_usuario
                    AND U.Estado = 1
                    AND U.Eliminado = 0
                    AND R.Estado = 1
                ORDER BY PM.Modulo
            """)

            resultado = conn.execute(
                sql,
                {"id_usuario": id_usuario}
            )

            return resultado.mappings().all()

    @staticmethod
    def obtener_permiso(
        id_usuario: int,
        modulo: str
    ):

        with engine.connect() as conn:

            sql = text("""
                SELECT TOP 1
                    PM.Modulo,
                    PM.PuedeVer,
                    PM.PuedeCrear,
                    PM.PuedeEditar
                FROM dbo.Usuario AS U
                INNER JOIN dbo.Rol AS R
                    ON R.IdRol = U.IdRol
                INNER JOIN dbo.PermisoModulo AS PM
                    ON PM.IdRol = R.IdRol
                WHERE
                    U.IdUsuario = :id_usuario
                    AND U.Estado = 1
                    AND U.Eliminado = 0
                    AND R.Estado = 1
                    AND PM.Modulo = :modulo
            """)

            resultado = conn.execute(
                sql,
                {
                    "id_usuario": id_usuario,
                    "modulo": modulo
                }
            )

            return resultado.mappings().first()

    @classmethod
    def tiene_permiso(
        cls,
        id_usuario: int,
        modulo: str,
        accion: str
    ) -> bool:

        columna = cls.COLUMNAS_ACCION.get(accion)

        if columna is None:
            return False

        permiso = cls.obtener_permiso(
            id_usuario,
            modulo
        )

        if permiso is None:
            return False

        return bool(permiso[columna])
