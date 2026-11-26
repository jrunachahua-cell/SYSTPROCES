from fastapi import APIRouter, Depends

from app.auth.dependencies import get_current_user
from app.schemas.Secundario.ruta_turistica_schema import (
    RutaTuristicaResponse
)
from app.services.Secundario.ruta_turistica_service import (
    RutaTuristicaService
)


router = APIRouter(
    prefix="/rutas-turisticas",
    tags=["Rutas Turísticas"]
)


service = RutaTuristicaService()


# =========================================================
# LISTAR RUTAS TURÍSTICAS
# =========================================================

@router.get(
    "/",
    response_model=list[RutaTuristicaResponse]
)
def listar_rutas(
    current_user=Depends(get_current_user)
):

    return service.obtener_rutas()
