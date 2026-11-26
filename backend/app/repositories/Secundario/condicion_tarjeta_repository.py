"""
=========================================================

REPOSITORY DEL MÓDULO CONDICIÓN DE TARJETA

Responsabilidad:

- Acceder a SQL Server.
- Ejecutar consultas SQL.
- No contiene reglas de negocio.

=========================================================
"""

from sqlalchemy import text

from app.database.connection import engine


class CondicionTarjetaRepository:

    # =====================================================
    # LISTAR CONDICIONES DE TARJETA ACTIVAS
    # =====================================================

    @staticmethod
    def listar():

        sql = text("""
            
            SELECT

                IdCondicionTarjeta AS id_condicion_tarjeta,

                NombreCondicionTarjeta AS nombre

            FROM dbo.CondicionTarjeta

            WHERE Estado = 1

            ORDER BY NombreCondicionTarjeta

        """)

        with engine.connect() as conn:

            resultado = conn.execute(sql)

            return resultado.mappings().all()
