"""
=========================================================
Schemas de Ubicación

Agrupa:
- Departamento
- Provincia
- Distrito

No crea una tabla Ubicacion.
Utiliza las tablas existentes de SQL Server.
=========================================================
"""

from pydantic import BaseModel


class DepartamentoResponse(BaseModel):
    id_departamento: int
    nombre_departamento: str


class ProvinciaResponse(BaseModel):
    id_provincia: int
    id_departamento: int
    nombre_provincia: str


class DistritoResponse(BaseModel):
    id_distrito: int
    id_provincia: int
    nombre_distrito: str


class UbicacionResponse(BaseModel):
    id_departamento: int
    departamento: str

    id_provincia: int
    provincia: str

    id_distrito: int
    distrito: str