"""
=========================================================

RUTAS DEL MÓDULO CONDICIÓN DE TARJETA

Responsabilidad:

- Exponer el endpoint HTTP.
- Proteger la ruta con JWT.
- Delegar el trabajo al Service.

Este módulo solamente permite:

GET /condiciones-tarjeta/

=========================================================
"""

from typing import List

from fastapi import APIRouter, Depends

from app.auth.dependencies import get_current_user

from app.schemas.Secundario.condicion_tarjeta_schema import (
    CondicionTarjetaResponse
)

from app.services.Secundario.condicion_tarjeta_service import (
    CondicionTarjetaService
)


router = APIRouter(
    prefix="/condiciones-tarjeta",
    tags=["Condiciones de Tarjeta"]
)


# =========================================================
# LISTAR CONDICIONES DE TARJETA
# =========================================================

@router.get(
    "/",
    response_model=List[CondicionTarjetaResponse]
)
def listar(
    usuario_actual=Depends(get_current_user)
):

    return CondicionTarjetaService.listar()
