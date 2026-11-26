
from sqlalchemy.exc import IntegrityError, SQLAlchemyError

from app.repositories.Principal.padron_privado_repository import (
    PadronPrivadoRepository
)


class PadronPrivadoService:

    def __init__(self):
        self.repository = PadronPrivadoRepository()

    # =====================================================
    # LIMPIEZA DE DATOS
    # =====================================================

    def _limpiar(self, datos: dict):
        datos_limpios = dict(datos)

        campos_texto = [
            "codigo_nuevo",
            "codigo_anterior",
            "numero_autorizacion",
            "observacion"
        ]

        for campo in campos_texto:
            valor = datos_limpios.get(campo)

            if isinstance(valor, str):
                valor = valor.strip()

                if campo in ("codigo_anterior", "observacion") and not valor:
                    valor = None

                datos_limpios[campo] = valor

        return datos_limpios

    # =====================================================
    # VALIDACIONES
    # =====================================================

    def _validar_datos(self, datos: dict):
        if not datos.get("codigo_nuevo"):
            raise ValueError("Debe ingresar el código nuevo.")

        if len(datos["codigo_nuevo"]) > 20:
            raise ValueError(
                "El código nuevo no puede superar los 20 caracteres."
            )

        codigo_anterior = datos.get("codigo_anterior")

        if codigo_anterior and len(codigo_anterior) > 20:
            raise ValueError(
                "El código anterior no puede superar los 20 caracteres."
            )

        if not datos.get("numero_autorizacion"):
            raise ValueError(
                "Debe ingresar el número de autorización."
            )

        if len(datos["numero_autorizacion"]) > 100:
            raise ValueError(
                "El número de autorización no puede superar los 100 caracteres."
            )

        if not datos.get("id_empresa"):
            raise ValueError("Debe seleccionar una empresa.")

        if not self.repository.empresa_existe(datos["id_empresa"]):
            raise ValueError("La empresa seleccionada no existe.")

        if not datos.get("fecha_emision"):
            raise ValueError("Debe ingresar la fecha de emisión.")

    # =====================================================
    # TRADUCIR ERRORES DE INTEGRIDAD
    # =====================================================

    def _traducir_integridad(self, error: IntegrityError):
        mensaje = str(error.orig).lower()

        if "uq_padronflota_codigo" in mensaje:
            return (
                "El código nuevo ya se encuentra registrado "
                "para un padrón privado."
            )

        if "ux_padronflota_codigoanterior" in mensaje:
            return (
                "El código anterior ya se encuentra registrado "
                "para un padrón privado."
            )

        if "ux_padronflota_empresa_privado" in mensaje:
            return "La empresa ya tiene un padrón privado registrado."

        if "fk_padronflota_empresa" in mensaje:
            return "La empresa seleccionada no existe."

        return (
            "No se pudo completar la operación por una "
            "restricción de la base de datos."
        )

    # =====================================================
    # LISTAR
    # =====================================================

    def listar(self):
        try:
            return self.repository.listar()

        except SQLAlchemyError as error:
            raise RuntimeError(
                "Error al obtener los padrones privados."
            ) from error

    # =====================================================
    # OBTENER POR ID
    # =====================================================

    def obtener_por_id(self, id_padron_privado: int):
        try:
            padron = self.repository.obtener_por_id(
                id_padron_privado
            )

            if not padron:
                raise ValueError(
                    "No se encontró el padrón privado solicitado."
                )

            return padron

        except SQLAlchemyError as error:
            raise RuntimeError(
                "Error al consultar el padrón privado."
            ) from error

    # =====================================================
    # CREAR
    # =====================================================

    def crear(self, datos: dict):
        datos = self._limpiar(datos)

        self._validar_datos(datos)

        try:
            padron = self.repository.crear(datos)

            return {
                "mensaje": "Padrón privado registrado correctamente.",
                "padron": padron
            }

        except IntegrityError as error:
            raise ValueError(
                self._traducir_integridad(error)
            ) from error

        except SQLAlchemyError as error:
            raise RuntimeError(
                "Error al registrar el padrón privado."
            ) from error

    # =====================================================
    # ACTUALIZAR
    # =====================================================

    def actualizar(self, id_padron_privado: int, datos: dict):
        try:
            padron_actual = self.repository.obtener_por_id(
                id_padron_privado
            )

            if not padron_actual:
                raise ValueError(
                    "No se encontró el padrón privado solicitado."
                )

            datos_actualizados = {
                "codigo_nuevo": padron_actual["codigo_nuevo"],
                "codigo_anterior": padron_actual["codigo_anterior"],
                "id_empresa": padron_actual["id_empresa"],
                "numero_autorizacion": padron_actual["numero_autorizacion"],
                "fecha_emision": padron_actual["fecha_emision"],
                "observacion": padron_actual["observacion"],
                "estado": padron_actual["estado"]
            }

            datos_recibidos = self._limpiar(datos)

            for campo, valor in datos_recibidos.items():

                # Estos campos admiten limpieza explícita con null.
                if campo in ("codigo_anterior", "observacion"):
                    datos_actualizados[campo] = valor

                elif valor is not None:
                    datos_actualizados[campo] = valor

            self._validar_datos(datos_actualizados)

            resultado = self.repository.actualizar(
                id_padron_privado,
                datos_actualizados
            )

            if not resultado:
                raise ValueError(
                    "No se pudo actualizar el padrón privado."
                )

            return {
                "mensaje": "Padrón privado actualizado correctamente.",
                "padron": resultado
            }

        except IntegrityError as error:
            raise ValueError(
                self._traducir_integridad(error)
            ) from error

        except SQLAlchemyError as error:
            raise RuntimeError(
                "Error al actualizar el padrón privado."
            ) from error
