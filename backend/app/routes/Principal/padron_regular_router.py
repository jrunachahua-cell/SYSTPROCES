from fastapi import APIRouter, Depends, HTTPException

from app.auth.permissions import requiere_permiso

from app.schemas.Principal.padron_regular_schema import (
    PadronRegularCreate,
    PadronRegularUpdate,
    PadronRegularResponse,
    PadronRegularResultado
)

from app.services.Principal.padron_regular_service import (
    PadronRegularService
)


router = APIRouter(
    prefix="/padrones-regulares",
    tags=["Padrones Regulares"]
)

service = PadronRegularService()


@router.get(
    "/",
    response_model=list[PadronRegularResponse],
    dependencies=[Depends(requiere_permiso("PadronFlotaRegular", "ver"))]
)
def listar_padrones_regulares():
    try:
        return service.listar()

    except ValueError as error:
        raise HTTPException(
            status_code=400,
            detail=str(error)
        )


@router.get(
    "/{id_padron}",
    response_model=PadronRegularResponse,
    dependencies=[Depends(requiere_permiso("PadronFlotaRegular", "ver"))]
)
def obtener_padron_regular(id_padron: int):
    try:
        return service.obtener_por_id(id_padron)

    except ValueError as error:
        raise HTTPException(
            status_code=404,
            detail=str(error)
        )


@router.post(
    "/",
    response_model=PadronRegularResultado,
    status_code=201,
    dependencies=[Depends(requiere_permiso("PadronFlotaRegular", "crear"))]
)
def crear_padron_regular(datos: PadronRegularCreate):
    try:
        return service.crear(datos)

    except ValueError as error:
        raise HTTPException(
            status_code=400,
            detail=str(error)
        )


@router.patch(
    "/{id_padron}",
    response_model=PadronRegularResultado,
    dependencies=[Depends(requiere_permiso("PadronFlotaRegular", "editar"))]
)
def actualizar_padron_regular(
    id_padron: int,
    datos: PadronRegularUpdate
):
    try:
        return service.actualizar(id_padron, datos)

    except ValueError as error:
        mensaje = str(error)

        if "no existe" in mensaje.lower():
            raise HTTPException(
                status_code=404,
                detail=mensaje
            )

        raise HTTPException(
            status_code=400,
            detail=mensaje
        )
