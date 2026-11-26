"""
=========================================================

SCHEMAS DEL MÓDULO CONDICIÓN DE TARJETA

Responsabilidad:

- Definir la respuesta de la API.
- Mantener separado el esquema de la Base de Datos.

Este módulo solamente utiliza:

GET
GET lista de condiciones de tarjeta activas.

=========================================================
"""

from pydantic import BaseModel, ConfigDict


# =========================================================
# RESPUESTA CONDICIÓN DE TARJETA
# =========================================================

class CondicionTarjetaResponse(BaseModel):
    """
    Condición de tarjeta devuelta por la API.
    """

    model_config = ConfigDict(
        from_attributes=True
    )

    id_condicion_tarjeta: int

    nombre: str