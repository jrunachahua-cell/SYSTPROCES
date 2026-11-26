from app.repositories.Secundario.ruta_turistica_repository import (
    RutaTuristicaRepository
)


class RutaTuristicaService:

    def __init__(self):

        self.repository = RutaTuristicaRepository()

    # =====================================================
    # LISTAR RUTAS
    # =====================================================

    def obtener_rutas(self):

        return self.repository.obtener_rutas()
