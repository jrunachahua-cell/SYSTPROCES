from fastapi import APIRouter, Query, status
from app.schemas.Secundario.tipo_propiedad_schema import (
    TipoPropiedadRespuesta,
)
from app.services.Secundario.tipo_propiedad_service import TipoPropiedadService

router = APIRouter(
    prefix="/tipo-propiedad",
    tags=["Catálogos - Tipo de propiedad"],
)
service = TipoPropiedadService()


@router.get("/", response_model=list[TipoPropiedadRespuesta])
def listar_tipo_propiedad(
    incluir_inactivos: bool = Query(
        False, description="Incluir registros inactivos")
):
    return service.listar(incluir_inactivos)


@router.get("/{id_tipo_propiedad}", response_model=TipoPropiedadRespuesta)
def obtener_tipo_propiedad(id_tipo_propiedad: int):
    return service.obtener_por_id(id_tipo_propiedad)
