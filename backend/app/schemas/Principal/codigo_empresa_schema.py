"""
=========================================================

SCHEMAS DEL MÓDULO CÓDIGO EMPRESA

Responsabilidad:

- Validar los datos de entrada.
- Definir la estructura de las respuestas.
- No contiene lógica de acceso a BD.

=========================================================
"""

from datetime import datetime

from pydantic import (
    BaseModel,
    Field,
    field_validator
)


# =====================================================
# BASE
# =====================================================

class CodigoEmpresaBase(BaseModel):

    id_empresa: int = Field(
        ...,
        gt=0
    )

    nuevo_codigo: str = Field(
        ...,
        min_length=1,
        max_length=50
    )

    codigo_anterior: str | None = Field(
        default=None,
        max_length=50
    )

    observacion: str | None = None

    id_tipo_servicio: int = Field(
        ...,
        gt=0
    )

    id_condicion: int = Field(
        ...,
        gt=0
    )

    # =================================================
    # VALIDAR NUEVO CÓDIGO
    # =================================================

    @field_validator("nuevo_codigo")
    @classmethod
    def validar_nuevo_codigo(cls, valor):

        valor = valor.strip()

        if not valor:
            raise ValueError(
                "El nuevo código es obligatorio."
            )

        return valor

    # =================================================
    # VALIDAR CÓDIGO ANTERIOR
    # =================================================

    @field_validator("codigo_anterior")
    @classmethod
    def validar_codigo_anterior(cls, valor):

        if valor is not None:

            valor = valor.strip()

            if not valor:
                return None

        return valor

    # =================================================
    # VALIDAR OBSERVACIÓN
    # =================================================

    @field_validator("observacion")
    @classmethod
    def validar_observacion(cls, valor):

        if valor is not None:

            valor = valor.strip()

            if not valor:
                return None

        return valor


# =====================================================
# CREAR
# =====================================================

class CodigoEmpresaCreate(
    CodigoEmpresaBase
):
    pass


# =====================================================
# ACTUALIZAR
# =====================================================

class CodigoEmpresaUpdate(BaseModel):

    id_empresa: int | None = Field(
        default=None,
        gt=0
    )

    nuevo_codigo: str | None = Field(
        default=None,
        min_length=1,
        max_length=50
    )

    codigo_anterior: str | None = Field(
        default=None,
        max_length=50
    )

    observacion: str | None = None

    id_tipo_servicio: int | None = Field(
        default=None,
        gt=0
    )

    id_condicion: int | None = Field(
        default=None,
        gt=0
    )

    @field_validator("nuevo_codigo")
    @classmethod
    def validar_nuevo_codigo(cls, valor):

        if valor is not None:

            valor = valor.strip()

            if not valor:
                raise ValueError(
                    "El nuevo código no puede estar vacío."
                )

        return valor

    @field_validator("codigo_anterior")
    @classmethod
    def validar_codigo_anterior(cls, valor):

        if valor is not None:

            valor = valor.strip()

            if not valor:
                return None

        return valor

    @field_validator("observacion")
    @classmethod
    def validar_observacion(cls, valor):

        if valor is not None:

            valor = valor.strip()

            if not valor:
                return None

        return valor


# =====================================================
# RESULTADO DE UNA FILA DEL EXCEL
# =====================================================

class CodigoEmpresaImportacionDetalle(BaseModel):

    fila: int = Field(
        ...,
        ge=1,
        description="Número de fila del Excel"
    )

    ruc: str | None = None

    nuevo_codigo: str | None = None

    tipo: str = Field(
        ...,
        description="Resultado: insertado, duplicado o error"
    )

    mensaje: str


# =====================================================
# RESPONSE DE IMPORTACIÓN MASIVA
# =====================================================

class CodigoEmpresaImportacionResponse(BaseModel):

    mensaje: str

    total: int = Field(
        ...,
        ge=0
    )

    procesados: int = Field(
        ...,
        ge=0
    )

    insertados: int = Field(
        ...,
        ge=0
    )

    duplicados: int = Field(
        ...,
        ge=0
    )

    errores: int = Field(
        ...,
        ge=0
    )

    detalle: list[CodigoEmpresaImportacionDetalle] = Field(
        default_factory=list
    )

# =====================================================
# CAMBIAR ESTADO
# =====================================================


class CodigoEmpresaEstado(BaseModel):

    estado: bool


# =====================================================
# RESPONSE
# =====================================================

class CodigoEmpresaResponse(
    CodigoEmpresaBase
):

    id_codigo_empresa: int

    estado: bool

    fecha_registro: datetime

    fecha_actualizacion: datetime | None = None


# =====================================================
# RESPONSE PARA MENSAJES
# =====================================================

class CodigoEmpresaMessageResponse(BaseModel):

    mensaje: str
