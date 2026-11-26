from pydantic import BaseModel, ConfigDict, Field


class TipoPropiedadBase(BaseModel):
    NombreTipoPropiedad: str = Field(min_length=1, max_length=20)


class TipoPropiedadRespuesta(TipoPropiedadBase):
    model_config = ConfigDict(from_attributes=True)

    IdTipoPropiedad: int
    Estado: bool
