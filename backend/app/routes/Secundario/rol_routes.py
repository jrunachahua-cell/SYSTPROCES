from typing import List

from fastapi import APIRouter, Depends

from app.auth.dependencies import get_current_user
from app.services.Secundario.rol_service import RolService
from app.schemas.Secundario.rol_schema import RolResponse


router = APIRouter(
    prefix="/roles",
    tags=["Roles"]
)


# =========================================================
# LISTAR ROLES
# =========================================================

@router.get(
    "/",
    response_model=List[RolResponse]
)
def listar(
    usuario_actual=Depends(get_current_user)
):
    return RolService.listar()
