
"""
Rutas de Permisos
"""

from fastapi import APIRouter, Depends

from app.auth.dependencies import get_current_user
from app.schemas.Secundario.permiso_schema import (
    PermisosUsuarioResponse
)
from app.services.Secundario.permiso_service import (
    PermisoService
)


router = APIRouter(
    prefix="/permisos",
    tags=["Permisos"]
)


@router.get(
    "/mios",
    response_model=PermisosUsuarioResponse
)
def obtener_mis_permisos(
    usuario_actual=Depends(get_current_user)
):

    return PermisoService.obtener_permisos_usuario(
        int(usuario_actual["id"])
    )
