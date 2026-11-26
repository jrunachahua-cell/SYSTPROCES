"""
=========================================================

SCHEMAS DEL MÓDULO TIPO ERROR DE IMPRESIÓN

Responsabilidad:

- Definir la respuesta de la API.
- Mantener separado el esquema de la Base de Datos.

Este módulo solamente utiliza:

GET
GET lista de tipos de error de impresión activos.

=========================================================
"""

from pydantic import BaseModel, ConfigDict


# =========================================================
# RESPUESTA TIPO ERROR DE IMPRESIÓN
# =========================================================

class TipoErrorImpresionResponse(BaseModel):
    """
    Tipo de error de impresión devuelto por la API.
    """

    model_config = ConfigDict(
        from_attributes=True
    )

    id_tipo_error_impresion: int

    nombre: str
