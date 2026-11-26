from fastapi import APIRouter, Query, status
from app.schemas.Secundario.tipo_documento_autorizacion_schema import (
    TipoDocumentoAutorizacionRespuesta,
)
from app.services.Secundario.tipo_documento_autorizacion_service import (
    TipoDocumentoAutorizacionService,
)

router = APIRouter(
    prefix="/tipo-documento-autorizacion",
    tags=["Catálogos - Tipo de documento de autorización"],
)
service = TipoDocumentoAutorizacionService()


@router.get("/", response_model=list[TipoDocumentoAutorizacionRespuesta])
def listar_tipos_documento(
    incluir_inactivos: bool = Query(
        False, description="Incluir registros inactivos")
):
    return service.listar(incluir_inactivos)


@router.get("/{id_tipo_documento}", response_model=TipoDocumentoAutorizacionRespuesta)
def obtener_tipo_documento(id_tipo_documento: int):
    return service.obtener_por_id(id_tipo_documento)
