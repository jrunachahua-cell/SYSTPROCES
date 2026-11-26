from datetime import date, datetime
from typing import Optional

from pydantic import BaseModel, ConfigDict, Field, field_validator


class RutaRegularResponse(BaseModel):
    model_config = ConfigDict(
        from_attributes=True,
        populate_by_name=True
    )

    id_ruta_padron: int = Field(validation_alias="IdRutaPadron")
    id_padron: int = Field(validation_alias="IdPadron")

    id_distrito_origen: int = Field(validation_alias="IdDistritoOrigen")
    distrito_origen: str = Field(validation_alias="DistritoOrigen")
    provincia_origen: str = Field(validation_alias="ProvinciaOrigen")
    departamento_origen: str = Field(validation_alias="DepartamentoOrigen")
    localidad_origen: Optional[str] = Field(
        default=None,
        validation_alias="LocalidadOrigen"
    )

    id_distrito_destino: int = Field(validation_alias="IdDistritoDestino")
    distrito_destino: str = Field(validation_alias="DistritoDestino")
    provincia_destino: str = Field(validation_alias="ProvinciaDestino")
    departamento_destino: str = Field(validation_alias="DepartamentoDestino")
    localidad_destino: Optional[str] = Field(
        default=None,
        validation_alias="LocalidadDestino"
    )

    fecha_creacion: Optional[datetime] = Field(
        default=None,
        validation_alias="FechaCreacion"
    )
    fecha_actualizacion: Optional[datetime] = Field(
        default=None,
        validation_alias="FechaActualizacion"
    )


class VehiculoRegularItem(BaseModel):
    model_config = ConfigDict(
        from_attributes=True,
        populate_by_name=True,
        extra="ignore"
    )

    id_asignacion: int = Field(
        validation_alias="id_padron_vehiculo"
    )
    id_padron: int = Field(
        validation_alias="id_padron"
    )
    id_vehiculo: int = Field(
        validation_alias="id_vehiculo"
    )
    placa: str = Field(
        validation_alias="placa"
    )

    anio_fabricacion: Optional[int] = Field(
        default=None,
        validation_alias="anio_fabricacion"
    )
    anio_modificacion: Optional[int] = Field(
        default=None,
        validation_alias="anio_modificacion"
    )
    numero_asientos: Optional[int] = Field(
        default=None,
        validation_alias="numero_asientos"
    )
    numero_pasajeros: Optional[int] = Field(
        default=None,
        validation_alias="numero_pasajeros"
    )
    observaciones: Optional[str] = Field(
        default=None,
        validation_alias="observaciones"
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
        validation_alias="titulo_habilitante"
    )
    fecha_expedicion: Optional[date] = Field(
        default=None,
        validation_alias="fecha_expedicion"
    )
    fecha_vencimiento: Optional[date] = Field(
        default=None,
        validation_alias="fecha_vencimiento"
    )

    id_tipo_documento_autorizacion: Optional[int] = Field(
        default=None,
        validation_alias="id_tipo_documento_autorizacion"
    )
    tipo_documento_autorizacion: Optional[str] = Field(
        default=None,
        validation_alias="tipo_documento"
    )

    numero_autorizacion: Optional[str] = Field(
        default=None,
        validation_alias="numero_autorizacion"
    )
    fecha_inicio: Optional[date] = Field(
        default=None,
        validation_alias="fecha_inicio"
    )
    fecha_fin: Optional[date] = Field(
        default=None,
        validation_alias="fecha_fin"
    )
    estado_asignacion: str = Field(
        validation_alias="estado_asignacion"
    )
    observacion_asignacion: Optional[str] = Field(
        default=None,
        validation_alias="observacion_asignacion"
    )


class PadronRegularBase(BaseModel):
    id_empresa: int
    codigo_nuevo: str
    codigo_anterior: Optional[str] = None
    numero_autorizacion: str
    fecha_emision: date
    observacion: Optional[str] = None

    id_distrito_origen: int
    localidad_origen: Optional[str] = None
    id_distrito_destino: int
    localidad_destino: Optional[str] = None

    @field_validator(
        "codigo_nuevo",
        "numero_autorizacion",
        mode="before"
    )
    @classmethod
    def limpiar_campos_obligatorios(cls, value):
        if value is None:
            return value

        value = str(value).strip()

        if not value:
            raise ValueError("Este campo es obligatorio.")

        return value

    @field_validator("codigo_anterior", mode="before")
    @classmethod
    def limpiar_codigo_anterior(cls, value):
        if value is None:
            return None

        value = str(value).strip()
        return value or None

    @field_validator(
        "localidad_origen",
        "localidad_destino",
        "observacion",
        mode="before"
    )
    @classmethod
    def limpiar_textos_opcionales(cls, value):
        if value is None:
            return None

        value = str(value).strip()
        return value or None

    @field_validator("id_empresa", "id_distrito_origen", "id_distrito_destino")
    @classmethod
    def validar_ids_positivos(cls, value):
        if value <= 0:
            raise ValueError("El identificador debe ser mayor que cero.")
        return value


class PadronRegularCreate(PadronRegularBase):
    pass


class PadronRegularUpdate(BaseModel):
    codigo_nuevo: Optional[str] = None
    codigo_anterior: Optional[str] = None
    numero_autorizacion: Optional[str] = None
    fecha_emision: Optional[date] = None
    observacion: Optional[str] = None
    estado: Optional[bool] = None
    id_distrito_origen: Optional[int] = None
    localidad_origen: Optional[str] = None
    id_distrito_destino: Optional[int] = None
    localidad_destino: Optional[str] = None

    @field_validator(
        "codigo_nuevo",
        "numero_autorizacion",
        mode="before"
    )
    @classmethod
    def limpiar_campos_obligatorios(cls, value):
        if value is None:
            return value

        value = str(value).strip()

        if not value:
            raise ValueError("El campo no puede estar vacío.")

        return value

    @field_validator(
        "codigo_anterior",
        "localidad_origen",
        "localidad_destino",
        "observacion",
        mode="before"
    )
    @classmethod
    def limpiar_textos_opcionales(cls, value):
        if value is None:
            return None

        value = str(value).strip()
        return value or None

    @field_validator(
        "id_distrito_origen",
        "id_distrito_destino"
    )
    @classmethod
    def validar_distritos(cls, value):
        if value is not None and value <= 0:
            raise ValueError("El distrito debe ser mayor que cero.")
        return value


class PadronRegularResponse(BaseModel):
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

    ruta: Optional[RutaRegularResponse] = Field(
        default=None,
        validation_alias="Ruta"
    )
    vehiculos: list[VehiculoRegularItem] = Field(
        default_factory=list,
        validation_alias="Vehiculos"
    )


class PadronRegularResultado(BaseModel):
    mensaje: str
    padron: PadronRegularResponse
