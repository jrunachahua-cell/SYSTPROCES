"""
=========================================================

REPOSITORY DEL MÓDULO CONDICIÓN

Responsabilidad:

- Acceder a SQL Server.
- Ejecutar consultas SQL.
- No contiene lógica de negocio.

=========================================================
"""

from sqlalchemy import text

from app.database.connection import engine


class CondicionRepository:

    # =====================================================
    # LISTAR CONDICIONES ACTIVAS
    # =====================================================

    @staticmethod
    def listar():

        sql = text("""

            SELECT

                IdCondicion AS id_condicion,

                NombreCondicion AS nombre

            FROM Condicion

            WHERE Estado = 1

            ORDER BY NombreCondicion

        """)

        with engine.connect() as conn:

            resultado = conn.execute(sql)

            return resultado.mappings().all()
