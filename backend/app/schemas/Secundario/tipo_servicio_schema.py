"""
=========================================================
SCHEMAS DEL MÓDULO TIPO SERVICIO
=========================================================
"""

from pydantic import BaseModel, ConfigDict


# =========================================================
# RESPUESTA TIPO SERVICIO
# =========================================================

class TipoServicioResponse(BaseModel):
    """
    Tipo de servicio devuelto por la API.
    """

    model_config = ConfigDict(
        from_attributes=True
    )

    id_tipo_servicio: int

    nombre: str
