"""
=========================================================

REPOSITORY DEL MÓDULO TIPO SERVICIO

Responsabilidad:

- Acceder a SQL Server.
- Ejecutar consultas SQL.
- No contiene lógica de negocio.

=========================================================
"""

from sqlalchemy import text

from app.database.connection import engine


class TipoServicioRepository:

    # =====================================================
    # LISTAR TIPOS DE SERVICIO ACTIVOS
    # =====================================================

    @staticmethod
    def listar():

        sql = text("""

            SELECT

                IdTipoServicio AS id_tipo_servicio,

                NombreTipoServicio AS nombre

            FROM TipoServicio

            WHERE Estado = 1

            ORDER BY NombreTipoServicio

        """)

        with engine.connect() as conn:

            resultado = conn.execute(sql)

            return resultado.mappings().all()
