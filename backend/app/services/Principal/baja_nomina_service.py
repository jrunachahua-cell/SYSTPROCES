"""
=========================================================
Service de Baja de Nómina de Conductores

Responsabilidad:
- Contener la lógica de negocio.
- Validar datos.
- Validar permisos.
- Asociar el registro al usuario autenticado.
- Generar respuesta y detalles.
- Coordinar Repository y API.
=========================================================
"""

from io import BytesIO
from datetime import date, datetime
from unicodedata import normalize
import re

from fastapi import HTTPException, UploadFile
from openpyxl import load_workbook
from openpyxl.utils.datetime import from_excel
from pydantic import ValidationError, EmailStr, TypeAdapter
from sqlalchemy.exc import IntegrityError

from string import Formatter

from fastapi import HTTPException, status

from app.repositories.Principal.baja_nomina_repository import (
    BajaNominaRepository
)


class BajaNominaService:

    # =====================================================
    # VARIABLES PERMITIDAS EN PLANTILLAS
    # =====================================================

    VARIABLES_PLANTILLA = {
        "numero_recepcion",
        "expediente",
        "nombres",
        "dni",
        "empresa",
        "proveido",
        "fecha_proveido",
        "observacion",
        "estado_operativo"
    }

    # =====================================================
    # GENERAR DETALLES DESDE PLANTILLA
    # =====================================================

    @classmethod
    def _generar_detalles(
        cls,
        plantilla: str,
        baja,
        observado
    ):

        if not plantilla:

            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail=(
                    "La observación seleccionada "
                    "no tiene una plantilla activa."
                )
            )

        # -------------------------------------------------
        # OBTENER EMPRESA
        # -------------------------------------------------

        empresa = (
            baja["empresa_razon_social"]
            or baja["empresa_nombre_comercial"]
            or ""
        )

        # -------------------------------------------------
        # FORMATEAR FECHA
        # -------------------------------------------------

        fecha_proveido = ""

        if baja["fecha_proveido"]:

            try:

                fecha_proveido = (
                    baja["fecha_proveido"]
                    .strftime("%d/%m/%Y")
                )

            except AttributeError:

                fecha_proveido = str(
                    baja["fecha_proveido"]
                )

        # -------------------------------------------------
        # VALORES DISPONIBLES
        # -------------------------------------------------

        valores = {

            "numero_recepcion":
                baja["numero_recepcion"] or "",

            "expediente":
                baja["expediente"] or "",

            "nombres":
                baja["nombres"] or "",

            "dni":
                baja["dni"] or "",

            "empresa":
                empresa,

            "proveido":
                baja["proveido"] or "",

            "fecha_proveido":
                fecha_proveido,

            "observacion":
                observado["nombre_observado"] or "",

            "estado_operativo":
                observado["estado_operativo"] or ""
        }

        # -------------------------------------------------
        # VALIDAR VARIABLES DE LA PLANTILLA
        # -------------------------------------------------

        try:

            campos = {
                nombre
                for _, nombre, _, _ in
                Formatter().parse(plantilla)
                if nombre
            }

        except ValueError as error:

            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail=(
                    "La plantilla de la observación "
                    "contiene un formato inválido."
                )
            ) from error

        # -------------------------------------------------
        # VARIABLES NO PERMITIDAS
        # -------------------------------------------------

        variables_no_permitidas = (
            campos - cls.VARIABLES_PLANTILLA
        )

        if variables_no_permitidas:

            variables = ", ".join(
                sorted(variables_no_permitidas)
            )

            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail=(
                    "La plantilla contiene variables "
                    f"no permitidas: {variables}."
                )
            )

        # -------------------------------------------------
        # GENERAR TEXTO
        # -------------------------------------------------

        try:

            return plantilla.format(
                **valores
            )

        except (KeyError, ValueError) as error:

            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail=(
                    "No fue posible generar los detalles "
                    "a partir de la plantilla."
                )
            ) from error

    # =====================================================
    # CREAR
    # =====================================================
    @staticmethod
    def crear(
        datos,
        usuario_actual
    ):

        expediente = (
            datos.expediente
            .strip()
            .upper()
        )

        nombres = (
            datos.nombres
            .strip()
            .upper()
        )

        dni = datos.dni.strip()

        correo_destinatario = (
            str(datos.correo_destinatario)
            .strip()
            .lower()
        )

        proveido = (
            datos.proveido
            .strip()
            .upper()
        )

        # -------------------------------------------------
        # VALIDACIONES
        # -------------------------------------------------

        if not expediente:

            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=(
                    "El expediente es obligatorio."
                )
            )

        if not nombres:

            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=(
                    "Los nombres del conductor "
                    "son obligatorios."
                )
            )

        if not dni:

            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="El DNI es obligatorio."
            )

        if not dni.isdigit():

            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=(
                    "El DNI debe contener "
                    "únicamente números."
                )
            )

        if len(dni) != 8:

            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="El DNI debe tener 8 dígitos."
            )

        if not correo_destinatario:

            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=(
                    "El correo destinatario "
                    "es obligatorio."
                )
            )

        if not proveido:

            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="El proveído es obligatorio."
            )

        if not datos.fecha_proveido:

            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=(
                    "La fecha de proveído "
                    "es obligatoria."
                )
            )

        if not datos.id_empresa:

            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Debe seleccionar una empresa."
            )

        # -------------------------------------------------
        # VERIFICAR EXPEDIENTE DUPLICADO
        # -------------------------------------------------

        existente = BajaNominaRepository.obtener_por_expediente(
            expediente
        )

        if existente:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="El expediente ya existe y no se puede registrar."
            )

        # -------------------------------------------------
        # VERIFICAR PROVEÍDO DUPLICADO
        # -------------------------------------------------

        existente = BajaNominaRepository.obtener_por_proveido(
            proveido
        )

        if existente:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="El proveído ya existe y no se puede registrar."
            )

        # -------------------------------------------------
        # USUARIO AUTENTICADO
        # -------------------------------------------------

        id_usuario = usuario_actual["id"]

        # -------------------------------------------------
        # DATOS
        # -------------------------------------------------

        datos_insertar = {

            "expediente":
                expediente,

            "nombres":
                nombres,

            "dni":
                dni,

            "correo_destinatario":
                correo_destinatario,

            "proveido":
                proveido,

            "fecha_proveido":
                datos.fecha_proveido,

            "id_empresa":
                datos.id_empresa
        }

        # -------------------------------------------------
        # CREAR
        # -------------------------------------------------

        id_baja_nomina = (
            BajaNominaRepository.crear(
                id_usuario=id_usuario,
                datos=datos_insertar
            )
        )

        # -------------------------------------------------
        # DEVOLVER
        # -------------------------------------------------

        return (
            BajaNominaRepository
            .obtener_por_id(
                id_baja_nomina
            )
        )
    # =====================================================
    # ACTUALIZAR
    # =====================================================

    @staticmethod
    def actualizar(
        id_baja_nomina: int,
        datos,
        usuario_actual
    ):

        baja = (
            BajaNominaRepository
            .obtener_por_id(
                id_baja_nomina
            )
        )

        if not baja:

            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=(
                    "Baja de nómina no encontrada."
                )
            )

        # -------------------------------------------------
        # PERMISOS
        # -------------------------------------------------

        rol = usuario_actual["rol"].upper()

        if rol != "ADMINISTRADOR":

            if (
                baja["id_usuario"]
                != usuario_actual["id"]
            ):

                raise HTTPException(
                    status_code=status.HTTP_403_FORBIDDEN,
                    detail=(
                        "No tiene permiso para "
                        "modificar este registro."
                    )
                )

        # -------------------------------------------------
        # NO MODIFICAR EXPEDIENTES COMPLETADOS
        # -------------------------------------------------

        if baja["estado"] == "COMPLETADO":

            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail=(
                    "La baja de nómina ya fue completada "
                    "y no puede modificarse."
                )
            )

        datos_actualizar = {}

        # -------------------------------------------------
        # DNI
        # -------------------------------------------------

        if datos.dni is not None:

            dni = datos.dni.strip()

            if not dni.isdigit():

                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail=(
                        "El DNI debe contener "
                        "únicamente números."
                    )
                )

            if len(dni) != 8:

                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail=(
                        "El DNI debe tener "
                        "8 dígitos."
                    )
                )

            datos_actualizar["dni"] = dni

        # -------------------------------------------------
        # NOMBRES
        # -------------------------------------------------

        if datos.nombres is not None:

            nombres = (
                datos.nombres
                .strip()
                .upper()
            )

            if not nombres:

                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail=(
                        "Los nombres del conductor "
                        "son obligatorios."
                    )
                )

            datos_actualizar[
                "nombres"
            ] = nombres

        # -------------------------------------------------
        # CORREO
        # -------------------------------------------------

        if datos.correo_destinatario is not None:

            correo = (
                str(datos.correo_destinatario)
                .strip()
                .lower()
            )

            if not correo:

                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail=(
                        "El correo destinatario "
                        "es obligatorio."
                    )
                )

            datos_actualizar[
                "correo_destinatario"
            ] = correo

        # -------------------------------------------------
        # PROVEÍDO
        # -------------------------------------------------

        if datos.proveido is not None:

            proveido = datos.proveido.strip().upper()

            if not proveido:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail="El proveído es obligatorio."
                )

            existente = BajaNominaRepository.obtener_por_proveido(
                proveido
            )

            if (
                existente
                and existente["id_baja_nomina"] != id_baja_nomina
            ):
                raise HTTPException(
                    status_code=status.HTTP_409_CONFLICT,
                    detail="El proveído ya existe y no se puede registrar."
                )

            datos_actualizar["proveido"] = proveido

        # -------------------------------------------------
        # FECHA
        # -------------------------------------------------

        if datos.fecha_proveido is not None:

            datos_actualizar[
                "fecha_proveido"
            ] = datos.fecha_proveido

        # -------------------------------------------------
        # EMPRESA
        # -------------------------------------------------

        if datos.id_empresa is not None:

            datos_actualizar[
                "id_empresa"
            ] = datos.id_empresa

        # -------------------------------------------------
        # ACTUALIZAR
        # -------------------------------------------------

        actualizado = (
            BajaNominaRepository
            .actualizar(
                id_baja_nomina,
                datos_actualizar
            )
        )

        if not actualizado:

            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=(
                    "No se realizaron cambios "
                    "en el registro."
                )
            )

        return (
            BajaNominaRepository
            .obtener_por_id(
                id_baja_nomina
            )
        )

    # =====================================================
    # LISTAR
    # =====================================================
    @staticmethod
    def listar(usuario_actual, anio: int | None = None):
        return BajaNominaRepository.obtener_todas(
            anio=anio
        )
    # =====================================================
    # OBTENER
    # =====================================================

    @staticmethod
    def obtener(
        id_baja_nomina: int,
        usuario_actual
    ):

        baja = (
            BajaNominaRepository
            .obtener_por_id(
                id_baja_nomina
            )
        )

        if not baja:

            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=(
                    "Baja de nómina no encontrada."
                )
            )

        if (
            usuario_actual["rol"].upper()
            == "ADMINISTRADOR"
        ):

            return baja

        if (
            baja["id_usuario"]
            != usuario_actual["id"]
        ):

            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail=(
                    "No tiene permiso para acceder "
                    "a este registro."
                )
            )

        return baja

    # =====================================================
    # LISTAR OBSERVACIONES
    # =====================================================

    @staticmethod
    def obtener_observados():

        return (
            BajaNominaRepository
            .obtener_observados()
        )
    # =====================================================
    # COMPLETAR BAJA
    # =====================================================

    @staticmethod
    def completar(
        id_baja_nomina: int,
        numero_recepcion: str,
        usuario_actual
    ):

        # -------------------------------------------------
        # BUSCAR BAJA
        # -------------------------------------------------

        baja = (
            BajaNominaRepository
            .obtener_por_id(
                id_baja_nomina
            )
        )

        if not baja:

            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=(
                    "Baja de nómina no encontrada."
                )
            )

        # -------------------------------------------------
        # PERMISOS
        # -------------------------------------------------

        rol = usuario_actual["rol"].upper()

        if rol != "ADMINISTRADOR":

            if (
                baja["id_usuario"]
                != usuario_actual["id"]
            ):

                raise HTTPException(
                    status_code=status.HTTP_403_FORBIDDEN,
                    detail=(
                        "No tiene permiso para "
                        "completar este registro."
                    )
                )

        # -------------------------------------------------
        # VALIDAR ESTADO
        # -------------------------------------------------

        if baja["estado"] != "EN PROCESO":

            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail=(
                    "La baja de nómina ya fue completada."
                )
            )
        # -------------------------------------------------
        # VALIDAR NÚMERO DE RECEPCIÓN
        # -------------------------------------------------

        numero_recepcion = numero_recepcion.strip().upper()

        if not numero_recepcion:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="El número de recepción es obligatorio."
            )

        # -------------------------------------------------
        # VERIFICAR NÚMERO DE RECEPCIÓN DUPLICADO
        # -------------------------------------------------

        existente = (
            BajaNominaRepository.obtener_por_numero_recepcion(
                numero_recepcion
            )
        )

        if existente:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail=(
                    "El número de recepción ya existe "
                    "y no se puede registrar."
                )
            )

        # -------------------------------------------------
        # COMPLETAR
        # -------------------------------------------------

        completado = BajaNominaRepository.completar(
            id_baja_nomina=id_baja_nomina,
            numero_recepcion=numero_recepcion
        )

        if not completado:

            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail=(
                    "La baja de nómina ya fue completada "
                    "o no pudo actualizarse."
                )
            )

        # -------------------------------------------------
        # DEVOLVER
        # -------------------------------------------------

        return (
            BajaNominaRepository
            .obtener_por_id(
                id_baja_nomina
            )
        )
    # =====================================================
    # PROCESAR BAJA
    # =====================================================

    @classmethod
    def procesar(
        cls,
        id_baja_nomina: int,
        datos,
        usuario_actual
    ):

        # -------------------------------------------------
        # BUSCAR BAJA
        # -------------------------------------------------

        baja = (
            BajaNominaRepository
            .obtener_por_id(
                id_baja_nomina
            )
        )

        if not baja:

            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=(
                    "Baja de nómina no encontrada."
                )
            )

        # -------------------------------------------------
        # PERMISOS
        # -------------------------------------------------

        rol = usuario_actual["rol"].upper()

        if rol != "ADMINISTRADOR":

            if (
                baja["id_usuario"]
                != usuario_actual["id"]
            ):

                raise HTTPException(
                    status_code=status.HTTP_403_FORBIDDEN,
                    detail=(
                        "No tiene permiso para "
                        "procesar este registro."
                    )
                )

        # -------------------------------------------------
        # VERIFICAR ESTADO
        # -------------------------------------------------

        if baja["estado"] != "EN PROCESO":

            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail=(
                    "La baja de nómina ya fue procesada."
                )
            )

        # -------------------------------------------------
        # BUSCAR OBSERVACIÓN + PLANTILLA
        # -------------------------------------------------

        observado = (
            BajaNominaRepository
            .obtener_observado_por_id(
                datos.id_observado
            )
        )

        if not observado:

            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=(
                    "La observación seleccionada "
                    "no existe."
                )
            )

        # -------------------------------------------------
        # VERIFICAR PLANTILLA
        # -------------------------------------------------

        plantilla = observado["plantilla"]

        if not plantilla:

            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail=(
                    "La observación seleccionada "
                    "no tiene una plantilla activa "
                    "configurada."
                )
            )

        # -------------------------------------------------
        # RESPUESTA AUTOMÁTICA
        # -------------------------------------------------

        nombres = (
            baja["nombres"]
            or ""
        )

        expediente = (
            baja["expediente"]
            or ""
        )

        respuesta = (
            "RESPUESTA A LA SOLICITUD DE "
            "BAJA DE NOMINA DE CONDUCTORES "
            f"AL SR. {nombres}; "
            f"EXPEDIENTE: {expediente}"
        )

        # -------------------------------------------------
        # GENERAR DETALLES DESDE SQL SERVER
        # -------------------------------------------------

        detalles = (
            cls._generar_detalles(
                plantilla=plantilla,
                baja=baja,
                observado=observado
            )
        )

        # -------------------------------------------------
        # PROCESAR
        # -------------------------------------------------

        procesado = (
            BajaNominaRepository
            .procesar(
                id_baja_nomina=id_baja_nomina,
                id_observado=datos.id_observado,
                estado_operativo=(
                    observado["estado_operativo"]
                ),
                respuesta=respuesta,
                detalles=detalles
            )
        )

        if not procesado:

            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail=(
                    "La baja de nómina ya fue procesada "
                    "o no pudo actualizarse."
                )
            )

        # -------------------------------------------------
        # DEVOLVER REGISTRO COMPLETO
        # -------------------------------------------------

        return (
            BajaNominaRepository
            .obtener_por_id(
                id_baja_nomina
            )
        )
    # =====================================================
    # PROCESAR REGISTRO IMPORTADO
    # =====================================================

    @classmethod
    def _procesar_importado(
        cls,
        id_baja_nomina: int,
        observado: dict,
        numero_recepcion: str | None = None
    ):

        baja = (
            BajaNominaRepository
            .obtener_por_id(id_baja_nomina)
        )

        if not baja:
            raise ValueError(
                "No se encontró la baja recién importada."
            )

        if baja["estado"] != "EN PROCESO":
            raise ValueError(
                "La baja no se encuentra en estado EN PROCESO."
            )

        plantilla = observado.get("plantilla")

        if not plantilla:
            raise ValueError(
                "La observación no tiene una plantilla activa configurada."
            )

        nombres = baja["nombres"] or ""
        expediente = baja["expediente"] or ""

        respuesta = (
            "RESPUESTA A LA SOLICITUD DE "
            "BAJA DE NOMINA DE CONDUCTORES "
            f"AL SR. {nombres}; "
            f"EXPEDIENTE: {expediente}"
        )

        detalles = cls._generar_detalles(
            plantilla=plantilla,
            baja=baja,
            observado=observado
        )

        procesado = BajaNominaRepository.procesar(
            id_baja_nomina=id_baja_nomina,
            id_observado=observado["id_observado"],
            estado_operativo=observado["estado_operativo"],
            respuesta=respuesta,
            detalles=detalles
        )
        baja = dict(baja)

        if numero_recepcion:
            baja["numero_recepcion"] = numero_recepcion

        if not procesado:
            raise ValueError(
                "No se pudo procesar la baja. "
                "Es posible que ya haya sido procesada."
            )

        return (
            BajaNominaRepository
            .obtener_por_id(id_baja_nomina)
        )
    # =====================================================
    # NORMALIZAR VALORES DEL EXCEL **
    # =====================================================

    @staticmethod
    def _normalizar_excel(valor):

        if valor is None:
            return None

        valor = str(valor).strip()

        if not valor or valor.upper() in {
            "NINGUNO", "N/A", "NA", "NULL"
        }:
            return None

        return valor

    @staticmethod
    def _normalizar_encabezado(valor):

        if valor is None:
            return ""

        valor = normalize(
            "NFKD",
            str(valor)
        ).encode("ascii", "ignore").decode("ascii")

        return (
            valor.strip()
            .upper()
            .replace(" ", "")
            .replace("_", "")
            .replace("-", "")
        )

    @staticmethod
    def _normalizar_identificador(valor):

        return (
            str(valor or "")
            .strip()
            .upper()
        )

    # =====================================================
    # CONVERTIR FECHA DEL EXCEL
    # =====================================================

    @staticmethod
    def _convertir_fecha(valor):

        if valor is None:
            raise ValueError(
                "La fecha de proveído es obligatoria."
            )

        if isinstance(valor, datetime):
            return valor.date()

        if isinstance(valor, date):
            return valor

        if isinstance(valor, (int, float)):
            try:
                fecha = from_excel(valor)

                if isinstance(fecha, datetime):
                    return fecha.date()

                if isinstance(fecha, date):
                    return fecha

            except Exception:
                pass

        valor = str(valor).strip()

        formatos = [
            "%d/%m/%Y",
            "%Y-%m-%d",
            "%d-%m-%Y",
            "%d/%m/%y"
        ]

        for formato in formatos:

            try:
                return datetime.strptime(
                    valor,
                    formato
                ).date()

            except ValueError:
                continue

        raise ValueError(
            "La fecha de proveído no tiene un formato válido. "
            "Utiliza DD/MM/AAAA."
        )
    # =====================================================
    # CONVERTIR FECHAS OPCIONALES DEL EXCEL
    # =====================================================

    @staticmethod
    def _convertir_fecha_opcional(valor, nombre_columna: str):

        # Celda vacía
        if valor is None:
            return None

        # Excel puede devolver datetime directamente
        if isinstance(valor, datetime):
            return valor

        # Si devuelve date, convertirlo a datetime
        if isinstance(valor, date):
            return datetime.combine(
                valor,
                datetime.min.time()
            )

        # Número serial de Excel
        if isinstance(valor, (int, float)) and not isinstance(valor, bool):

            try:
                fecha = from_excel(valor)

                if isinstance(fecha, datetime):
                    return fecha

                if isinstance(fecha, date):
                    return datetime.combine(
                        fecha,
                        datetime.min.time()
                    )

            except Exception:
                pass

            raise ValueError(
                f"La fecha de {nombre_columna} no es válida."
            )

        # Fechas almacenadas como texto
        valor = str(valor).strip()

        if not valor or valor.upper() in {
            "NINGUNO", "N/A", "NA", "NULL"
        }:
            return None

        formatos = [
            "%d/%m/%Y %H:%M:%S",
            "%d/%m/%Y %H:%M",
            "%d/%m/%Y",
            "%Y-%m-%d %H:%M:%S",
            "%Y-%m-%d %H:%M",
            "%Y-%m-%d",
            "%d-%m-%Y %H:%M:%S",
            "%d-%m-%Y %H:%M",
            "%d-%m-%Y"
        ]

        for formato in formatos:
            try:
                return datetime.strptime(valor, formato)
            except ValueError:
                continue

        raise ValueError(
            f"La fecha de {nombre_columna} no tiene un formato válido. "
            "Utiliza DD/MM/AAAA o DD/MM/AAAA HH:MM:SS."
        )
    # =====================================================
    # VALIDAR Y OBTENER EMPRESA
    # =====================================================

    @staticmethod
    def _obtener_empresa_excel(valor, cache):

        # ---------------------------------------------
        # NORMALIZAR VALORES NUMÉRICOS DE EXCEL
        # ---------------------------------------------

        if isinstance(valor, float) and valor.is_integer():
            valor = str(int(valor))

        elif isinstance(valor, int):
            valor = str(valor)

        # ---------------------------------------------
        # NORMALIZAR TEXTO
        # ---------------------------------------------

        empresa = BajaNominaService._normalizar_excel(valor)

        if not empresa:
            raise ValueError(
                "La empresa es obligatoria."
            )

        clave = empresa.casefold()

        if clave in cache:

            resultado = cache[clave]

            if isinstance(resultado, Exception):
                raise ValueError(str(resultado))

            return resultado

        # ---------------------------------------------
        # IDENTIFICAR RUC
        # ---------------------------------------------

        if empresa.isdigit():

            if len(empresa) != 11:
                raise ValueError(
                    "El RUC debe contener exactamente 11 dígitos."
                )

            resultado = (
                BajaNominaRepository.obtener_empresa_por_ruc(
                    empresa
                )
            )

            if not resultado:
                raise ValueError(
                    f"No existe una empresa registrada con RUC {empresa}."
                )

        else:

            # -----------------------------------------
            # BUSCAR POR RAZÓN SOCIAL O NOMBRE COMERCIAL
            # -----------------------------------------

            resultados = (
                BajaNominaRepository.obtener_empresa_por_nombre(
                    empresa
                )
            )

            if not resultados:
                raise ValueError(
                    f"No se encontró una empresa con el nombre '{empresa}'."
                )

            if len(resultados) > 1:
                raise ValueError(
                    f"El nombre '{empresa}' coincide con varias empresas. "
                    "Utiliza el RUC para identificarla correctamente."
                )

            resultado = resultados[0]

        cache[clave] = resultado

        return resultado
    # =====================================================
    # IMPORTACIÓN MASIVA DESDE EXCEL
    # =====================================================

    @classmethod
    def importar_excel(
        cls,
        archivo: UploadFile,
        usuario_actual
    ):

        # =================================================
        # 1. VALIDAR ARCHIVO
        # =================================================

        nombre_archivo = (
            archivo.filename or ""
        ).lower()

        if not nombre_archivo.endswith((".xlsx", ".xlsm")):
            raise HTTPException(
                status_code=400,
                detail="El archivo debe tener formato .xlsx o .xlsm."
            )

        try:
            contenido = archivo.file.read()

            if not contenido:
                raise ValueError()

            workbook = load_workbook(
                filename=BytesIO(contenido),
                data_only=True,
                read_only=True
            )

        except Exception:
            raise HTTPException(
                status_code=400,
                detail="No se pudo leer el archivo Excel."
            )

        # =================================================
        # 2. VALIDAR HOJA
        # =================================================

        if "BajaNomina" not in workbook.sheetnames:
            workbook.close()

            raise HTTPException(
                status_code=400,
                detail=(
                    "El Excel debe contener una hoja llamada "
                    "'BajaNomina'."
                )
            )

        hoja = workbook["BajaNomina"]

        # =================================================
        # 3. LEER ENCABEZADOS
        # =================================================

        primera_fila = next(
            hoja.iter_rows(
                min_row=1,
                max_row=1,
                values_only=True
            ),
            None
        )

        if not primera_fila:
            workbook.close()

            raise HTTPException(
                status_code=400,
                detail="La hoja no contiene encabezados."
            )

        encabezados = {}

        for columna, valor in enumerate(
            primera_fila,
            start=1
        ):

            nombre = cls._normalizar_encabezado(valor)

            if not nombre:
                continue

            if nombre in encabezados:
                workbook.close()

                raise HTTPException(
                    status_code=400,
                    detail=(
                        f"El encabezado '{nombre}' está repetido."
                    )
                )

            encabezados[nombre] = columna

        # =================================================
        # 4. VALIDAR COLUMNAS
        # =================================================

        columnas_requeridas = [
            "EXPEDIENTE",
            "NOMBRES",
            "DNI",
            "CORREODESTINATARIO",
            "PROVEIDO",
            "FECHAPROVEIDO",
            "EMPRESA",
            "USUARIO"
        ]
        columnas_opcionales = [
            "OBSERVADO",
            "NUMERORECEPCION",
            "FECHACREACION",
            "FECHAACTUALIZACION"
        ]
        faltantes = [
            columna
            for columna in columnas_requeridas
            if columna not in encabezados
        ]

        if faltantes:
            workbook.close()

            raise HTTPException(
                status_code=400,
                detail={
                    "mensaje": "Faltan columnas obligatorias.",
                    "columnas_faltantes": faltantes,
                    "columnas_esperadas": (
                        columnas_requeridas
                        + columnas_opcionales
                    )
                }
            )

        # =================================================
        # 5. PREPARAR CACHÉS
        # =================================================

        empresas_cache = {}
        usuarios_cache = {}
        observados_cache = {}
        recepciones_bd_cache = {}

        identificadores = (
            BajaNominaRepository
            .obtener_identificadores_existentes()
        )

        expedientes_bd = {
            cls._normalizar_identificador(fila["expediente"])
            for fila in identificadores
            if fila["expediente"]
        }

        proveidos_bd = {
            cls._normalizar_identificador(fila["proveido"])
            for fila in identificadores
            if fila["proveido"]
        }

        expedientes_excel = set()
        proveidos_excel = set()
        recepciones_excel = set()

        registros_validos = []
        errores = []

        total = 0

        # =================================================
        # 6. FUNCIÓN PARA LEER CELDAS
        # =================================================

        def obtener_valor(numero_fila, nombre):

            if nombre not in encabezados:
                return None

            columna = encabezados[nombre]

            return hoja.cell(
                row=numero_fila,
                column=columna
            ).value

        # =================================================
        # 7. VALIDAR FILAS
        # =================================================

        try:

            for numero_fila, valores_fila in enumerate(
                hoja.iter_rows(
                    min_row=2,
                    values_only=True
                ),
                start=2
            ):

                # -----------------------------------------
                # IGNORAR FILAS VACÍAS
                # -----------------------------------------

                if all(
                    valor is None or str(valor).strip() == ""
                    for valor in valores_fila
                ):
                    continue

                total += 1

                expediente = None
                proveido = None
                empresa_excel = None

                try:

                    # =====================================
                    # NORMALIZAR DATOS
                    # =====================================

                    expediente = cls._normalizar_excel(
                        obtener_valor(numero_fila, "EXPEDIENTE")
                    )

                    nombres = cls._normalizar_excel(
                        obtener_valor(numero_fila, "NOMBRES")
                    )

                    dni_valor = obtener_valor(
                        numero_fila,
                        "DNI"
                    )

                    dni = cls._normalizar_excel(dni_valor)

                    if (
                        isinstance(dni_valor, float)
                        and dni_valor.is_integer()
                    ):
                        dni = str(int(dni_valor))

                    elif isinstance(dni_valor, int):
                        dni = str(dni_valor)

                    correo = cls._normalizar_excel(
                        obtener_valor(
                            numero_fila,
                            "CORREODESTINATARIO"
                        )
                    )

                    proveido = cls._normalizar_excel(
                        obtener_valor(numero_fila, "PROVEIDO")
                    )

                    fecha_proveido = cls._convertir_fecha(
                        obtener_valor(
                            numero_fila,
                            "FECHAPROVEIDO"
                        )
                    )

                    empresa_excel = cls._normalizar_excel(
                        obtener_valor(numero_fila, "EMPRESA")
                    )

                    usuario_excel = cls._normalizar_excel(
                        obtener_valor(numero_fila, "USUARIO")
                    )

                    observado_excel = cls._normalizar_excel(
                        obtener_valor(numero_fila, "OBSERVADO")
                    )

                    numero_recepcion = cls._normalizar_excel(
                        obtener_valor(
                            numero_fila,
                            "NUMERORECEPCION"
                        )
                    )
                    # =====================================
                    # FECHAS HISTÓRICAS DEL EXCEL
                    # =====================================

                    fecha_creacion_excel = (
                        cls._convertir_fecha_opcional(
                            obtener_valor(
                                numero_fila,
                                "FECHACREACION"
                            ),
                            "FECHACREACION"
                        )
                    )

                    fecha_actualizacion_excel = (
                        cls._convertir_fecha_opcional(
                            obtener_valor(
                                numero_fila,
                                "FECHAACTUALIZACION"
                            ),
                            "FECHAACTUALIZACION"
                        )
                    )
                    fecha_creacion = (
                        fecha_creacion_excel
                        if fecha_creacion_excel is not None
                        else datetime.now()
                    )

                    fecha_actualizacion = fecha_actualizacion_excel
                    # =====================================
                    # VALIDAR CAMPOS OBLIGATORIOS
                    # =====================================

                    if not expediente:
                        raise ValueError(
                            "El expediente es obligatorio."
                        )

                    if len(expediente) > 50:
                        raise ValueError(
                            "El expediente no puede superar 50 caracteres."
                        )

                    if not nombres:
                        raise ValueError(
                            "Los nombres son obligatorios."
                        )

                    if len(nombres) > 250:
                        raise ValueError(
                            "Los nombres no pueden superar 250 caracteres."
                        )

                    if not dni or not dni.isdigit() or len(dni) != 8:
                        raise ValueError(
                            "El DNI debe contener exactamente 8 dígitos."
                        )

                    if not correo:
                        raise ValueError(
                            "El correo destinatario es obligatorio."
                        )

                    if len(correo) > 254:
                        raise ValueError(
                            "El correo destinatario es demasiado largo."
                        )

                    try:
                        TypeAdapter(EmailStr).validate_python(correo)
                    except Exception:
                        raise ValueError(
                            "El correo destinatario no tiene un formato válido."
                        )

                    if not proveido:
                        raise ValueError(
                            "El proveído es obligatorio."
                        )

                    if len(proveido) > 50:
                        raise ValueError(
                            "El proveído no puede superar 50 caracteres."
                        )

                    if not usuario_excel:
                        raise ValueError(
                            "El usuario es obligatorio."
                        )

                    if numero_recepcion and not observado_excel:
                        raise ValueError(
                            "No se puede registrar un número de recepción "
                            "sin indicar una observación."
                        )

                    if numero_recepcion and len(numero_recepcion) > 50:
                        raise ValueError(
                            "El número de recepción no puede superar "
                            "50 caracteres."
                        )

                    # =====================================
                    # NORMALIZAR TEXTOS
                    # =====================================

                    expediente = expediente.upper()
                    nombres = nombres.upper()
                    dni = dni.strip()
                    correo = correo.lower()
                    proveido = proveido.upper()
                    usuario_excel = usuario_excel.strip()

                    if numero_recepcion:
                        numero_recepcion = numero_recepcion.upper()

                    # =====================================
                    # VALIDAR DUPLICADOS: EXPEDIENTE
                    # =====================================

                    clave_expediente = (
                        cls._normalizar_identificador(expediente)
                    )

                    if clave_expediente in expedientes_excel:
                        raise ValueError(
                            "El expediente está repetido dentro del Excel."
                        )

                    if clave_expediente in expedientes_bd:
                        raise ValueError(
                            "El expediente ya existe en la base de datos."
                        )

                    # =====================================
                    # VALIDAR DUPLICADOS: PROVEÍDO
                    # =====================================

                    clave_proveido = (
                        cls._normalizar_identificador(proveido)
                    )

                    if clave_proveido in proveidos_excel:
                        raise ValueError(
                            "El proveído está repetido dentro del Excel."
                        )

                    if clave_proveido in proveidos_bd:
                        raise ValueError(
                            "El proveído ya existe en la base de datos."
                        )

                    # =====================================
                    # BUSCAR EMPRESA
                    # =====================================

                    empresa = cls._obtener_empresa_excel(
                        empresa_excel,
                        empresas_cache
                    )

                    id_empresa = int(empresa["id_empresa"])

                    # =====================================
                    # BUSCAR USUARIO
                    # =====================================

                    clave_usuario = usuario_excel.casefold()

                    if clave_usuario not in usuarios_cache:

                        usuarios_cache[clave_usuario] = (
                            BajaNominaRepository
                            .obtener_usuario_por_nombre(usuario_excel)
                        )

                    usuario = usuarios_cache[clave_usuario]

                    if not usuario:
                        raise ValueError(
                            f"El usuario '{usuario_excel}' no existe, "
                            "está inactivo o fue eliminado."
                        )

                    id_usuario = int(usuario["id_usuario"])

                    # =====================================
                    # BUSCAR OBSERVACIÓN
                    # =====================================

                    observado = None

                    if observado_excel:

                        clave_observado = (
                            observado_excel.strip().casefold()
                        )

                        if clave_observado not in observados_cache:

                            observados_cache[clave_observado] = (
                                BajaNominaRepository
                                .obtener_observado_por_nombre(
                                    observado_excel
                                )
                            )

                        resultados_observado = (
                            observados_cache[clave_observado]
                        )

                        if not resultados_observado:
                            raise ValueError(
                                f"La observación '{observado_excel}' "
                                "no existe o está inactiva."
                            )

                        if len(resultados_observado) > 1:
                            raise ValueError(
                                f"La observación '{observado_excel}' "
                                "tiene más de una plantilla activa "
                                "o no se puede identificar de forma única."
                            )

                        observado = resultados_observado[0]

                        if not observado.get("plantilla"):
                            raise ValueError(
                                f"La observación '{observado_excel}' "
                                "no tiene una plantilla activa."
                            )

                    # =====================================
                    # VALIDAR NÚMERO DE RECEPCIÓN
                    # =====================================

                    if numero_recepcion:

                        clave_recepcion = (
                            cls._normalizar_identificador(
                                numero_recepcion
                            )
                        )

                        if clave_recepcion in recepciones_excel:
                            raise ValueError(
                                "El número de recepción está repetido "
                                "dentro del Excel."
                            )

                        if clave_recepcion not in recepciones_bd_cache:

                            recepciones_bd_cache[clave_recepcion] = (
                                BajaNominaRepository
                                .obtener_por_numero_recepcion(
                                    numero_recepcion
                                )
                            )

                        if recepciones_bd_cache[clave_recepcion]:
                            raise ValueError(
                                "El número de recepción ya existe "
                                "en la base de datos."
                            )

                    # =====================================
                    # PREPARAR REGISTRO
                    # =====================================
                    registros_validos.append({

                        "fila_excel": numero_fila,

                        "id_usuario": id_usuario,

                        "expediente": expediente,

                        "nombres": nombres,

                        "dni": dni,

                        "correo_destinatario": correo,

                        "proveido": proveido,

                        "fecha_proveido": fecha_proveido,

                        "fecha_creacion": fecha_creacion,

                        "fecha_actualizacion": fecha_actualizacion,

                        "id_empresa": id_empresa,

                        "observado": observado,

                        "numero_recepcion": numero_recepcion

                    })

                    expedientes_excel.add(clave_expediente)
                    proveidos_excel.add(clave_proveido)

                    if numero_recepcion:
                        recepciones_excel.add(
                            cls._normalizar_identificador(
                                numero_recepcion
                            )
                        )

                except Exception as error:

                    mensaje = str(error)

                    es_duplicado = (
                        "repetido" in mensaje.casefold()
                        or "ya existe" in mensaje.casefold()
                        or "duplicado" in mensaje.casefold()
                    )

                    errores.append({

                        "fila": numero_fila,

                        "expediente": expediente,

                        "proveido": proveido,

                        "empresa": empresa_excel,

                        "tipo": (
                            "duplicado"
                            if es_duplicado
                            else "error"
                        ),

                        "mensaje": mensaje

                    })

        finally:
            workbook.close()

        # =================================================
        # 8. INSERTAR REGISTROS VÁLIDOS
        # =================================================

        resultados_insert = []

        if registros_validos:

            resultados_insert = (
                BajaNominaRepository.crear_masivo(
                    registros_validos
                )
            )

        registros_por_fila = {
            registro["fila_excel"]: registro
            for registro in registros_validos
        }

        # =================================================
        # 9. PROCESAR Y COMPLETAR
        # =================================================

        insertados = 0
        procesados = 0
        completados = 0
        sin_observacion = 0
        duplicados = sum(
            1 for error in errores
            if error["tipo"] == "duplicado"
        )

        for resultado in resultados_insert:

            if not resultado["insertado"]:

                if resultado.get("duplicado"):
                    duplicados += 1
                    tipo = "duplicado"
                else:
                    tipo = "error"

                errores.append({

                    "fila": resultado["fila"],

                    "expediente": resultado["expediente"],

                    "proveido": resultado["proveido"],

                    "tipo": tipo,

                    "mensaje": resultado["error"]

                })

                continue

            insertados += 1

            registro = registros_por_fila.get(
                resultado["fila"]
            )

            if not registro:
                errores.append({
                    "fila": resultado["fila"],
                    "expediente": resultado["expediente"],
                    "proveido": resultado["proveido"],
                    "tipo": "error",
                    "mensaje": (
                        "No se encontraron los datos de la fila "
                        "para continuar el procesamiento."
                    )
                })
                continue

            observado = registro["observado"]

            # ---------------------------------------------
            # SIN OBSERVACIÓN: QUEDA EN PROCESO
            # ---------------------------------------------

            if not observado:
                sin_observacion += 1
                continue

            # ---------------------------------------------
            # PROCESAR OBSERVACIÓN
            # ---------------------------------------------

            try:

                cls._procesar_importado(
                    id_baja_nomina=resultado["id_baja_nomina"],
                    observado=observado,
                    numero_recepcion=registro["numero_recepcion"]
                )

                procesados += 1

            except Exception as error:

                errores.append({

                    "fila": resultado["fila"],

                    "expediente": resultado["expediente"],

                    "proveido": resultado["proveido"],

                    "tipo": "error",

                    "mensaje": (
                        "El registro se insertó, pero no pudo "
                        f"procesarse: {str(error)}"
                    )

                })

                continue

            # ---------------------------------------------
            # COMPLETAR SI TIENE NÚMERO DE RECEPCIÓN
            # ---------------------------------------------

            numero_recepcion = registro["numero_recepcion"]

            if numero_recepcion:

                try:

                    completado = (
                        BajaNominaRepository.completar(
                            id_baja_nomina=resultado["id_baja_nomina"],
                            numero_recepcion=numero_recepcion
                        )
                    )

                    if not completado:
                        raise ValueError(
                            "No se pudo completar la baja."
                        )

                    completados += 1

                except Exception as error:

                    errores.append({

                        "fila": resultado["fila"],

                        "expediente": resultado["expediente"],

                        "proveido": resultado["proveido"],

                        "tipo": "error",

                        "mensaje": (
                            "La baja se procesó, pero no pudo "
                            "completarse: "
                            f"{str(error)}"
                        )

                    })
        # =================================================
        # 9.1 RESTAURAR FECHAS HISTÓRICAS DEL EXCEL
        # =================================================

        for resultado in resultados_insert:

            if not resultado["insertado"]:
                continue

            registro = registros_por_fila.get(
                resultado["fila"]
            )

            if not registro:
                continue

            try:

                BajaNominaRepository.establecer_fecha_actualizacion_importada(
                    id_baja_nomina=resultado["id_baja_nomina"],
                    fecha_actualizacion=registro["fecha_actualizacion"]
                )

            except Exception as error:

                errores.append({
                    "fila": resultado["fila"],
                    "expediente": resultado["expediente"],
                    "proveido": resultado["proveido"],
                    "tipo": "error",
                    "mensaje": (
                        "El registro se importó, pero no se pudo "
                        "restaurar su fecha de actualización histórica: "
                        f"{str(error)}"
                    )
                })
        # =================================================
        # 10. ORDENAR ERRORES
        # =================================================

        errores.sort(
            key=lambda error: error["fila"]
        )

        total_errores = sum(
            1 for error in errores
            if error["tipo"] == "error"
        )

        # =================================================
        # 11. RESPUESTA FINAL
        # =================================================

        return {

            "mensaje": "Importación de bajas de nómina finalizada.",

            "total": total,

            "validos": len(registros_validos),

            "insertados": insertados,

            "sin_observacion": sin_observacion,

            "procesados": procesados,

            "completados": completados,

            "duplicados": duplicados,

            "errores": total_errores,

            "detalle": errores

        }

    # =====================================================
    # BUSCAR REGISTROS PARA EL ASISTENTE IA
    # =====================================================

    @staticmethod
    def buscar_para_asistente(criterio: str):
        """
        Busca bajas de nómina para consultas del asistente.

        Permite buscar por nombre, DNI o expediente.

        IMPORTANTE:
        - No aplica restricciones por usuario creador.
        - No valida roles.
        - El permiso BajaNomina.ver se valida en la tool.
        - Devuelve una lista de diccionarios.
        """

        # -------------------------------------------------
        # VALIDAR CRITERIO
        # -------------------------------------------------

        criterio = str(criterio or "").strip()

        if not criterio:

            return []

        if len(criterio) > 250:

            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=(
                    "El criterio de búsqueda "
                    "no puede superar los 250 caracteres."
                )
            )

        if len(criterio) < 2:

            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=(
                    "Escribe al menos dos caracteres "
                    "para realizar la búsqueda."
                )
            )

        # -------------------------------------------------
        # CONSULTAR REPOSITORY
        # -------------------------------------------------

        registros = (
            BajaNominaRepository
            .buscar_para_asistente(
                criterio=criterio
            )
        )

        # -------------------------------------------------
        # PREPARAR RESULTADOS
        # -------------------------------------------------

        resultados = []

        for fila in registros:

            registro = dict(fila)

            # ---------------------------------------------
            # FORMATEAR FECHA DE PROVEÍDO
            # ---------------------------------------------

            fecha_proveido = registro.get(
                "fecha_proveido"
            )

            if fecha_proveido:

                registro["fecha_proveido"] = (
                    fecha_proveido.strftime("%d/%m/%Y")
                    if hasattr(fecha_proveido, "strftime")
                    else str(fecha_proveido)
                )

            # ---------------------------------------------
            # FORMATEAR FECHA DE CREACIÓN
            # ---------------------------------------------

            fecha_creacion = registro.get(
                "fecha_creacion"
            )

            if fecha_creacion:

                registro["fecha_creacion"] = (
                    fecha_creacion.strftime("%d/%m/%Y %H:%M")
                    if hasattr(fecha_creacion, "strftime")
                    else str(fecha_creacion)
                )

            # ---------------------------------------------
            # FORMATEAR FECHA DE ACTUALIZACIÓN
            # ---------------------------------------------

            fecha_actualizacion = registro.get(
                "fecha_actualizacion"
            )

            if fecha_actualizacion:

                registro["fecha_actualizacion"] = (
                    fecha_actualizacion.strftime("%d/%m/%Y %H:%M")
                    if hasattr(fecha_actualizacion, "strftime")
                    else str(fecha_actualizacion)
                )

            resultados.append(registro)

        return resultados
