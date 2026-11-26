from sqlalchemy import text
from app.database.connection import engine


class TipoDocumentoAutorizacionRepository:
    def listar(self, incluir_inactivos: bool = False):
        query = text("""
            SELECT IdTipoDocumentoAutorizacion, NombreTipoDocumento, Estado
            FROM dbo.TipoDocumentoAutorizacion
            WHERE (:incluir_inactivos = 1 OR Estado = 1)
            ORDER BY NombreTipoDocumento
        """)
        with engine.connect() as connection:
            return connection.execute(
                query, {"incluir_inactivos": incluir_inactivos}
            ).mappings().all()

    def obtener_por_id(self, id_tipo_documento: int):
        query = text("""
            SELECT IdTipoDocumentoAutorizacion, NombreTipoDocumento, Estado
            FROM dbo.TipoDocumentoAutorizacion
            WHERE IdTipoDocumentoAutorizacion = :id
        """)
        with engine.connect() as connection:
            return connection.execute(query, {"id": id_tipo_documento}).mappings().first()

    def obtener_por_nombre(self, nombre: str, excluir_id: int | None = None):
        query = text("""
            SELECT IdTipoDocumentoAutorizacion, NombreTipoDocumento, Estado
            FROM dbo.TipoDocumentoAutorizacion
            WHERE UPPER(LTRIM(RTRIM(NombreTipoDocumento))) =
                  UPPER(LTRIM(RTRIM(:nombre)))
              AND (:excluir_id IS NULL OR IdTipoDocumentoAutorizacion <> :excluir_id)
        """)
        with engine.connect() as connection:
            return connection.execute(
                query, {"nombre": nombre, "excluir_id": excluir_id}
            ).mappings().first()
