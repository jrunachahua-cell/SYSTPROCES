"""
=========================================================

RUTAS DEL MÓDULO CONDICIÓN

Responsabilidad:

- Exponer los endpoints HTTP.
- Proteger las rutas con JWT.
- Delegar el trabajo al Service.

Este módulo solamente permite:

GET /condiciones/

=========================================================
"""

from typing import List

from fastapi import APIRouter, Depends

from app.auth.dependencies import get_current_user

from app.schemas.Secundario.condicion_schema import (
    CondicionResponse
)

from app.services.Secundario.condicion_service import (
    CondicionService
)


router = APIRouter(
    prefix="/condiciones",
    tags=["Condiciones"]
)


# =========================================================
# LISTAR CONDICIONES
# =========================================================

@router.get(
    "/",
    response_model=List[CondicionResponse]
)
def listar(
    usuario_actual=Depends(get_current_user)
):

    return CondicionService.listar()
