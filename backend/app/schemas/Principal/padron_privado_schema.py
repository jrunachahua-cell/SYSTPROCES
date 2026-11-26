
from datetime import date, datetime
from typing import Optional

from pydantic import BaseModel, ConfigDict, Field


# =====================================================
# VEHÍCULO ACTIVO DEL PADRÓN PRIVADO
# =====================================================

class VehiculoPadronPrivadoItem(BaseModel):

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
# CREAR
# =====================================================

class PadronPrivadoCreate(BaseModel):

    codigo_nuevo: str = Field(
        ...,
        min_length=1,
        max_length=20
    )

    codigo_anterior: Optional[str] = Field(
        default=None,
        max_length=20
    )

    id_empresa: int = Field(
        ...,
        gt=0
    )

    numero_autorizacion: str = Field(
        ...,
        min_length=1,
        max_length=100
    )

    fecha_emision: date
    observacion: Optional[str] = None


# =====================================================
# ACTUALIZAR
# =====================================================

class PadronPrivadoUpdate(BaseModel):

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

    numero_autorizacion: Optional[str] = Field(
        default=None,
        min_length=1,
        max_length=100
    )

    fecha_emision: Optional[date] = None

    observacion: Optional[str] = None
    estado: Optional[bool] = None


# =====================================================
# RESPUESTA
# =====================================================

class PadronPrivadoResponse(BaseModel):

    model_config = ConfigDict(from_attributes=True)

    id_padron_privado: int

    codigo_nuevo: str
    codigo_anterior: Optional[str] = None

    id_empresa: int
    ruc: Optional[str] = None
    razon_social: Optional[str] = None
    nombre_comercial: Optional[str] = None

    # Vehículos actualmente asignados al padrón
    vehiculos: list[VehiculoPadronPrivadoItem] = Field(
        default_factory=list
    )

    numero_autorizacion: str

    fecha_emision: date
    fecha_vigencia: date

    region_servicio: str

    observacion: Optional[str] = None
    estado: bool

    fecha_creacion: datetime
    fecha_actualizacion: Optional[datetime] = None


# =====================================================
# RESPUESTA DE OPERACIÓN
# =====================================================

class PadronPrivadoMensaje(BaseModel):

    mensaje: str
    padron: PadronPrivadoResponse
