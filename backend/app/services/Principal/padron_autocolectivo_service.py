
from sqlalchemy.exc import IntegrityError

from app.repositories.Principal.padron_autocolectivo_repository import (
    PadronAutocolectivoRepository
)


class PadronAutocolectivoService:

    def __init__(self):
        self.repository = PadronAutocolectivoRepository()

    def _limpiar(self, datos: dict) -> dict:
        datos = datos.copy()

        for campo in (
            "codigo_nuevo",
            "codigo_anterior",
            "numero_autorizacion",
            "localidad_origen",
            "localidad_destino",
            "observacion",
        ):
            valor = datos.get(campo)

            if isinstance(valor, str):
                valor = valor.strip()
                datos[campo] = valor or None

        if datos.get("codigo_nuevo"):
            datos["codigo_nuevo"] = datos["codigo_nuevo"].upper()

        if datos.get("codigo_anterior"):
            datos["codigo_anterior"] = datos["codigo_anterior"].upper()

        return datos

    def _validar_referencias(self, datos: dict):
        if not self.repository.empresa_existe(datos["id_empresa"]):
            raise ValueError("La empresa seleccionada no existe.")

        id_origen = datos["id_distrito_origen"]
        id_destino = datos["id_distrito_destino"]

        if id_origen == id_destino:
            raise ValueError(
                "El distrito de origen y destino no pueden ser iguales."
            )

        ids_validos = self.repository.obtener_ids_distritos_activos(
            list({id_origen, id_destino})
        )

        if len(ids_validos) != 2:
            raise ValueError(
                "El distrito de origen o destino no existe o está inactivo."
            )

    def _traducir_integridad(self, error: IntegrityError):
        mensaje = str(error.orig).lower()

        if "codigonuevo" in mensaje or "codigo nuevo" in mensaje:
            return ValueError(
                "Ya existe un padrón con ese código nuevo."
            )

        if "codigoanterior" in mensaje or "codigo anterior" in mensaje:
            return ValueError(
                "El código anterior ya está registrado en otro padrón."
            )

        return ValueError(
            "No se pudo guardar el padrón. Verifique que los datos "
            "no estén duplicados y que las referencias sean válidas."
        )

    def listar(self):
        return self.repository.listar()

    def obtener_por_id(self, id_padron: int):
        resultado = self.repository.obtener_por_id(id_padron)

        if not resultado:
            raise ValueError("El padrón de Auto Colectivo no existe.")

        return resultado

    def crear(self, datos: dict):
        datos = self._limpiar(datos)
        self._validar_referencias(datos)

        try:
            return self.repository.crear(datos)
        except IntegrityError as error:
            raise self._traducir_integridad(error)

    def actualizar(self, id_padron: int, datos: dict):
        datos = self._limpiar(datos)
        self._validar_referencias(datos)

        try:
            resultado = self.repository.actualizar(id_padron, datos)

            if not resultado:
                raise ValueError(
                    "El padrón de Auto Colectivo no existe."
                )

            return resultado
        except IntegrityError as error:
            raise self._traducir_integridad(error)
