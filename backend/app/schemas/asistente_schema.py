
from pydantic import BaseModel, Field


class MensajeAsistente(BaseModel):
    mensaje: str = Field(
        ...,
        min_length=1,
        max_length=4000,
        description="Mensaje enviado al asistente"
    )


class RespuestaAsistente(BaseModel):
    respuesta: str
