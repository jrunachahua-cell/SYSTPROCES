
from datetime import date, datetime
from typing import Optional

from pydantic import (
    BaseModel,
    Field,
    ConfigDict,
    field_validator,
    model_validator
)


class RutaAutocolectivoResponse(BaseModel):
    model_config = ConfigDict(
        from_attributes=True,
        populate_by_name=True
    )

    id_ruta_padron: int = Field(validation_alias="IdRutaPadron")

    id_distrito_origen: int = Field(validation_alias="IdDistritoOrigen")
    distrito_origen: Optional[str] = Field(
        default=None, validation_alias="DistritoOrigen"
    )
    provincia_origen: Optional[str] = Field(
        default=None, validation_alias="ProvinciaOrigen"
    )
    departamento_origen: Optional[str] = Field(
        default=None, validation_alias="DepartamentoOrigen"
    )
    localidad_origen: Optional[str] = Field(
        default=None, validation_alias="LocalidadOrigen"
    )

    id_distrito_destino: int = Field(validation_alias="IdDistritoDestino")
    distrito_destino: Optional[str] = Field(
        default=None, validation_alias="DistritoDestino"
    )
    provincia_destino: Optional[str] = Field(
        default=None, validation_alias="ProvinciaDestino"
    )
    departamento_destino: Optional[str] = Field(
        default=None, validation_alias="DepartamentoDestino"
    )
    localidad_destino: Optional[str] = Field(
        default=None, validation_alias="LocalidadDestino"
    )


class VehiculoAutocolectivoItem(BaseModel):
    model_config = ConfigDict(
        from_attributes=True,
        populate_by_name=True,
        extra="ignore"
    )

    id_asignacion: int = Field(
        validation_alias="IdAsignacion"
    )
    id_vehiculo: int = Field(
        validation_alias="IdVehiculo"
    )
    placa: str = Field(
        validation_alias="Placa"
    )

    anio_fabricacion: Optional[int] = Field(
        default=None,
        validation_alias="AnioFabricacion"
    )
    anio_modificacion: Optional[int] = Field(
        default=None,
        validation_alias="AnioModificacion"
    )
    numero_asientos: Optional[int] = Field(
        default=None,
        validation_alias="NumeroAsientos"
    )
    numero_pasajeros: Optional[int] = Field(
        default=None,
        validation_alias="NumeroPasajeros"
    )
    observaciones_vehiculo: Optional[str] = Field(
        default=None,
        validation_alias="ObservacionesVehiculo"
    )

    id_tipo_propiedad: Optional[int] = Field(
        default=None,
        validation_alias="id_tipo_propiedad"
    )
    tipo_propiedad: Optional[str] = Field(
        default=None,
        validation_alias="tipo_propiedad"
    )

    titulo_habilitante: Optional[str] = Field(
        default=None,
        validation_alias="TituloHabilitante"
    )
    fecha_expedicion: Optional[date] = Field(
        default=None,
        validation_alias="FechaExpedicion"
    )
    fecha_vencimiento: Optional[date] = Field(
        default=None,
        validation_alias="FechaVencimiento"
    )

    id_tipo_documento_autorizacion: Optional[int] = Field(
        default=None,
        validation_alias="IdTipoDocumentoAutorizacion"
    )
    nombre_tipo_documento: Optional[str] = Field(
        default=None,
        validation_alias="NombreTipoDocumento"
    )
    numero_autorizacion: Optional[str] = Field(
        default=None,
        validation_alias="NumeroAutorizacion"
    )
    fecha_inicio: Optional[date] = Field(
        default=None,
        validation_alias="FechaInicio"
    )
    fecha_fin: Optional[date] = Field(
        default=None,
        validation_alias="FechaFin"
    )
    estado_asignacion: Optional[str] = Field(
        default=None,
        validation_alias="EstadoAsignacion"
    )
    observacion_asignacion: Optional[str] = Field(
        default=None,
        validation_alias="ObservacionAsignacion"
    )


class PadronAutocolectivoBase(BaseModel):
    id_empresa: int = Field(gt=0)

    codigo_nuevo: str = Field(min_length=1, max_length=50)
    codigo_anterior: Optional[str] = Field(
        default=None, max_length=50
    )

    numero_autorizacion: str = Field(
        min_length=1, max_length=100
    )

    fecha_emision: date

    id_distrito_origen: int = Field(gt=0)
    localidad_origen: Optional[str] = Field(
        default=None, max_length=150
    )

    id_distrito_destino: int = Field(gt=0)
    localidad_destino: Optional[str] = Field(
        default=None, max_length=150
    )

    observacion: Optional[str] = None

    @field_validator(
        "codigo_nuevo",
        "codigo_anterior",
        "numero_autorizacion",
        mode="before"
    )
    @classmethod
    def limpiar_textos(cls, value):
        if isinstance(value, str):
            value = value.strip()
        return value

    @field_validator("codigo_nuevo")
    @classmethod
    def codigo_nuevo_no_vacio(cls, value):
        if not value:
            raise ValueError("El código nuevo es obligatorio.")
        return value.upper()

    @field_validator("codigo_anterior")
    @classmethod
    def codigo_anterior_no_vacio(cls, value):
        if value == "":
            return None
        return value.upper() if value else None

    @field_validator("numero_autorizacion")
    @classmethod
    def autorizacion_no_vacia(cls, value):
        if not value:
            raise ValueError("El número de autorización es obligatorio.")
        return value

    @model_validator(mode="after")
    def validar_distritos(self):
        if self.id_distrito_origen == self.id_distrito_destino:
            raise ValueError(
                "El distrito de origen y destino no pueden ser iguales."
            )
        return self


class PadronAutocolectivoCreate(PadronAutocolectivoBase):
    pass


class PadronAutocolectivoUpdate(PadronAutocolectivoBase):
    estado: bool


class PadronAutocolectivoResponse(BaseModel):
    model_config = ConfigDict(
        from_attributes=True,
        populate_by_name=True
    )

    id_padron: int = Field(validation_alias="IdPadron")
    codigo_nuevo: str = Field(validation_alias="CodigoNuevo")
    codigo_anterior: Optional[str] = Field(
        default=None, validation_alias="CodigoAnterior"
    )

    id_empresa: int = Field(validation_alias="IdEmpresa")
    razon_social: str = Field(validation_alias="RazonSocial")

    numero_autorizacion: str = Field(
        validation_alias="NumeroAutorizacion"
    )
    fecha_emision: date = Field(validation_alias="FechaEmision")
    fecha_vigencia: date = Field(validation_alias="FechaVigencia")

    observacion: Optional[str] = Field(
        default=None, validation_alias="Observacion"
    )
    estado: Optional[bool] = Field(
        default=None, validation_alias="Estado"
    )

    fecha_creacion: Optional[datetime] = Field(
        default=None, validation_alias="FechaCreacion"
    )
    fecha_actualizacion: Optional[datetime] = Field(
        default=None, validation_alias="FechaActualizacion"
    )

    ruta: Optional[RutaAutocolectivoResponse] = Field(
        default=None,
        validation_alias="Ruta"
    )

    vehiculos: list[VehiculoAutocolectivoItem] = Field(
        default_factory=list,
        validation_alias="Vehiculos"
    )


class MensajeResponse(BaseModel):
    mensaje: str
