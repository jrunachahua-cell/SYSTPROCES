
"""
Schemas de Permisos
"""

from pydantic import BaseModel


class PermisoModuloResponse(BaseModel):

    modulo: str

    puede_ver: bool
    puede_crear: bool
    puede_editar: bool


class PermisosUsuarioResponse(BaseModel):

    permisos: list[PermisoModuloResponse]
