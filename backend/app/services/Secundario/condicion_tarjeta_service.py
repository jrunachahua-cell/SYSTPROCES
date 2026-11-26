"""
=========================================================

SERVICE DEL MÓDULO CONDICIÓN DE TARJETA

Responsabilidad:

- Contener la lógica de negocio.
- Llamar al Repository.

=========================================================
"""

from app.repositories.Secundario.condicion_tarjeta_repository import (
    CondicionTarjetaRepository
)


class CondicionTarjetaService:

    # =====================================================
    # LISTAR
    # =====================================================

    @staticmethod
    def listar():

        return CondicionTarjetaRepository.listar()
