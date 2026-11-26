"""
=========================================================
SCHEMAS DEL MÓDULO USUARIO

Responsabilidad:
- Validar los datos recibidos por la API.
- Definir las respuestas que devuelve la API.
- Mantener separado el modelo de la Base de Datos.

CRUD soportado:

GET
POST
PUT
PATCH Estado
PATCH Password
DELETE Lógico
=========================================================
"""

from datetime import datetime
from typing import Optional

from pydantic import BaseModel, ConfigDict, EmailStr, Field


# =========================================================
# BASE
# =========================================================

class UsuarioBase(BaseModel):
    """
    Campos comunes del usuario.
    """

    usuario: str = Field(
        ...,
        min_length=3,
        max_length=50,
        description="Nombre de usuario"
    )

    nombres: str = Field(
        ...,
        min_length=2,
        max_length=150
    )

    apellidos: str = Field(
        ...,
        min_length=2,
        max_length=150
    )

    dni: Optional[str] = Field(
        default=None,
        min_length=8,
        max_length=8,
        description="DNI de 8 dígitos"
    )

    correo: Optional[EmailStr] = Field(
        default=None,
        description="Correo electrónico"
    )

    id_rol: int = Field(
        ...,
        gt=0,
        description="Id del rol"
    )


# =========================================================
# CREATE
# =========================================================

class UsuarioCreate(UsuarioBase):
    """
    Datos para crear un usuario.
    """

    password: str = Field(
        ...,
        min_length=8,
        max_length=100,
        description="Contraseña"
    )


# =========================================================
# UPDATE
# =========================================================

class UsuarioUpdate(BaseModel):
    """
    Datos para actualizar un usuario.
    Todos los campos son opcionales.
    """

    usuario: Optional[str] = Field(
        default=None,
        min_length=3,
        max_length=50
    )

    nombres: Optional[str] = Field(
        default=None,
        min_length=2,
        max_length=150
    )

    apellidos: Optional[str] = Field(
        default=None,
        min_length=2,
        max_length=150
    )

    dni: Optional[str] = Field(
        default=None,
        min_length=8,
        max_length=8
    )

    correo: Optional[EmailStr] = None

    id_rol: Optional[int] = Field(
        default=None,
        gt=0
    )


# =========================================================
# CAMBIAR CONTRASEÑA
# =========================================================

class UsuarioPassword(BaseModel):
    """
    Cambio de contraseña.
    """

    password_actual: str

    password_nueva: str = Field(
        ...,
        min_length=8,
        max_length=100
    )


# =========================================================
# CAMBIAR ESTADO
# =========================================================

class UsuarioEstado(BaseModel):
    """
    Activar o desactivar usuario.
    """

    estado: bool


# =========================================================
# RESPUESTA DE USUARIO
# =========================================================

class UsuarioResponse(BaseModel):
    """
    Usuario devuelto por la API.
    """

    model_config = ConfigDict(
        from_attributes=True
    )

    id_usuario: int

    usuario: str

    nombres: str

    apellidos: str

    dni: Optional[str]

    correo: Optional[str]

    id_rol: int

    rol: str

    estado: bool

    fecha_registro: datetime

    ultimo_acceso: Optional[datetime]


# =========================================================
# RESPUESTA AL CREAR
# =========================================================

class UsuarioCreateResponse(BaseModel):
    """
    Respuesta al registrar un usuario.
    """

    id_usuario: int

    usuario: str

    mensaje: str


# =========================================================
# RESPUESTA DE MENSAJES
# =========================================================

class UsuarioMessageResponse(BaseModel):
    """
    Respuesta simple de la API.
    """

    mensaje: str


# =========================================================
# RESPUESTA PAGINADA
# =========================================================

class UsuarioListResponse(BaseModel):
    """
    Lista de usuarios.
    """

    total: int

    usuarios: list[UsuarioResponse]
