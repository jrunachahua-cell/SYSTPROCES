
"""
Schemas de consulta de RUC y DNI mediante APISPERU.
"""

from pydantic import BaseModel, Field


class EmpresaPorRUCResponse(BaseModel):
    ruc: str = Field(min_length=11, max_length=11)
    razon_social: str
    nombre_comercial: str = ""
    direccion: str = ""
    departamento: str = ""
    provincia: str = ""
    distrito: str = ""


class PersonaPorDNIResponse(BaseModel):
    dni: str = Field(min_length=8, max_length=8)
    nombres: str
    apellidos: str
    nombre_completo: str
