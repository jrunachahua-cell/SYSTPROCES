"""
=========================================================
Service de Ubicación

Responsabilidad:
- Contener la lógica de negocio.
- Validar que las ubicaciones existan.
- Coordinar Repository y Schemas.
- No ejecutar SQL directamente.
=========================================================
"""

from fastapi import HTTPException

from app.repositories.Secundario.ubicacion_repository import (
    UbicacionRepository
)


class UbicacionService:

    # =====================================================
    # DEPARTAMENTOS
    # =====================================================

    @staticmethod
    def listar_departamentos():

        return UbicacionRepository.listar_departamentos()

    # =====================================================
    # PROVINCIAS
    # =====================================================

    @staticmethod
    def listar_provincias(id_departamento: int):

        return UbicacionRepository.listar_provincias(
            id_departamento
        )

    # =====================================================
    # DISTRITOS
    # =====================================================

    @staticmethod
    def listar_distritos(id_provincia: int):

        return UbicacionRepository.listar_distritos(
            id_provincia
        )

    # =====================================================
    # UBICACIÓN POR DISTRITO
    # =====================================================

    @staticmethod
    def obtener_por_distrito(id_distrito: int):

        ubicacion = UbicacionRepository.obtener_por_distrito(
            id_distrito
        )

        if ubicacion is None:
            raise HTTPException(
                status_code=404,
                detail="Distrito no encontrado."
            )

        return ubicacion
