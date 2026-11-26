
from fastapi import APIRouter, Depends, HTTPException, status

from app.auth.permissions import requiere_permiso

from app.schemas.Principal.padron_privado_schema import (
    PadronPrivadoCreate,
    PadronPrivadoUpdate,
    PadronPrivadoResponse,
    PadronPrivadoMensaje,
)

from app.services.Principal.padron_privado_service import (
    PadronPrivadoService
)


router = APIRouter(
    prefix="/padrones-privados",
    tags=["Padrón de Flota Privada"],
)

service = PadronPrivadoService()


# =====================================================
# LISTAR PADRONES
# =====================================================

@router.get(
    "/",
    response_model=list[PadronPrivadoResponse]
)
def listar_padrones(
    usuario_actual=Depends(
        requiere_permiso("PadronFlotaPrivada", "ver")
    ),
):
    try:
        return service.listar()

    except RuntimeError as error:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=str(error)
        ) from error


# =====================================================
# CREAR PADRÓN
# =====================================================

@router.post(
    "/",
    response_model=PadronPrivadoMensaje,
    status_code=status.HTTP_201_CREATED
)
def crear_padron(
    datos: PadronPrivadoCreate,
    usuario_actual=Depends(
        requiere_permiso("PadronFlotaPrivada", "crear")
    ),
):
    try:
        return service.crear(
            datos.model_dump()
        )

    except ValueError as error:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(error)
        ) from error

    except RuntimeError as error:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=str(error)
        ) from error


# =====================================================
# OBTENER PADRÓN POR ID
# =====================================================

@router.get(
    "/{id_padron_privado}",
    response_model=PadronPrivadoResponse
)
def obtener_padron(
    id_padron_privado: int,
    usuario_actual=Depends(
        requiere_permiso("PadronFlotaPrivada", "ver")
    ),
):
    try:
        return service.obtener_por_id(
            id_padron_privado
        )

    except ValueError as error:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=str(error)
        ) from error

    except RuntimeError as error:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=str(error)
        ) from error


# =====================================================
# ACTUALIZAR PADRÓN
# =====================================================

@router.patch(
    "/{id_padron_privado}",
    response_model=PadronPrivadoMensaje
)
def actualizar_padron(
    id_padron_privado: int,
    datos: PadronPrivadoUpdate,
    usuario_actual=Depends(
        requiere_permiso("PadronFlotaPrivada", "editar")
    ),
):
    try:
        return service.actualizar(
            id_padron_privado,
            datos.model_dump(exclude_unset=True)
        )

    except ValueError as error:
        mensaje = str(error)

        codigo = (
            status.HTTP_404_NOT_FOUND
            if "no existe" in mensaje.lower()
            or "no se encontró" in mensaje.lower()
            else status.HTTP_400_BAD_REQUEST
        )

        raise HTTPException(
            status_code=codigo,
            detail=mensaje
        ) from error

    except RuntimeError as error:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=str(error)
        ) from error
