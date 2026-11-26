"""
=========================================================

SCHEMAS DEL MÓDULO CONDICIÓN

Responsabilidad:

- Definir la respuesta de la API.
- Mantener separado el esquema de la Base de Datos.

Este módulo solamente utiliza:

GET
GET lista de condiciones activas.

=========================================================
"""

from pydantic import BaseModel, ConfigDict


# =========================================================
# RESPUESTA CONDICIÓN
# =========================================================

class CondicionResponse(BaseModel):
    """
    Condición devuelta por la API.
    """

    model_config = ConfigDict(
        from_attributes=True
    )

    id_condicion: int

    nombre: str
