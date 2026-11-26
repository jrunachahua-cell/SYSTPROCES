
from datetime import date, datetime
from typing import Optional

from pydantic import (
    BaseModel,
    ConfigDict,
    Field,
    field_validator,
)


class RutaTuristicaItem(BaseModel):

    id_ruta_turistica: int
    nombre_ruta: str


class VehiculoPadronItem(BaseModel):

    id_padron_vehiculo: int
    id_vehiculo: int

    placa: str

    anio_fabricacion: Optional[int] = None
    anio_modificacion: Optional[int] = None

    numero_asientos: Optional[int] = None
    numero_pasajeros: Optional[int] = None

    observaciones: Optional[str] = None

    id_tipo_propiedad: int
    tipo_propiedad: Optional[str] = None

    titulo_habilitante: str

    fecha_expedicion: date
    fecha_vencimiento: date

    id_tipo_documento_autorizacion: int
    tipo_documento: Optional[str] = None

    numero_autorizacion: str

    fecha_inicio: date

    observacion_asignacion: Optional[str] = None

    estado_asignacion: str


# =====================================================
# CREAR PADRÓN TURÍSTICO
# =====================================================

class PadronTuristicoCreate(BaseModel):

    codigo_nuevo: str = Field(
        min_length=1,
        max_length=20
    )

    codigo_anterior: Optional[str] = Field(
        default=None,
        max_length=20
    )

    id_empresa: int = Field(gt=0)

    ids_rutas_turisticas: list[int] = Field(
        default_factory=list
    )

    numero_autorizacion: str = Field(
        min_length=1,
        max_length=100
    )

    fecha_emision: date

    observacion: Optional[str] = None

    @field_validator(
        "codigo_nuevo",
        "codigo_anterior",
        "numero_autorizacion",
        mode="before"
    )
    @classmethod
    def limpiar_texto(cls, valor):

        if valor is None:
            return None

        if isinstance(valor, str):
            return valor.strip() or None

        return valor

    @field_validator("ids_rutas_turisticas")
    @classmethod
    def validar_rutas(cls, rutas):

        if len(rutas) != len(set(rutas)):
            raise ValueError(
                "No puedes seleccionar la misma ruta más de una vez."
            )

        if any(x <= 0 for x in rutas):
            raise ValueError(
                "Los identificadores de ruta deben ser positivos."
            )

        return rutas


# =====================================================
# ACTUALIZAR PADRÓN TURÍSTICO
# =====================================================

class PadronTuristicoUpdate(BaseModel):

    codigo_nuevo: Optional[str] = Field(
        default=None,
        min_length=1,
        max_length=20
    )

    codigo_anterior: Optional[str] = Field(
        default=None,
        max_length=20
    )

    id_empresa: Optional[int] = Field(
        default=None,
        gt=0
    )

    ids_rutas_turisticas: Optional[list[int]] = None

    numero_autorizacion: Optional[str] = Field(
        default=None,
        min_length=1,
        max_length=100
    )

    fecha_emision: Optional[date] = None

    observacion: Optional[str] = None

    estado: Optional[bool] = None

    @field_validator(
        "codigo_nuevo",
        "codigo_anterior",
        "numero_autorizacion",
        mode="before"
    )
    @classmethod
    def limpiar_texto(cls, valor):

        if valor is None:
            return None

        if isinstance(valor, str):
            return valor.strip() or None

        return valor

    @field_validator("ids_rutas_turisticas")
    @classmethod
    def validar_rutas(cls, rutas):

        if rutas is not None:

            if len(rutas) != len(set(rutas)):
                raise ValueError(
                    "No puedes seleccionar la misma ruta más de una vez."
                )

            if any(x <= 0 for x in rutas):
                raise ValueError(
                    "Los identificadores de ruta deben ser positivos."
                )

        return rutas


# =====================================================
# RESPUESTA DEL PADRÓN TURÍSTICO
# =====================================================

class PadronTuristicoResponse(BaseModel):

    model_config = ConfigDict(from_attributes=True)

    id_padron: int

    codigo_nuevo: str
    codigo_anterior: Optional[str] = None

    id_empresa: int
    razon_social: Optional[str] = None

    region_servicio: str

    ids_rutas_turisticas: list[RutaTuristicaItem] = Field(
        default_factory=list
    )

    vehiculos: list[VehiculoPadronItem] = Field(
        default_factory=list
    )

    numero_autorizacion: str

    fecha_emision: date
    fecha_vigencia: date

    observacion: Optional[str] = None

    estado: bool
    fecha_registro: Optional[datetime] = None
    fecha_creacion: Optional[datetime] = None
    fecha_actualizacion: Optional[datetime] = None

# =====================================================
# MENSAJES
# =====================================================


class PadronTuristicoMensaje(BaseModel):

    mensaje: str

    padron: Optional[PadronTuristicoResponse] = None
