
"""
RUTAS DEL MÓDULO USUARIOS
"""

from typing import List

from fastapi import APIRouter, Depends

from app.auth.permissions import requiere_permiso

from app.schemas.Principal.usuario_schema import (
    UsuarioResponse,
    UsuarioCreate,
    UsuarioUpdate,
    UsuarioEstado,
    UsuarioPassword,
    UsuarioCreateResponse,
    UsuarioMessageResponse,
)

from app.services.Principal.usuario_service import UsuarioService


router = APIRouter(
    prefix="/usuarios",
    tags=["Usuarios"],
)


# LISTAR
@router.get("/", response_model=List[UsuarioResponse])
def listar(
    usuario_actual=Depends(
        requiere_permiso("Usuarios", "ver")
    ),
):
    return UsuarioService.listar()


# OBTENER POR ID
@router.get("/{id_usuario}", response_model=UsuarioResponse)
def obtener(
    id_usuario: int,
    usuario_actual=Depends(
        requiere_permiso("Usuarios", "ver")
    ),
):
    return UsuarioService.obtener_por_id(id_usuario)


# CREAR
@router.post(
    "/",
    response_model=UsuarioCreateResponse,
    status_code=201,
)
def crear(
    datos: UsuarioCreate,
    usuario_actual=Depends(
        requiere_permiso("Usuarios", "crear")
    ),
):
    return UsuarioService.crear(datos)


# ACTUALIZAR
@router.put(
    "/{id_usuario}",
    response_model=UsuarioMessageResponse,
)
def actualizar(
    id_usuario: int,
    datos: UsuarioUpdate,
    usuario_actual=Depends(
        requiere_permiso("Usuarios", "editar")
    ),
):
    return UsuarioService.actualizar(id_usuario, datos)


# CAMBIAR ESTADO
@router.patch(
    "/{id_usuario}/estado",
    response_model=UsuarioMessageResponse,
)
def cambiar_estado(
    id_usuario: int,
    datos: UsuarioEstado,
    usuario_actual=Depends(
        requiere_permiso("Usuarios", "editar")
    ),
):
    return UsuarioService.cambiar_estado(
        id_usuario,
        datos.estado,
    )


# CAMBIAR CONTRASEÑA
@router.patch(
    "/{id_usuario}/password",
    response_model=UsuarioMessageResponse,
)
def cambiar_password(
    id_usuario: int,
    datos: UsuarioPassword,
    usuario_actual=Depends(
        requiere_permiso("Usuarios", "editar")
    ),
):
    return UsuarioService.cambiar_password(
        id_usuario,
        datos,
    )


# ELIMINACIÓN LÓGICA
@router.delete(
    "/{id_usuario}",
    response_model=UsuarioMessageResponse,
)
def eliminar(
    id_usuario: int,
    usuario_actual=Depends(
        requiere_permiso("Usuarios", "editar")
    ),
):
    return UsuarioService.eliminar(id_usuario)
