
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.exc import SQLAlchemyError

from app.services.Principal.padron_autocolectivo_service import (
    PadronAutocolectivoService
)

from app.schemas.Principal.padron_autocolectivo_schema import (
    PadronAutocolectivoCreate,
    PadronAutocolectivoUpdate,
    PadronAutocolectivoResponse,
    MensajeResponse
)

from app.auth.permissions import requiere_permiso
router = APIRouter(
    prefix="/padrones-autocolectivos",
    tags=["Padrones Auto Colectivo"]
)

service = PadronAutocolectivoService()


@router.get(
    "/",
    response_model=list[PadronAutocolectivoResponse]
)
def listar_padrones(
    _: dict = Depends(
        requiere_permiso("PadronFlotaAutocolectivo", "ver")
    )
):
    try:
        return service.listar()
    except SQLAlchemyError:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Error al consultar los padrones de Auto Colectivo."
        )


@router.get(
    "/{id_padron}",
    response_model=PadronAutocolectivoResponse
)
def obtener_padron(
    id_padron: int,
    _: dict = Depends(
        requiere_permiso("PadronFlotaAutocolectivo", "ver")
    )
):
    try:
        return service.obtener_por_id(id_padron)
    except ValueError as error:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=str(error)
        )
    except SQLAlchemyError:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Error al consultar el padrón de Auto Colectivo."
        )


@router.post(
    "/",
    response_model=PadronAutocolectivoResponse,
    status_code=status.HTTP_201_CREATED
)
def crear_padron(
    datos: PadronAutocolectivoCreate,
    _: dict = Depends(
        requiere_permiso("PadronFlotaAutocolectivo", "crear")
    )
):
    try:
        return service.crear(datos.model_dump())
    except ValueError as error:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(error)
        )
    except SQLAlchemyError:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Error al registrar el padrón de Auto Colectivo."
        )


@router.patch(
    "/{id_padron}",
    response_model=PadronAutocolectivoResponse
)
def actualizar_padron(
    id_padron: int,
    datos: PadronAutocolectivoUpdate,
    _: dict = Depends(
        requiere_permiso("PadronFlotaAutocolectivo", "editar")
    )
):
    try:
        return service.actualizar(
            id_padron,
            datos.model_dump()
        )
    except ValueError as error:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(error)
        )
    except SQLAlchemyError:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Error al actualizar el padrón de Auto Colectivo."
        )
