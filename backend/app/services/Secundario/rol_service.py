"""
=========================================================

SERVICE DEL MÓDULO ROL

Responsabilidad:

- Contener la lógica de negocio.
- Llamar al Repository.
- Preparar la respuesta para la API.

=========================================================
"""

from app.repositories.Secundario.rol_repository import RolRepository


class RolService:

    @staticmethod
    def listar():

        return RolRepository.listar()
