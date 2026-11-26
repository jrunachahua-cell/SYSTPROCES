
from fastapi import APIRouter, HTTPException
from fastapi import Depends
from app.auth.dependencies import get_current_user
from app.schemas.asistente_schema import (
    MensajeAsistente,
    RespuestaAsistente
)

from app.services.asistente_service import (
    enviar_mensaje,
    reiniciar_conversacion
)


router = APIRouter(
    prefix="/asistente",
    tags=["Asistente Inteligente"]
)


@router.post(
    "/chat",
    response_model=RespuestaAsistente
)
async def chat_asistente(
    data: MensajeAsistente,
    usuario_actual=Depends(get_current_user)
):
    try:
        resultado = await enviar_mensaje(
            mensaje=data.mensaje,
            id_usuario=int(usuario_actual["id"])
        )
        return resultado

    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))

    except RuntimeError as e:
        raise HTTPException(status_code=502, detail=str(e))

    except Exception:
        raise HTTPException(
            status_code=500,
            detail="Ocurrió un error interno en el asistente."
        )


@router.delete("/chat")
async def reiniciar_chat(
    usuario_actual=Depends(get_current_user)
):
    reiniciar_conversacion(
        id_usuario=int(usuario_actual["id"])
    )

    return {
        "mensaje": "La conversación se reinició correctamente."
    }
