"""
=========================================================
SCHEMAS DEL MÓDULO ROL
=========================================================
"""

from pydantic import BaseModel, ConfigDict, Field


# =========================================================
# BASE
# =========================================================

class RolBase(BaseModel):
    """
    Campos comunes del Rol.
    """

    nombre: str = Field(
        ...,
        min_length=3,
        max_length=100,
        description="Nombre del rol"
    )


# =========================================================
# RESPUESTA
# =========================================================

class RolResponse(BaseModel):
    """
    Rol devuelto por la API.
    """

    model_config = ConfigDict(
        from_attributes=True
    )

    id_rol: int

    nombre: str


# =========================================================
# RESPUESTA LISTA
# =========================================================

class RolListResponse(BaseModel):
    """
    Lista de Roles.
    """

    total: int

    roles: list[RolResponse]
