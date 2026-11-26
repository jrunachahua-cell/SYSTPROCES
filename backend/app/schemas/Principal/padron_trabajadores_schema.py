
from datetime import date, datetime
from typing import Optional, Literal

from pydantic import (
    BaseModel,
    ConfigDict,
    Field,
    field_validator
)


class PuntoTrabajadoresCreate(BaseModel):
    tipo_punto: Literal["ORIGEN", "DESTINO"]
    id_distrito: int
    localidad: Optional[str] = None
    orden_punto: int

    @field_validator("tipo_punto", mode="before")
    @classmethod
    def normalizar_tipo_punto(cls, value):
        if value is None:
            return value
        return str(value).strip().upper()

    @field_validator("id_distrito", "orden_punto")
    @classmethod
    def validar_positivos(cls, value):
        if value <= 0:
            raise ValueError("El valor debe ser mayor que cero.")
        return value

    @field_validator("localidad", mode="before")
    @classmethod
    def limpiar_localidad(cls, value):
        if value is None:
            return None

        value = str(value).strip()
        return value or None


class PuntoTrabajadoresResponse(BaseModel):
    model_config = ConfigDict(
        from_attributes=True,
        populate_by_name=True
    )

    id_punto: int = Field(validation_alias="IdPunto")
    id_padron: int = Field(validation_alias="IdPadron")
    id_tipo_servicio: int = Field(validation_alias="IdTipoServicio")

    tipo_punto: str = Field(validation_alias="TipoPunto")
    id_distrito: int = Field(validation_alias="IdDistrito")

    distrito: str = Field(validation_alias="Distrito")
    provincia: str = Field(validation_alias="Provincia")
    departamento: str = Field(validation_alias="Departamento")

    localidad: Optional[str] = Field(
        default=None,
        validation_alias="Localidad"
    )

    orden_punto: int = Field(validation_alias="OrdenPunto")
    fecha_creacion: datetime = Field(validation_alias="FechaCreacion")

    fecha_actualizacion: Optional[datetime] = Field(
        default=None,
        validation_alias="FechaActualizacion"
    )


class VehiculoTrabajadoresItem(BaseModel):
    model_config = ConfigDict(
        from_attributes=True,
        populate_by_name=True,
        extra="ignore"
    )

    id_asignacion: int = Field(
        validation_alias="IdAsignacion"
    )
    id_padron: int = Field(
        validation_alias="IdPadron"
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
    observaciones: Optional[str] = Field(
        default=None,
        validation_alias="Observaciones"
    )

    id_tipo_propiedad: Optional[int] = Field(
        default=None,
        validation_alias="IdTipoPropiedad"
    )
    tipo_propiedad: Optional[str] = Field(
        default=None,
        validation_alias="TipoPropiedad"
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
    estado_asignacion: str = Field(
        validation_alias="EstadoAsignacion"
    )
    observacion_asignacion: Optional[str] = Field(
        default=None,
        validation_alias="ObservacionAsignacion"
    )


class PadronTrabajadoresBase(BaseModel):
    id_empresa: int
    codigo_nuevo: str
    codigo_anterior: Optional[str] = None
    numero_autorizacion: str
    fecha_emision: date
    observacion: Optional[str] = None

    puntos: list[PuntoTrabajadoresCreate] = Field(min_length=2)

    @field_validator(
        "codigo_nuevo",
        "numero_autorizacion",
        mode="before"
    )
    @classmethod
    def limpiar_obligatorios(cls, value):
        if value is None:
            return value

        value = str(value).strip()

        if not value:
            raise ValueError("Este campo es obligatorio.")

        return value

    @field_validator("codigo_anterior", "observacion", mode="before")
    @classmethod
    def limpiar_opcionales(cls, value):
        if value is None:
            return None

        value = str(value).strip()
        return value or None

    @field_validator("id_empresa")
    @classmethod
    def validar_empresa(cls, value):
        if value <= 0:
            raise ValueError("La empresa debe ser válida.")
        return value


class PadronTrabajadoresCreate(PadronTrabajadoresBase):
    pass


class PadronTrabajadoresUpdate(BaseModel):
    codigo_nuevo: Optional[str] = None
    codigo_anterior: Optional[str] = None
    numero_autorizacion: Optional[str] = None
    fecha_emision: Optional[date] = None
    observacion: Optional[str] = None
    estado: Optional[bool] = None
    puntos: Optional[list[PuntoTrabajadoresCreate]] = None

    @field_validator(
        "codigo_nuevo",
        "numero_autorizacion",
        mode="before"
    )
    @classmethod
    def limpiar_obligatorios(cls, value):
        if value is None:
            return None

        value = str(value).strip()

        if not value:
            raise ValueError("Este campo no puede estar vacío.")

        return value

    @field_validator("codigo_anterior", "observacion", mode="before")
    @classmethod
    def limpiar_opcionales(cls, value):
        if value is None:
            return None

        value = str(value).strip()
        return value or None

    @field_validator("puntos")
    @classmethod
    def validar_puntos_no_nulos(cls, value):
        if value is None:
            raise ValueError(
                "Si envía el campo puntos, debe proporcionar una lista."
            )
        return value


class PadronTrabajadoresResponse(BaseModel):
    model_config = ConfigDict(
        from_attributes=True,
        populate_by_name=True
    )

    id_padron: int = Field(validation_alias="IdPadron")
    id_tipo_servicio: int = Field(validation_alias="IdTipoServicio")
    id_empresa: int = Field(validation_alias="IdEmpresa")
    razon_social: str = Field(validation_alias="RazonSocial")

    codigo_nuevo: str = Field(validation_alias="CodigoNuevo")
    codigo_anterior: Optional[str] = Field(
        default=None,
        validation_alias="CodigoAnterior"
    )
    numero_autorizacion: str = Field(
        validation_alias="NumeroAutorizacion"
    )
    fecha_emision: date = Field(validation_alias="FechaEmision")
    fecha_vigencia: date = Field(validation_alias="FechaVigencia")

    observacion: Optional[str] = Field(
        default=None,
        validation_alias="Observacion"
    )

    estado: bool = Field(validation_alias="Estado")
    fecha_creacion: datetime = Field(validation_alias="FechaCreacion")

    fecha_actualizacion: Optional[datetime] = Field(
        default=None,
        validation_alias="FechaActualizacion"
    )

    puntos: list[PuntoTrabajadoresResponse] = Field(
        default_factory=list,
        validation_alias="Puntos"
    )

    vehiculos: list[VehiculoTrabajadoresItem] = Field(
        default_factory=list,
        validation_alias="Vehiculos"
    )


class PadronTrabajadoresResultado(BaseModel):
    mensaje: str
    padron: PadronTrabajadoresResponse
