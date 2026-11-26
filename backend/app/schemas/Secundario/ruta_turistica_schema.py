from pydantic import BaseModel


class RutaTuristicaResponse(BaseModel):
    id_ruta_turistica: int
    nombre_ruta: str
    estado: bool

    class Config:
        from_attributes = True
