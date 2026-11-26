"""
=========================================================
Rutas de Ubicación

Agrupa:
- Departamentos
- Provincias
- Distritos

Todos los endpoints están protegidos mediante JWT.
=========================================================
"""

from typing import List

from fastapi import APIRouter, Depends

from app.auth.dependencies import get_current_user

from app.schemas.Secundario.ubicacion_schema import (
    DepartamentoResponse,
    ProvinciaResponse,
    DistritoResponse,
    UbicacionResponse
)

from app.services.Secundario.ubicacion_service import UbicacionService


router = APIRouter(
    prefix="/ubicacion",
    tags=["Ubicación"]
)


# =========================================================
# DEPARTAMENTOS
# =========================================================

@router.get(
    "/departamentos",
    response_model=List[DepartamentoResponse]
)
def listar_departamentos(
    usuario_actual=Depends(get_current_user)
):
    return UbicacionService.listar_departamentos()


# =========================================================
# PROVINCIAS
# =========================================================

@router.get(
    "/provincias/{id_departamento}",
    response_model=List[ProvinciaResponse]
)
def listar_provincias(
    id_departamento: int,
    usuario_actual=Depends(get_current_user)
):
    return UbicacionService.listar_provincias(
        id_departamento
    )


# =========================================================
# DISTRITOS
# =========================================================

@router.get(
    "/distritos/{id_provincia}",
    response_model=List[DistritoResponse]
)
def listar_distritos(
    id_provincia: int,
    usuario_actual=Depends(get_current_user)
):
    return UbicacionService.listar_distritos(
        id_provincia
    )


# =========================================================
# UBICACIÓN COMPLETA POR DISTRITO
# =========================================================

@router.get(
    "/distrito/{id_distrito}",
    response_model=UbicacionResponse
)
def obtener_por_distrito(
    id_distrito: int,
    usuario_actual=Depends(get_current_user)
):
    return UbicacionService.obtener_por_distrito(
        id_distrito
    )
