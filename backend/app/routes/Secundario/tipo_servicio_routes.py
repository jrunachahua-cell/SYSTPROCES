"""
=========================================================
RUTAS DEL MÓDULO TIPO SERVICIO
=========================================================
"""

from typing import List

from fastapi import APIRouter, Depends

from app.auth.dependencies import get_current_user

from app.schemas.Secundario.tipo_servicio_schema import (
    TipoServicioResponse
)

from app.services.Secundario.tipo_servicio_service import (
    TipoServicioService
)


router = APIRouter(
    prefix="/tipos-servicio",
    tags=["Tipos de Servicio"]
)

# =========================================================
# LISTAR TIPOS DE SERVICIO
# =========================================================


@router.get(
    "/",
    response_model=List[TipoServicioResponse]
)
def listar(
    usuario_actual=Depends(get_current_user)
):

    return TipoServicioService.listar()
