"""
=========================================================

SERVICE DEL MÓDULO TIPO SERVICIO

Responsabilidad:

- Contener la lógica de negocio.
- Llamar al Repository.
- Preparar la respuesta para la API.

=========================================================
"""

from app.repositories.Secundario.tipo_servicio_repository import (
    TipoServicioRepository
)


class TipoServicioService:

    # =====================================================
    # LISTAR
    # =====================================================

    @staticmethod
    def listar():

        return TipoServicioRepository.listar()
