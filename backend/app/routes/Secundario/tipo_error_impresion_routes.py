"""
=========================================================

RUTAS DEL MÓDULO TIPO ERROR DE IMPRESIÓN

Responsabilidad:

- Exponer el endpoint HTTP.
- Proteger la ruta con JWT.
- Delegar el trabajo al Service.

Este módulo solamente permite:

GET /tipos-error-impresion/

=========================================================
"""

from typing import List

from fastapi import APIRouter, Depends

from app.auth.dependencies import get_current_user

from app.schemas.Secundario.tipo_error_impresion_schema import (
    TipoErrorImpresionResponse
)

from app.services.Secundario.tipo_error_impresion_service import (
    TipoErrorImpresionService
)


router = APIRouter(
    prefix="/tipos-error-impresion",
    tags=["Tipos de error de impresión"]
)


# =========================================================
# LISTAR
# =========================================================

@router.get(
    "/",
    response_model=List[TipoErrorImpresionResponse]
)
def listar(
    usuario_actual=Depends(get_current_user)
):

    return TipoErrorImpresionService.listar()
