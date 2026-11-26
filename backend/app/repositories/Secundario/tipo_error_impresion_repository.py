"""
=========================================================

REPOSITORY DEL MÓDULO TIPO ERROR DE IMPRESIÓN

Responsabilidad:

- Acceder a SQL Server.
- Ejecutar consultas SQL.
- No contiene reglas de negocio.

=========================================================
"""

from sqlalchemy import text

from app.database.connection import engine


class TipoErrorImpresionRepository:

    # =====================================================
    # LISTAR TIPOS DE ERROR ACTIVOS
    # =====================================================

    @staticmethod
    def listar():

        sql = text("""
            
            SELECT

                IdTipoErrorImpresion
                    AS id_tipo_error_impresion,

                NombreErrorImpresion
                    AS nombre

            FROM dbo.TipoErrorImpresion

            WHERE Estado = 1

            ORDER BY NombreErrorImpresion

        """)

        with engine.connect() as conn:

            resultado = conn.execute(sql)

            return resultado.mappings().all()
