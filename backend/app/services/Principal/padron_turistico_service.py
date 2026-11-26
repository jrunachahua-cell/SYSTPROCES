
from sqlalchemy.exc import IntegrityError, SQLAlchemyError

from app.repositories.Principal.padron_turistico_repository import (
    PadronTuristicoRepository,
)


class PadronTuristicoService:

    def __init__(self):
        self.repository = PadronTuristicoRepository()

    # =====================================================
    # LIMPIEZA DE DATOS
    # =====================================================

    @staticmethod
    def _limpiar(datos):

        resultado = dict(datos)

        for campo in (
            "codigo_nuevo",
            "codigo_anterior",
            "numero_autorizacion"
        ):

            if campo in resultado and isinstance(resultado[campo], str):
                resultado[campo] = resultado[campo].strip() or None

        if resultado.get("codigo_nuevo"):
            resultado["codigo_nuevo"] = (
                resultado["codigo_nuevo"].upper()
            )

        if resultado.get("codigo_anterior"):
            resultado["codigo_anterior"] = (
                resultado["codigo_anterior"].upper()
            )

        return resultado

    # =====================================================
    # VALIDACIÓN DE REFERENCIAS
    # =====================================================

    def _validar_referencias(self, datos):

        if (
            "id_empresa" in datos
            and not self.repository.empresa_existe(datos["id_empresa"])
        ):
            raise ValueError(
                "La empresa seleccionada no existe."
            )

        if "ids_rutas_turisticas" not in datos:
            return

        rutas = datos["ids_rutas_turisticas"] or []

        if len(rutas) != len(set(rutas)):
            raise ValueError(
                "No puedes seleccionar la misma ruta más de una vez."
            )

        ids_rutas_activas = set(
            self.repository.obtener_ids_rutas_activas()
        )

        ids_seleccionados = set(rutas)

        rutas_invalidas = ids_seleccionados - ids_rutas_activas

        if rutas_invalidas:
            raise ValueError(
                "Una o más rutas seleccionadas no existen o están inactivas."
            )

        # Mantener el comportamiento anterior:
        # si se seleccionan todas las rutas activas,
        # se representa como cobertura regional completa.
        if (
            ids_rutas_activas
            and ids_seleccionados == ids_rutas_activas
        ):
            datos["ids_rutas_turisticas"] = []

        else:
            datos["ids_rutas_turisticas"] = rutas

    # =====================================================
    # TRADUCIR ERRORES DE INTEGRIDAD
    # =====================================================

    @staticmethod
    def _traducir_integridad(error):

        mensaje = str(error.orig).lower()

        if (
            "uq_padronflota_codigo" in mensaje
            or "codigonuevo" in mensaje
            or "codigo_nuevo" in mensaje
        ):
            return "El código nuevo ya se encuentra registrado."

        if (
            "ux_padronflota_codigoanterior" in mensaje
            or "codigoanterior" in mensaje
            or "codigo_anterior" in mensaje
        ):
            return "El código anterior ya se encuentra registrado."

        if (
            "ux_padronflota_empresa_turistico" in mensaje
            or "idempresa" in mensaje
            or "id_empresa" in mensaje
        ):
            return "La empresa ya tiene un padrón turístico registrado."

        if "uq_padronrutaturistica" in mensaje:
            return "La ruta ya se encuentra asociada a este padrón."

        return (
            "No se pudo guardar el padrón por una restricción de integridad."
        )

    # =====================================================
    # LISTAR
    # =====================================================

    def listar(self, solo_activos=False):

        try:
            return self.repository.listar(solo_activos)

        except SQLAlchemyError as error:
            raise RuntimeError(
                "No fue posible consultar los padrones turísticos."
            ) from error

    # =====================================================
    # OBTENER POR ID
    # =====================================================

    def obtener_por_id(self, id_padron):

        try:

            padron = self.repository.obtener_por_id(id_padron)

            if not padron:
                raise ValueError(
                    "El padrón turístico no existe."
                )

            return padron

        except ValueError:
            raise

        except SQLAlchemyError as error:
            raise RuntimeError(
                "No fue posible consultar el padrón turístico."
            ) from error

    # =====================================================
    # CREAR
    # =====================================================

    def crear(self, datos):

        datos = self._limpiar(datos)

        if not datos.get("codigo_nuevo"):
            raise ValueError(
                "El código nuevo es obligatorio."
            )

        if not datos.get("numero_autorizacion"):
            raise ValueError(
                "El número de autorización es obligatorio."
            )

        if not datos.get("id_empresa"):
            raise ValueError(
                "La empresa es obligatoria."
            )

        # Las rutas son opcionales.
        datos.setdefault("ids_rutas_turisticas", [])

        self._validar_referencias(datos)

        try:

            padron = self.repository.crear(datos)

            return {
                "mensaje": (
                    "Padrón turístico registrado correctamente."
                ),
                "padron": padron
            }

        except IntegrityError as error:
            raise ValueError(
                self._traducir_integridad(error)
            ) from error

        except SQLAlchemyError as error:
            raise RuntimeError(
                "No fue posible registrar el padrón turístico."
            ) from error

    # =====================================================
    # ACTUALIZAR
    # =====================================================

    def actualizar(self, id_padron, cambios):

        cambios = self._limpiar(cambios)

        if not cambios:
            raise ValueError(
                "No se recibieron campos para actualizar."
            )

        if (
            "codigo_nuevo" in cambios
            and not cambios["codigo_nuevo"]
        ):
            raise ValueError(
                "El código nuevo no puede quedar vacío."
            )

        if (
            "numero_autorizacion" in cambios
            and not cambios["numero_autorizacion"]
        ):
            raise ValueError(
                "El número de autorización no puede quedar vacío."
            )

        if (
            "ids_rutas_turisticas" in cambios
            and cambios["ids_rutas_turisticas"] is None
        ):
            cambios["ids_rutas_turisticas"] = []

        self._validar_referencias(cambios)

        try:

            padron = self.repository.actualizar(
                id_padron,
                cambios
            )

            if not padron:
                raise ValueError(
                    "El padrón turístico no existe."
                )

            return {
                "mensaje": (
                    "Padrón turístico actualizado correctamente."
                ),
                "padron": padron
            }

        except ValueError:
            raise

        except IntegrityError as error:
            raise ValueError(
                self._traducir_integridad(error)
            ) from error

        except SQLAlchemyError as error:
            raise RuntimeError(
                "No fue posible actualizar el padrón turístico."
            ) from error
