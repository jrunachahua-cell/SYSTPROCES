
from sqlalchemy.exc import IntegrityError

from app.repositories.Principal.padron_trabajadores_repository import (
    PadronTrabajadoresRepository
)


class PadronTrabajadoresService:

    def __init__(self):
        self.repository = PadronTrabajadoresRepository()

    def _limpiar(self, datos):
        if hasattr(datos, "model_dump"):
            return datos.model_dump(exclude_unset=True)

        return dict(datos)

    # =========================================================
    # VALIDACIONES
    # =========================================================

    def _validar_referencias(self, datos: dict):
        id_empresa = datos.get("id_empresa")

        if id_empresa is not None:
            if not self.repository.empresa_existe(id_empresa):
                raise ValueError("La empresa seleccionada no existe.")

        # Si no se envían puntos en una actualización,
        # se conservan los que ya están registrados.
        if "puntos" not in datos:
            return

        puntos = datos["puntos"]

        if not puntos:
            raise ValueError(
                "El padrón debe tener al menos un origen y un destino."
            )

        tipos_registrados = set()
        ordenes_por_tipo = {
            "ORIGEN": set(),
            "DESTINO": set()
        }
        ids_distritos = []

        for punto in puntos:
            tipo_punto = punto["tipo_punto"].upper()

            if tipo_punto not in ("ORIGEN", "DESTINO"):
                raise ValueError(
                    "El tipo de punto debe ser ORIGEN o DESTINO."
                )

            tipos_registrados.add(tipo_punto)

            orden = punto["orden_punto"]

            if orden in ordenes_por_tipo[tipo_punto]:
                raise ValueError(
                    f"No se puede repetir el orden de los puntos "
                    f"de tipo {tipo_punto}."
                )

            ordenes_por_tipo[tipo_punto].add(orden)
            ids_distritos.append(punto["id_distrito"])

        if "ORIGEN" not in tipos_registrados:
            raise ValueError(
                "Debe registrar al menos un punto de ORIGEN."
            )

        if "DESTINO" not in tipos_registrados:
            raise ValueError(
                "Debe registrar al menos un punto de DESTINO."
            )

        ids_distritos = list(set(ids_distritos))

        ids_validos = set(
            self.repository.obtener_ids_distritos_activos(ids_distritos)
        )

        for id_distrito in ids_distritos:
            if id_distrito not in ids_validos:
                raise ValueError(
                    f"El distrito con ID {id_distrito} no está activo "
                    "o no pertenece a La Libertad."
                )

    # =========================================================
    # TRADUCCIÓN DE ERRORES SQL
    # =========================================================

    def _traducir_integridad(self, error: IntegrityError):
        mensaje = str(error.orig).lower()

        if "uq_padronflota_codigo" in mensaje:
            return ValueError(
                "Ya existe un padrón Trabajadores con ese código nuevo."
            )

        if "ux_padronflota_codigoanterior" in mensaje:
            return ValueError(
                "Ya existe un padrón Trabajadores con ese código anterior."
            )

        if "uq_puntopadrontrabajadores_orden" in mensaje:
            return ValueError(
                "No se puede repetir el orden de los puntos "
                "del mismo tipo."
            )

        return ValueError(
            "No se pudo completar la operación por una restricción "
            "de integridad de la base de datos."
        )

    # =========================================================
    # CONSULTAS
    # =========================================================

    def listar(self):
        return self.repository.listar()

    def obtener_por_id(self, id_padron: int):
        padron = self.repository.obtener_por_id(id_padron)

        if not padron:
            raise ValueError("El padrón Trabajadores no existe.")

        return padron

    # =========================================================
    # CREAR
    # =========================================================

    def crear(self, datos):
        datos = self._limpiar(datos)

        self._validar_referencias(datos)

        try:
            padron = self.repository.crear(datos)

            return {
                "mensaje": (
                    "Padrón Trabajadores registrado correctamente "
                    "con sus puntos de origen y destino."
                ),
                "padron": padron
            }

        except IntegrityError as error:
            raise self._traducir_integridad(error)

    # =========================================================
    # ACTUALIZAR
    # =========================================================

    def actualizar(self, id_padron: int, datos):
        datos = self._limpiar(datos)

        padron_actual = self.repository.obtener_por_id(id_padron)

        if not padron_actual:
            raise ValueError("El padrón Trabajadores no existe.")

        self._validar_referencias(datos)

        try:
            padron = self.repository.actualizar(id_padron, datos)

            return {
                "mensaje": (
                    "Padrón Trabajadores actualizado correctamente."
                ),
                "padron": padron
            }

        except IntegrityError as error:
            raise self._traducir_integridad(error)
