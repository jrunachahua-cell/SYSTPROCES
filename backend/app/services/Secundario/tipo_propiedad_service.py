from fastapi import HTTPException
from sqlalchemy.exc import IntegrityError
from app.repositories.Secundario.tipo_propiedad_repository import TipoPropiedadRepository


class TipoPropiedadService:
    def __init__(self):
        self.repository = TipoPropiedadRepository()

    @staticmethod
    def _normalizar_nombre(nombre: str) -> str:
        nombre = nombre.strip().upper()
        if not nombre:
            raise HTTPException(
                status_code=422, detail="El nombre es obligatorio.")
        return nombre

    def listar(self, incluir_inactivos: bool = False):
        return self.repository.listar(incluir_inactivos)

    def obtener_por_id(self, id_tipo_propiedad: int):
        registro = self.repository.obtener_por_id(id_tipo_propiedad)
        if not registro:
            raise HTTPException(
                status_code=404, detail="Tipo de propiedad no encontrado.")
        return registro
