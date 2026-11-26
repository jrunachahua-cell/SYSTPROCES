from fastapi import HTTPException
from sqlalchemy.exc import IntegrityError
from app.repositories.Secundario.tipo_documento_autorizacion_repository import (
    TipoDocumentoAutorizacionRepository,
)


class TipoDocumentoAutorizacionService:
    def __init__(self):
        self.repository = TipoDocumentoAutorizacionRepository()

    @staticmethod
    def _normalizar_nombre(nombre: str) -> str:
        nombre = nombre.strip().upper()
        if not nombre:
            raise HTTPException(
                status_code=422, detail="El nombre es obligatorio.")
        return nombre

    def listar(self, incluir_inactivos: bool = False):
        return self.repository.listar(incluir_inactivos)

    def obtener_por_id(self, id_tipo_documento: int):
        registro = self.repository.obtener_por_id(id_tipo_documento)
        if not registro:
            raise HTTPException(
                status_code=404, detail="Tipo de documento de autorización no encontrado.")
        return registro
