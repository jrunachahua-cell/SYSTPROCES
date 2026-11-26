"""
=========================================================

REPOSITORY DEL MÓDULO ROL

Responsabilidad:

- Acceder a la Base de Datos.
- Ejecutar consultas SQL.
- No contiene reglas de negocio.

=========================================================
"""

from sqlalchemy import text

from app.database.connection import engine


class RolRepository:

    @staticmethod
    def listar():
        """
        Obtiene todos los roles activos.
        """

        sql = text("""

            SELECT

                IdRol        AS id_rol,

                NombreRol    AS nombre

            FROM Rol

            WHERE Estado = 1

            ORDER BY NombreRol

        """)

        with engine.connect() as conn:

            resultado = conn.execute(sql)

            return resultado.mappings().all()
