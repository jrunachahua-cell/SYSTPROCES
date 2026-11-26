
from sqlalchemy import text

from app.database.connection import engine


class RutaTuristicaRepository:

    # =====================================================
    # LISTAR RUTAS TURÍSTICAS
    # =====================================================

    def obtener_rutas(self):

        query = text("""
            SELECT
                IdRutaTuristica,
                NombreRuta,
                Estado
            FROM dbo.RutaTuristica
            WHERE Estado = 1
            ORDER BY NombreRuta
        """)

        with engine.connect() as connection:

            result = connection.execute(query)

            return [
                {
                    "id_ruta_turistica": row.IdRutaTuristica,
                    "nombre_ruta": row.NombreRuta,
                    "estado": bool(row.Estado)
                }
                for row in result
            ]
