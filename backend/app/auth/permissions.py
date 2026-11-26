
"""
Dependencias de autorización por rol y módulo.
"""

from fastapi import Depends, HTTPException, status

from app.auth.dependencies import get_current_user
from app.repositories.Secundario.permiso_repository import (
    PermisoRepository
)


def requiere_permiso(modulo: str, accion: str):

    if accion not in PermisoRepository.COLUMNAS_ACCION:
        raise ValueError(
            f"Acción de permiso no válida: {accion}"
        )

    def verificar_permiso(
        usuario_actual=Depends(get_current_user)
    ):

        try:
            id_usuario = int(usuario_actual["id"])
        except (KeyError, TypeError, ValueError):

            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Identidad de usuario inválida."
            )

        autorizado = PermisoRepository.tiene_permiso(
            id_usuario=id_usuario,
            modulo=modulo,
            accion=accion
        )

        if not autorizado:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail=(
                    f"No tienes permiso para {accion} "
                    f"en el módulo {modulo}."
                )
            )

        return usuario_actual

    return verificar_permiso
