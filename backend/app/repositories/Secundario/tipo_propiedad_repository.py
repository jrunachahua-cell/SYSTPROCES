from sqlalchemy import text
from app.database.connection import engine


class TipoPropiedadRepository:
    def listar(self, incluir_inactivos: bool = False):
        query = text("""
            SELECT IdTipoPropiedad, NombreTipoPropiedad, Estado
            FROM dbo.TipoPropiedad
            WHERE (:incluir_inactivos = 1 OR Estado = 1)
            ORDER BY NombreTipoPropiedad
        """)
        with engine.connect() as connection:
            return connection.execute(
                query, {"incluir_inactivos": incluir_inactivos}
            ).mappings().all()

    def obtener_por_id(self, id_tipo_propiedad: int):
        query = text("""
            SELECT IdTipoPropiedad, NombreTipoPropiedad, Estado
            FROM dbo.TipoPropiedad
            WHERE IdTipoPropiedad = :id
        """)
        with engine.connect() as connection:
            return connection.execute(query, {"id": id_tipo_propiedad}).mappings().first()

    def obtener_por_nombre(self, nombre: str, excluir_id: int | None = None):
        query = text("""
            SELECT IdTipoPropiedad, NombreTipoPropiedad, Estado
            FROM dbo.TipoPropiedad
            WHERE UPPER(LTRIM(RTRIM(NombreTipoPropiedad))) =
                  UPPER(LTRIM(RTRIM(:nombre)))
              AND (:excluir_id IS NULL OR IdTipoPropiedad <> :excluir_id)
        """)
        with engine.connect() as connection:
            return connection.execute(
                query, {"nombre": nombre, "excluir_id": excluir_id}
            ).mappings().first()
