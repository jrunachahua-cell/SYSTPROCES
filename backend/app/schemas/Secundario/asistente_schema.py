from pydantic import BaseModel, Field


class PreguntaAsistente(BaseModel):
    pregunta: str = Field(
        ...,
        min_length=2,
        max_length=1000,
        description="Pregunta relacionada con SystProces."
    )


class RespuestaAsistente(BaseModel):
    respuesta: str
    permitido: bool
    tipo: str
