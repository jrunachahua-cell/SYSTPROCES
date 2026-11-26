"""
=========================================================

SERVICE DEL MÓDULO TIPO ERROR DE IMPRESIÓN

Responsabilidad:

- Contener la lógica de negocio.
- Llamar al Repository.

=========================================================
"""

from app.repositories.Secundario.tipo_error_impresion_repository import (
    TipoErrorImpresionRepository
)


class TipoErrorImpresionService:

    # =====================================================
    # LISTAR
    # =====================================================

    @staticmethod
    def listar():

        return TipoErrorImpresionRepository.listar()
