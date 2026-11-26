"""
=========================================================
Schemas del módulo Baja de Nómina de Conductores

Responsabilidad:
- Validar los datos recibidos por la API.
- Definir la estructura de respuesta.
=========================================================
"""

from datetime import datetime, date
from typing import Optional

from pydantic import (
    BaseModel,
    Field,
    EmailStr
)


# =====================================================
# CREAR BAJA DE NÓMINA
# =====================================================

class BajaNominaCreate(BaseModel):

    expediente: str = Field(
        ...,
        min_length=1,
        max_length=50
    )

    nombres: str = Field(
        ...,
        min_length=1,
        max_length=250
    )

    dni: str = Field(
        ...,
        min_length=8,
        max_length=8
    )

    correo_destinatario: EmailStr

    proveido: str = Field(
        ...,
        min_length=1,
        max_length=50
    )

    fecha_proveido: date

    id_empresa: int


# =====================================================
# ACTUALIZAR BAJA DE NÓMINA
# =====================================================

class BajaNominaUpdate(BaseModel):
    nombres: str | None = Field(
        None,
        min_length=1,
        max_length=250
    )

    dni: str | None = Field(
        None,
        min_length=8,
        max_length=8
    )

    correo_destinatario: EmailStr | None = None

    proveido: str | None = Field(
        None,
        min_length=1,
        max_length=100
    )

    fecha_proveido: date | None = None

    id_empresa: int | None = None

# =====================================================
# COMPLETAR BAJA DE NÓMINA
# =====================================================


class BajaNominaCompletar(BaseModel):

    numero_recepcion: str = Field(
        ...,
        min_length=1,
        max_length=50
    )
# =====================================================
# PROCESAR BAJA DE NÓMINA
# =====================================================


class BajaNominaProcesar(BaseModel):

    id_observado: int = Field(
        ...,
        gt=0
    )


# =====================================================
# OBSERVACIÓN
# =====================================================

class ObservadoResponse(BaseModel):

    id_observado: int

    nombre_observado: str

    mensaje: str

    estado_operativo: str

    estado: bool

    fecha_registro: datetime


# =====================================================
# RESPUESTA BAJA DE NÓMINA
# =====================================================

class BajaNominaResponse(BaseModel):

    id_baja_nomina: int

    id_usuario: int

    usuario_nombre: Optional[str] = None

    numero_recepcion: str | None = None

    expediente: str

    nombres: str

    dni: str | None = None

    correo_destinatario: str | None = None

    proveido: str | None = None

    fecha_proveido: date | None = None

    id_empresa: int | None = None

    empresa_ruc: str | None = None

    empresa_razon_social: str | None = None

    empresa_nombre_comercial: str | None = None

    # -------------------------------------------------
    # OBSERVACIÓN / RESULTADO
    # -------------------------------------------------

    id_observado: int | None = None

    nombre_observado: str | None = None

    observacion: str | None = None

    estado_operativo: str | None = None

    respuesta: str | None = None

    detalles: str | None = None

    # -------------------------------------------------
    # ESTADO DEL EXPEDIENTE
    # -------------------------------------------------

    estado: str

    fecha_creacion: datetime

    fecha_actualizacion: datetime | None = None
