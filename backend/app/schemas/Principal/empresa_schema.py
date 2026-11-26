"""
=========================================================
Schemas de Empresas
=========================================================
=========================================================
"""

from datetime import date, datetime
from typing import Optional, Any

from pydantic import BaseModel, EmailStr, Field, field_validator


# =========================================================
# CAMPOS COMUNES DE EMPRESA
# =========================================================

class EmpresaBase(BaseModel):

    # -----------------------------------------------------
    # IDENTIFICACIÓN
    # -----------------------------------------------------

    ruc: str = Field(
        ...,
        min_length=11,
        max_length=11
    )

    razon_social: str = Field(
        ...,
        min_length=1,
        max_length=250
    )

    nombre_comercial: Optional[str] = Field(
        None,
        max_length=250
    )

    # -----------------------------------------------------
    # UBICACIÓN
    # -----------------------------------------------------

    direccion: Optional[str] = Field(
        None,
        max_length=300
    )

    # La ubicación se registra mediante el distrito.
    id_distrito: int

    # -----------------------------------------------------
    # CONTACTO
    # -----------------------------------------------------

    telefono: Optional[str] = Field(
        None,
        max_length=20
    )

    celular: Optional[str] = Field(
        None,
        max_length=20
    )
    correo: EmailStr
    # -----------------------------------------------------
    # SUNARP
    # -----------------------------------------------------

    partida_sunarp: Optional[str] = Field(
        None,
        max_length=50
    )
    fecha_inscripcion_sunarp: Optional[date] = None
    # -----------------------------------------------------
    # REPRESENTANTE
    # -----------------------------------------------------

    representante_legal: Optional[str] = Field(
        None,
        max_length=250
    )

    dni_representante: Optional[str] = Field(
        None,
        min_length=8,
        max_length=8
    )

    cargo_representante: Optional[str] = Field(
        None,
        max_length=150
    )

    # -----------------------------------------------------
    # OTROS
    # -----------------------------------------------------

    pais: str = Field(
        default="PERÚ",
        max_length=50
    )

    id_condicion: int
    fecha_inicio: Optional[date] = None
    observacion: Optional[str] = None

    # =====================================================
    # VALIDADORES
    # =====================================================

    @field_validator("ruc")
    @classmethod
    def validar_ruc(cls, value: str) -> str:

        value = value.strip()

        if not value.isdigit():
            raise ValueError(
                "El RUC debe contener solamente números."
            )

        if len(value) != 11:
            raise ValueError(
                "El RUC debe tener exactamente 11 dígitos."
            )

        return value

    @field_validator("razon_social")
    @classmethod
    def validar_razon_social(cls, value: str) -> str:

        value = value.strip()

        if not value:
            raise ValueError(
                "La razón social es obligatoria."
            )

        return value

    @field_validator(
        "nombre_comercial",
        "direccion",
        "representante_legal",
        "cargo_representante",
        "partida_sunarp",
        "pais",
        "observacion"
    )
    @classmethod
    def limpiar_textos(
        cls,
        value: Optional[str]
    ) -> Optional[str]:

        if value is None:
            return value

        value = value.strip()

        return value if value else None

    @field_validator("telefono", "celular")
    @classmethod
    def validar_telefono(
        cls,
        value: Optional[str]
    ) -> Optional[str]:

        if value is None:
            return value

        value = value.strip()

        if not value:
            return None

        if not value.isdigit():
            raise ValueError(
                "El teléfono y celular deben contener solamente números."
            )

        return value

    @field_validator("dni_representante")
    @classmethod
    def validar_dni(
        cls,
        value: Optional[str]
    ) -> Optional[str]:

        if value is None:
            return value

        value = value.strip()

        if not value.isdigit():
            raise ValueError(
                "El DNI debe contener solamente números."
            )

        if len(value) != 8:
            raise ValueError(
                "El DNI debe tener exactamente 8 dígitos."
            )

        return value


# =====================================================
# PARÁMETROS DE BÚSQUEDA DE EMPRESA
# =====================================================

class EmpresaBuscarParams(BaseModel):

    criterio: str = Field(
        ...,
        min_length=1,
        description="ID, RUC o razón social de la empresa"
    )

    @field_validator("criterio")
    @classmethod
    def validar_criterio(cls, value: str) -> str:

        value = value.strip()

        if not value:
            raise ValueError(
                "Debe ingresar un ID, RUC o razón social."
            )

        return value

# =========================================================
# CREAR
# =========================================================


class EmpresaCreate(EmpresaBase):
    pass


# =========================================================
# ACTUALIZAR
# =========================================================

class EmpresaUpdate(BaseModel):

    ruc: Optional[str] = Field(
        None,
        min_length=11,
        max_length=11
    )

    razon_social: Optional[str] = Field(
        None,
        max_length=250
    )

    nombre_comercial: Optional[str] = Field(
        None,
        max_length=250
    )

    direccion: Optional[str] = Field(
        None,
        max_length=300
    )

    id_distrito: Optional[int] = None

    telefono: Optional[str] = Field(
        None,
        max_length=20
    )

    celular: Optional[str] = Field(
        None,
        max_length=20
    )
    correo: EmailStr
    partida_sunarp: Optional[str] = Field(
        max_length=50
    )

    fecha_inscripcion_sunarp: Optional[date] = None

    representante_legal: Optional[str] = Field(
        None,
        max_length=250
    )

    dni_representante: Optional[str] = Field(
        None,
        min_length=8,
        max_length=8
    )

    cargo_representante: Optional[str] = Field(
        None,
        max_length=150
    )

    pais: Optional[str] = Field(
        None,
        max_length=50
    )

    # Condición informativa.
    # NO controla Empresa.Estado.
    id_condicion: Optional[int] = None
    fecha_inicio: Optional[date] = None
    observacion: Optional[str] = None

    # =====================================================
    # VALIDADORES
    # =====================================================

    @field_validator("ruc")
    @classmethod
    def validar_ruc(
        cls,
        value: Optional[str]
    ) -> Optional[str]:

        if value is None:
            return value

        value = value.strip()

        if not value.isdigit():
            raise ValueError(
                "El RUC debe contener solamente números."
            )

        if len(value) != 11:
            raise ValueError(
                "El RUC debe tener exactamente 11 dígitos."
            )

        return value

    @field_validator("razon_social")
    @classmethod
    def validar_razon_social(
        cls,
        value: Optional[str]
    ) -> Optional[str]:

        if value is None:
            return value

        value = value.strip()

        if not value:
            raise ValueError(
                "La razón social no puede estar vacía."
            )

        return value

    @field_validator(
        "nombre_comercial",
        "direccion",
        "representante_legal",
        "cargo_representante",
        "partida_sunarp",
        "pais",
        "observacion"
    )
    @classmethod
    def limpiar_textos(
        cls,
        value: Optional[str]
    ) -> Optional[str]:

        if value is None:
            return value

        value = value.strip()

        return value if value else None

    @field_validator("telefono", "celular")
    @classmethod
    def validar_telefono(
        cls,
        value: Optional[str]
    ) -> Optional[str]:

        if value is None:
            return value

        value = value.strip()

        if not value:
            return None

        if not value.isdigit():
            raise ValueError(
                "El teléfono y celular deben contener solamente números."
            )

        return value

    @field_validator("dni_representante")
    @classmethod
    def validar_dni(
        cls,
        value: Optional[str]
    ) -> Optional[str]:

        if value is None:
            return value

        value = value.strip()

        if not value.isdigit():
            raise ValueError(
                "El DNI debe contener solamente números."
            )

        if len(value) != 8:
            raise ValueError(
                "El DNI debe tener exactamente 8 dígitos."
            )

        return value


# =========================================================
# RESPONSE
# =========================================================

class EmpresaResponse(BaseModel):

    id_empresa: int

    ruc: str
    razon_social: str
    nombre_comercial: Optional[str]

    direccion: Optional[str]

    # -----------------------------------------------------
    # UBICACIÓN DERIVADA
    # -----------------------------------------------------

    departamento: Optional[str]
    provincia: Optional[str]
    distrito: Optional[str]

    id_departamento: Optional[int]
    id_provincia: Optional[int]
    id_distrito: Optional[int]

    # -----------------------------------------------------
    # CONTACTO
    # -----------------------------------------------------

    telefono: Optional[str]
    celular: Optional[str]
    correo: Optional[str]

    # -----------------------------------------------------
    # SUNARP
    # -----------------------------------------------------

    partida_sunarp: Optional[str]
    fecha_inscripcion_sunarp: Optional[date]

    # -----------------------------------------------------
    # REPRESENTANTE
    # -----------------------------------------------------

    representante_legal: Optional[str]
    dni_representante: Optional[str]
    cargo_representante: Optional[str]

    # -----------------------------------------------------
    # OTROS
    # -----------------------------------------------------

    pais: str

    id_condicion: int
    condicion: Optional[str]
    fecha_inicio: Optional[date]
    observacion: Optional[str]

    # Estado controlado por CodigoEmpresa.
    estado: bool

    fecha_registro: Optional[datetime]
    fecha_actualizacion: Optional[datetime]


# =========================================================
# RESPUESTA CREACIÓN
# =========================================================

class EmpresaCreateResponse(BaseModel):

    id_empresa: int
    ruc: str
    mensaje: str


# =========================================================
# RESPUESTA GENERAL
# =========================================================

class EmpresaMessageResponse(BaseModel):

    mensaje: str


class EmpresaImportacionResultado(BaseModel):

    total_filas: int

    procesadas: int

    insertadas: int

    errores: int

    detalle_errores: list[dict[str, Any]]
