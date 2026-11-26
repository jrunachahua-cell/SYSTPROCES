from pydantic import BaseModel, ConfigDict, Field


class TipoDocumentoAutorizacionBase(BaseModel):
    NombreTipoDocumento: str = Field(min_length=1, max_length=100)


class TipoDocumentoAutorizacionRespuesta(TipoDocumentoAutorizacionBase):
    model_config = ConfigDict(from_attributes=True)

    IdTipoDocumentoAutorizacion: int
    Estado: bool
