"""
=========================================================
SCHEMAS DEL MÓDULO TARJETA TUC
=========================================================

Responsabilidad:

- Validar los datos recibidos por la API.
- Definir los datos para crear.
- Definir los datos para actualizar.
- Definir la respuesta de la API.

=========================================================
"""
from datetime import date
from typing import Optional

from pydantic import BaseModel, Field, field_validator


# =========================================================
# SCHEMA BASE
# =========================================================

class TarjetaTUCBase(BaseModel):

    serie: int = Field(
        ...,
        gt=0,
        description="Número de serie de la tarjeta"
    )

    placa: str = Field(
        ...,
        min_length=1,
        max_length=10,
        description="Placa del vehículo"
    )

    id_empresa: int = Field(
        ...,
        gt=0
    )

    id_tipo_servicio: int = Field(
        ...,
        gt=0
    )

    id_condicion_tarjeta: int = Field(
        ...,
        gt=0
    )

    id_tipo_error_impresion: Optional[int] = Field(
        default=None,
        gt=0
    )

    # =====================================================
    # VALIDAR PLACA
    # =====================================================

    @field_validator("placa")
    @classmethod
    def validar_placa(cls, value: str):

        value = value.strip().upper()

        if not value:
            raise ValueError(
                "La placa es obligatoria"
            )

        return value


# =========================================================
# CREAR
# =========================================================

class TarjetaTUCCreate(TarjetaTUCBase):
    pass


# =========================================================
# ACTUALIZAR
# =========================================================

class TarjetaTUCUpdate(BaseModel):

    serie: Optional[int] = Field(
        default=None,
        gt=0
    )

    placa: Optional[str] = Field(
        default=None,
        min_length=1,
        max_length=10
    )

    id_empresa: Optional[int] = Field(
        default=None,
        gt=0
    )

    id_tipo_servicio: Optional[int] = Field(
        default=None,
        gt=0
    )

    id_condicion_tarjeta: Optional[int] = Field(
        default=None,
        gt=0
    )

    id_tipo_error_impresion: Optional[int] = Field(
        default=None,
        gt=0
    )

    # =====================================================
    # VALIDAR PLACA
    # =====================================================

    @field_validator("placa")
    @classmethod
    def validar_placa(cls, value):

        if value is None:
            return value

        value = value.strip().upper()

        if not value:
            raise ValueError(
                "La placa no puede estar vacía"
            )

        return value
# =========================================================
# RESPONSE
# =========================================================


class TarjetaTUCResponse(BaseModel):

    id_tarjeta_tuc: int

    serie: int

    placa: str

    fecha: date

    # =====================================================
    # EMPRESA
    # =====================================================

    id_empresa: int

    empresa: Optional[str] = None

    # =====================================================
    # TIPO DE SERVICIO
    # =====================================================

    id_tipo_servicio: int

    tipo_servicio: Optional[str] = None

    # =====================================================
    # CONDICIÓN
    # =====================================================

    id_condicion_tarjeta: int

    condicion_tarjeta: Optional[str] = None

    # =====================================================
    # ERROR DE IMPRESIÓN
    # =====================================================

    id_tipo_error_impresion: Optional[int] = None

    error_impresion: Optional[str] = None


class ResultadoFilaImportacion(BaseModel):
    fila: int
    serie: Optional[int] = None
    placa: Optional[str] = None
    id_tarjeta_tuc: Optional[int] = None
    insertado: bool
    error: Optional[str] = None
    tipo: Optional[str] = None


class ResultadoImportacionTarjetaTUC(BaseModel):
    total: int
    procesados: int
    insertados: int
    duplicados: int
    errores: int
    resultados: list[ResultadoFilaImportacion]
