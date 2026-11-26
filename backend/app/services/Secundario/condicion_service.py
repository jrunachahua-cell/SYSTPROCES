"""
=========================================================

SERVICE DEL MÓDULO CONDICIÓN

Responsabilidad:

- Contener la lógica de negocio.
- Llamar al Repository.
- Preparar la respuesta para la API.

=========================================================
"""

from app.repositories.Secundario.condicion_repository import (
    CondicionRepository
)


class CondicionService:

    # =====================================================
    # LISTAR
    # =====================================================

    @staticmethod
    def listar():

        return CondicionRepository.listar()
