from fastapi import APIRouter, Depends, HTTPException

from app.auth.permissions import requiere_permiso

from app.schemas.Principal.padron_trabajadores_schema import (
    PadronTrabajadoresCreate,
    PadronTrabajadoresUpdate,
    PadronTrabajadoresResponse,
    PadronTrabajadoresResultado
)

from app.services.Principal.padron_trabajadores_service import (
    PadronTrabajadoresService
)


router = APIRouter(
    prefix="/padrones-trabajadores",
    tags=["Padrones Trabajadores"]
)

service = PadronTrabajadoresService()


@router.get(
    "/",
    response_model=list[PadronTrabajadoresResponse],
    dependencies=[
        Depends(requiere_permiso("PadronFlotaTrabajadores", "ver"))
    ]
)
def listar_padrones_trabajadores():
    try:
        return service.listar()

    except ValueError as error:
        raise HTTPException(
            status_code=400,
            detail=str(error)
        )


@router.get(
    "/{id_padron}",
    response_model=PadronTrabajadoresResponse,
    dependencies=[
        Depends(requiere_permiso("PadronFlotaTrabajadores", "ver"))
    ]
)
def obtener_padron_trabajadores(id_padron: int):
    try:
        return service.obtener_por_id(id_padron)

    except ValueError as error:
        raise HTTPException(
            status_code=404,
            detail=str(error)
        )


@router.post(
    "/",
    response_model=PadronTrabajadoresResultado,
    status_code=201,
    dependencies=[
        Depends(requiere_permiso("PadronFlotaTrabajadores", "crear"))
    ]
)
def crear_padron_trabajadores(datos: PadronTrabajadoresCreate):
    try:
        return service.crear(datos)

    except ValueError as error:
        raise HTTPException(
            status_code=400,
            detail=str(error)
        )


@router.patch(
    "/{id_padron}",
    response_model=PadronTrabajadoresResultado,
    dependencies=[
        Depends(requiere_permiso("PadronFlotaTrabajadores", "editar"))
    ]
)
def actualizar_padron_trabajadores(
    id_padron: int,
    datos: PadronTrabajadoresUpdate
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
