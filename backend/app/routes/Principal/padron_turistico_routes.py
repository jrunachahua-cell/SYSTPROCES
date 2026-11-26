
from fastapi import APIRouter, Depends, HTTPException, Query, status

from app.auth.permissions import requiere_permiso

from app.schemas.Principal.padron_turistico_schema import (
    PadronTuristicoCreate,
    PadronTuristicoUpdate,
    PadronTuristicoResponse,
    PadronTuristicoMensaje,
)

from app.services.Principal.padron_turistico_service import (
    PadronTuristicoService,
)


router = APIRouter(
    prefix="/padrones-turisticos",
    tags=["Padrón de Flota Turística"],
)

service = PadronTuristicoService()


# =====================================================
# LISTAR PADRONES
# =====================================================

@router.get(
    "/",
    response_model=list[PadronTuristicoResponse]
)
def listar_padrones(
    solo_activos: bool = Query(default=False),

    usuario_actual=Depends(
        requiere_permiso("PadronFlotaTuristica", "ver")
    ),
):

    try:
        return service.listar(solo_activos)

    except RuntimeError as error:
        raise HTTPException(
            status_code=500,
            detail=str(error)
        ) from error


# =====================================================
# CREAR PADRÓN
# =====================================================

@router.post(
    "/",
    response_model=PadronTuristicoMensaje,
    status_code=status.HTTP_201_CREATED,
)
def crear_padron(
    datos: PadronTuristicoCreate,

    usuario_actual=Depends(
        requiere_permiso("PadronFlotaTuristica", "crear")
    ),
):

    try:
        return service.crear(datos.model_dump())

    except ValueError as error:
        raise HTTPException(
            status_code=400,
            detail=str(error)
        ) from error

    except RuntimeError as error:
        raise HTTPException(
            status_code=500,
            detail=str(error)
        ) from error


# =====================================================
# OBTENER PADRÓN POR ID
# =====================================================

@router.get(
    "/{id_padron}",
    response_model=PadronTuristicoResponse
)
def obtener_padron(
    id_padron: int,

    usuario_actual=Depends(
        requiere_permiso("PadronFlotaTuristica", "ver")
    ),
):

    try:
        return service.obtener_por_id(id_padron)

    except ValueError as error:
        raise HTTPException(
            status_code=404,
            detail=str(error)
        ) from error

    except RuntimeError as error:
        raise HTTPException(
            status_code=500,
            detail=str(error)
        ) from error


# =====================================================
# ACTUALIZAR PADRÓN
# =====================================================

@router.patch(
    "/{id_padron}",
    response_model=PadronTuristicoMensaje
)
def actualizar_padron(
    id_padron: int,
    datos: PadronTuristicoUpdate,

    usuario_actual=Depends(
        requiere_permiso("PadronFlotaTuristica", "editar")
    ),
):

    try:

        return service.actualizar(
            id_padron,
            datos.model_dump(exclude_unset=True)
        )

    except ValueError as error:

        mensaje = str(error)

        codigo = (
            404
            if "no existe" in mensaje.lower()
            else 400
        )

        raise HTTPException(
            status_code=codigo,
            detail=mensaje
        ) from error

    except RuntimeError as error:

        raise HTTPException(
            status_code=500,
            detail=str(error)
        ) from error
