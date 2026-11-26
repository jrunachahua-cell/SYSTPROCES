
"""
Service de Permisos

Responsabilidad:
- Coordinar las consultas del repository.
- Normalizar la respuesta.
- Aplicar denegación por defecto.
"""

from app.repositories.Secundario.permiso_repository import (
    PermisoRepository
)


class PermisoService:

    @staticmethod
    def obtener_permisos_usuario(id_usuario: int):

        registros = PermisoRepository.obtener_por_usuario(
            id_usuario
        )

        return {
            "permisos": [
                {
                    "modulo": p["Modulo"],
                    "puede_ver": bool(p["PuedeVer"]),
                    "puede_crear": bool(p["PuedeCrear"]),
                    "puede_editar": bool(p["PuedeEditar"]),
                }
                for p in registros
            ]
        }
