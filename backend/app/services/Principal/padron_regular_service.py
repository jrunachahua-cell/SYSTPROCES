from sqlalchemy.exc import IntegrityError

from app.repositories.Principal.padron_regular_repository import (
    PadronRegularRepository
)


class PadronRegularService:

    def __init__(self):
        self.repository = PadronRegularRepository()

    def _limpiar(self, datos):
        if hasattr(datos, "model_dump"):
            return datos.model_dump(exclude_unset=True)

        return dict(datos)

    def _validar_referencias(self, datos: dict):
        id_empresa = datos.get("id_empresa")

        if id_empresa is not None:
            if not self.repository.empresa_existe(id_empresa):
                raise ValueError("La empresa seleccionada no existe.")

        ids_distritos = []

        for campo in ("id_distrito_origen", "id_distrito_destino"):
            id_distrito = datos.get(campo)

            if id_distrito is not None:
                ids_distritos.append(id_distrito)

        if ids_distritos:
            ids_validos = self.repository.obtener_ids_distritos_activos(
                list(set(ids_distritos))
            )

            ids_validos = set(ids_validos)

            for campo in ("id_distrito_origen", "id_distrito_destino"):
                id_distrito = datos.get(campo)

                if id_distrito is not None and id_distrito not in ids_validos:
                    raise ValueError(
                        f"El distrito indicado en '{campo}' no está activo "
                        "o no pertenece a La Libertad."
                    )

    def _traducir_integridad(self, error: IntegrityError):
        mensaje = str(error.orig).lower()

        if "uq_padronflota_codigo" in mensaje:
            return ValueError(
                "Ya existe un padrón Regular con ese código nuevo."
            )

        if "ux_padronflota_codigoanterior" in mensaje:
            return ValueError(
                "Ya existe un padrón Regular con ese código anterior."
            )

        if "fk_padronflota_empresa" in mensaje:
            return ValueError("La empresa indicada no existe.")

        if "fk_rutapadron_distritoorigen" in mensaje:
            return ValueError("El distrito de origen no existe.")

        if "fk_rutapadron_distritodestino" in mensaje:
            return ValueError("El distrito de destino no existe.")

        return ValueError(
            "No se pudo completar la operación por una restricción "
            "de integridad de la base de datos."
        )

    def listar(self):
        return self.repository.listar()

    def obtener_por_id(self, id_padron: int):
        padron = self.repository.obtener_por_id(id_padron)

        if not padron:
            raise ValueError("El padrón Regular no existe.")

        return padron

    def crear(self, datos):
        datos = self._limpiar(datos)

        self._validar_referencias(datos)

        try:
            padron = self.repository.crear(datos)
            return {
                "mensaje": "Padrón Regular registrado correctamente.",
                "padron": padron
            }

        except IntegrityError as error:
            raise self._traducir_integridad(error)

    def actualizar(self, id_padron: int, datos):
        datos = self._limpiar(datos)

        padron_actual = self.repository.obtener_por_id(id_padron)

        if not padron_actual:
            raise ValueError("El padrón Regular no existe.")

        self._validar_referencias(datos)

        try:
            padron = self.repository.actualizar(id_padron, datos)

            return {
                "mensaje": "Padrón Regular actualizado correctamente.",
                "padron": padron
            }

        except IntegrityError as error:
            raise self._traducir_integridad(error)
