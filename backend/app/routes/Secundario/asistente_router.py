"""
=========================================================
Rutas del Asistente SystProces
=========================================================

Responsabilidad:
- Exponer el endpoint de preguntas.
- Exigir autenticación y permiso de acceso.
- Delegar la consulta al servicio.
=========================================================
"""

from fastapi import APIRouter, Depends

from app.auth.permissions import requiere_permiso

from app.schemas.Secundario.asistente_schema import (
    PreguntaAsistente,
    RespuestaAsistente
)

from app.services.Secundario.asistente_service import (
    AsistenteService
)


router = APIRouter(
    prefix="/asistente",
    tags=["Asistente SystProces"]
)


@router.post(
    "/preguntar",
    response_model=RespuestaAsistente
)
def preguntar(
    datos: PreguntaAsistente,
    usuario_actual=Depends(
        requiere_permiso("Asistente", "ver")
    )
):
    return AsistenteService.responder(
        usuario_actual=usuario_actual,
        pregunta=datos.pregunta
    )
