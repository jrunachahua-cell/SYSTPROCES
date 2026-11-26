"""
=========================================================
SERVICE DEL MÓDULO TARJETA TUC
=========================================================
"""
from io import BytesIO
from decimal import Decimal, InvalidOperation
from openpyxl import load_workbook

from fastapi import HTTPException
from sqlalchemy.exc import IntegrityError

from app.repositories.Principal.tarjeta_tuc_repository import (
    TarjetaTUCRepository,
)
from app.repositories.Principal.empresa_repository import (
    EmpresaRepository,
)
from app.repositories.Secundario.tipo_servicio_repository import (
    TipoServicioRepository,
)
from app.repositories.Secundario.condicion_tarjeta_repository import (
    CondicionTarjetaRepository,
)
from app.repositories.Secundario.tipo_error_impresion_repository import (
    TipoErrorImpresionRepository,
)


class TarjetaTUCService:

    # =====================================================
    # MENSAJE DE DUPLICADO
    # =====================================================

    @staticmethod
    def _es_error_duplicado_sql_server(error: IntegrityError) -> bool:
        mensaje = str(error).lower()
        return (
            "2601" in mensaje
            or "2627" in mensaje
            or "uq_tarjetatuc_serie_servicio" in mensaje
        )

    @staticmethod
    def _lanzar_error_integridad(error: IntegrityError, serie: int) -> None:
        """
        Convierte el duplicado de la serie en un HTTP 409.
        Otros errores de integridad se propagan para no ocultar
        problemas distintos al duplicado.
        """
        if TarjetaTUCService._es_error_duplicado_sql_server(error):
            raise HTTPException(
                status_code=409,
                detail=(
                    f"No se puede registrar la serie {serie}: "
                    "ya existe una tarjeta TUC con esa serie para "
                    "el tipo de servicio seleccionado. "
                    "La serie puede reutilizarse en otro tipo de servicio, "
                    "pero no repetirse dentro del mismo tipo."
                ),
            ) from error

        raise error

    # =====================================================
    # LISTAR
    # =====================================================

    @staticmethod
    def listar():
        return TarjetaTUCRepository.obtener_todos()

    # =====================================================
    # OBTENER POR ID
    # =====================================================

    @staticmethod
    def obtener_por_id(id_tarjeta_tuc: int):
        tarjeta = TarjetaTUCRepository.obtener_por_id(id_tarjeta_tuc)

        if not tarjeta:
            raise HTTPException(
                status_code=404,
                detail="La tarjeta TUC no existe.",
            )

        return tarjeta

    # =====================================================
    # VALIDAR EMPRESA
    # =====================================================

    @staticmethod
    def validar_empresa(id_empresa: int):
        empresa = EmpresaRepository.obtener_por_id(id_empresa)

        if not empresa:
            raise HTTPException(
                status_code=404,
                detail="La empresa seleccionada no existe.",
            )
        return empresa

    # =====================================================
    # VALIDAR TIPO DE SERVICIO
    # =====================================================

    @staticmethod
    def validar_tipo_servicio(id_tipo_servicio: int):
        tipos = TipoServicioRepository.listar()

        existe = any(
            item["id_tipo_servicio"] == id_tipo_servicio
            for item in tipos
        )

        if not existe:
            raise HTTPException(
                status_code=400,
                detail="El tipo de servicio no existe o está inactivo.",
            )

    # =====================================================
    # VALIDAR CONDICIÓN DE TARJETA
    # =====================================================

    @staticmethod
    def validar_condicion_tarjeta(id_condicion_tarjeta: int):
        condiciones = CondicionTarjetaRepository.listar()

        existe = any(
            item["id_condicion_tarjeta"] == id_condicion_tarjeta
            for item in condiciones
        )

        if not existe:
            raise HTTPException(
                status_code=400,
                detail="La condición de tarjeta no existe o está inactiva.",
            )

    # =====================================================
    # VALIDAR ERROR DE IMPRESIÓN SEGÚN CONDICIÓN
    # =====================================================

    @staticmethod
    def validar_tipo_error_impresion(
        id_condicion_tarjeta: int,
        id_tipo_error_impresion,
    ):
        condiciones = CondicionTarjetaRepository.listar()

        condicion = next(
            (
                item
                for item in condiciones
                if item["id_condicion_tarjeta"] == id_condicion_tarjeta
            ),
            None,
        )

        if not condicion:
            raise HTTPException(
                status_code=400,
                detail="La condición de tarjeta no existe o está inactiva.",
            )

        nombre_condicion = condicion["nombre"].strip().lower()

        if nombre_condicion == "error de impresión":
            if id_tipo_error_impresion is None:
                raise HTTPException(
                    status_code=400,
                    detail="Debe seleccionar el tipo de error de impresión.",
                )

        elif nombre_condicion == "devuelta por baja":
            if id_tipo_error_impresion is not None:
                raise HTTPException(
                    status_code=400,
                    detail=(
                        "La condición 'Devuelto por Baja' no permite "
                        "seleccionar un tipo de error de impresión."
                    ),
                )

        if id_tipo_error_impresion is None:
            return

        errores = TipoErrorImpresionRepository.listar()

        existe = any(
            item["id_tipo_error_impresion"] == id_tipo_error_impresion
            for item in errores
        )

        if not existe:
            raise HTTPException(
                status_code=400,
                detail=(
                    "El tipo de error de impresión no existe o está inactivo."
                ),
            )

    # =====================================================
    # OBTENER CONDICIÓN
    # =====================================================

    @staticmethod
    def _obtener_condicion(id_condicion_tarjeta: int):
        condiciones = CondicionTarjetaRepository.listar()
        return next(
            (
                item
                for item in condiciones
                if item["id_condicion_tarjeta"] == id_condicion_tarjeta
            ),
            None,
        )

    @staticmethod
    def _determinar_error_impresion(
        id_condicion_tarjeta: int,
        id_tipo_error_impresion,
    ):
        condicion = TarjetaTUCService._obtener_condicion(
            id_condicion_tarjeta
        )

        if (
            condicion
            and condicion["nombre"].strip().lower() == "devuelta por baja"
        ):
            return None

        return id_tipo_error_impresion

    # =====================================================
    # CREAR
    # =====================================================

    @staticmethod
    def crear(datos):
        placa = datos.placa.strip().upper()

        # Validar relaciones.
        TarjetaTUCService.validar_empresa(datos.id_empresa)
        TarjetaTUCService.validar_tipo_servicio(datos.id_tipo_servicio)
        TarjetaTUCService.validar_condicion_tarjeta(
            datos.id_condicion_tarjeta
        )
        TarjetaTUCService.validar_tipo_error_impresion(
            datos.id_condicion_tarjeta,
            datos.id_tipo_error_impresion,
        )

        id_tipo_error_impresion = (
            TarjetaTUCService._determinar_error_impresion(
                datos.id_condicion_tarjeta,
                datos.id_tipo_error_impresion,
            )
        )

        # La restricción UNIQUE de SQL Server es la validación definitiva
        # de la combinación (Serie, IdTipoServicio). Se captura aquí para
        # devolver al frontend un HTTP 409 con un mensaje entendible.
        try:
            id_tarjeta = TarjetaTUCRepository.crear(
                serie=datos.serie,
                placa=placa,
                id_empresa=datos.id_empresa,
                id_tipo_servicio=datos.id_tipo_servicio,
                id_condicion_tarjeta=datos.id_condicion_tarjeta,
                id_tipo_error_impresion=id_tipo_error_impresion,
            )
        except IntegrityError as error:
            TarjetaTUCService._lanzar_error_integridad(error, datos.serie)

        return TarjetaTUCRepository.obtener_por_id(id_tarjeta)

    # =====================================================
    # ACTUALIZAR
    # =====================================================

    @staticmethod
    def actualizar(id_tarjeta_tuc: int, datos):
        tarjeta = TarjetaTUCRepository.obtener_por_id(id_tarjeta_tuc)

        if not tarjeta:
            raise HTTPException(
                status_code=404,
                detail="La tarjeta TUC no existe.",
            )

        datos_actualizar = datos.model_dump(exclude_unset=True)

        if not datos_actualizar:
            raise HTTPException(
                status_code=400,
                detail="No se enviaron datos para actualizar.",
            )

        if "placa" in datos_actualizar and datos_actualizar["placa"] is not None:
            datos_actualizar["placa"] = (
                datos_actualizar["placa"].strip().upper()
            )

        # Obtener los valores finales combinando datos nuevos y actuales.
        serie = datos_actualizar.get("serie", tarjeta["serie"])
        placa = datos_actualizar.get("placa", tarjeta["placa"])
        id_empresa = datos_actualizar.get(
            "id_empresa", tarjeta["id_empresa"]
        )
        id_tipo_servicio = datos_actualizar.get(
            "id_tipo_servicio", tarjeta["id_tipo_servicio"]
        )
        id_condicion_tarjeta = datos_actualizar.get(
            "id_condicion_tarjeta", tarjeta["id_condicion_tarjeta"]
        )
        id_tipo_error_impresion = datos_actualizar.get(
            "id_tipo_error_impresion",
            tarjeta["id_tipo_error_impresion"],
        )

        # Validar relaciones usando los valores finales.
        TarjetaTUCService.validar_empresa(id_empresa)
        TarjetaTUCService.validar_tipo_servicio(id_tipo_servicio)
        TarjetaTUCService.validar_condicion_tarjeta(id_condicion_tarjeta)
        TarjetaTUCService.validar_tipo_error_impresion(
            id_condicion_tarjeta,
            id_tipo_error_impresion,
        )

        id_tipo_error_impresion = (
            TarjetaTUCService._determinar_error_impresion(
                id_condicion_tarjeta,
                id_tipo_error_impresion,
            )
        )
        datos_actualizar["id_tipo_error_impresion"] = (
            id_tipo_error_impresion
        )
        try:
            actualizado = TarjetaTUCRepository.actualizar(
                id_tarjeta_tuc,
                datos_actualizar,
            )
        except IntegrityError as error:
            TarjetaTUCService._lanzar_error_integridad(error, serie)

        if not actualizado:
            raise HTTPException(
                status_code=400,
                detail="No se pudo actualizar la tarjeta TUC.",
            )

        return TarjetaTUCRepository.obtener_por_id(id_tarjeta_tuc)
     # =====================================================
    # NORMALIZAR TEXTO
    # =====================================================

    @staticmethod
    def _texto_excel(valor):
        if valor is None:
            return None

        texto = str(valor).strip()

        if not texto or texto.upper() == "NINGUNO":
            return None

        return texto

    # =====================================================
    # NORMALIZAR SERIE
    # =====================================================

    @staticmethod
    def _normalizar_serie(valor):
        if valor is None or isinstance(valor, bool):
            raise ValueError("La serie es obligatoria.")

        try:
            numero = Decimal(str(valor).strip())
        except (InvalidOperation, ValueError):
            raise ValueError("La serie debe ser numérica.")

        if not numero.is_finite() or numero != numero.to_integral_value():
            raise ValueError("La serie debe ser un número entero.")

        serie = int(numero)

        if serie < 0:
            raise ValueError("La serie no puede ser negativa.")

        return serie

    # =====================================================
    # IMPORTAR EXCEL
    # =====================================================

    @classmethod
    def importar_excel(cls, contenido: bytes):

        wb = load_workbook(
            filename=BytesIO(contenido),
            read_only=True,
            data_only=True,
        )

        ws = wb.active

        try:
            filas = ws.iter_rows(values_only=True)
            encabezados_originales = next(filas, None)

            if not encabezados_originales:
                raise ValueError("El Excel no contiene encabezados.")

            # Se ignoran espacios, mayúsculas y tildes.
            import unicodedata

            def normalizar_encabezado(valor):
                texto = str(valor or "").strip().upper()
                texto = unicodedata.normalize("NFKD", texto)
                return "".join(
                    c for c in texto
                    if not unicodedata.combining(c)
                ).replace(" ", "").replace("_", "")

            encabezados = [
                normalizar_encabezado(v)
                for v in encabezados_originales
            ]

            alias = {
                "SERIE": "serie",
                "PLACA": "placa",
                "EMPRESA": "empresa",
                "TIPODESERVICIO": "tipo_servicio",
                "CONDICIONDETARJETA": "condicion_tarjeta",
                "TIPOERRORDEIMPRESION": "error_impresion",
            }

            posiciones = {}

            for indice, encabezado in enumerate(encabezados):
                campo = alias.get(encabezado)
                if campo:
                    posiciones.setdefault(campo, indice)

            # Empresa puede venir en una sola columna o en dos.
            requeridos = [
                "serie",
                "placa",
                "tipo_servicio",
                "condicion_tarjeta",
            ]

            faltantes = [
                campo for campo in requeridos
                if campo not in posiciones
            ]

            if (
                "empresa" not in posiciones
                and "ruc" not in posiciones
                and "razon_social" not in posiciones
            ):
                faltantes.append("empresa (RUC o razón social)")

            if faltantes:
                raise ValueError(
                    "Faltan columnas obligatorias: "
                    + ", ".join(faltantes)
                )
            total = 0
            insertados = 0
            duplicados = 0
            errores = 0
            resultados = []
            series_excel = set()

            def valor_de(fila, campo):
                indice = posiciones.get(campo)
                if indice is None or indice >= len(fila):
                    return None
                return fila[indice]

            for numero_fila, fila in enumerate(filas, start=2):

                if not fila or all(v is None for v in fila):
                    continue

                total += 1

                serie = None
                placa = None
                tipo_error_fila = None

                try:
                    serie = cls._normalizar_serie(
                        valor_de(fila, "serie")
                    )

                    placa = cls._texto_excel(
                        valor_de(fila, "placa")
                    )

                    if not placa:
                        raise ValueError("La placa es obligatoria.")

                    placa = placa.upper()

                    ruc = cls._texto_excel(valor_de(fila, "ruc"))
                    razon_social = cls._texto_excel(
                        valor_de(fila, "razon_social")
                    )
                    empresa = cls._texto_excel(
                        valor_de(fila, "empresa")
                    )

                    # Si hay columna Empresa, su valor puede ser
                    # un RUC o una razón social.
                    if empresa:
                        if empresa.isdigit():
                            if ruc and ruc != empresa:
                                raise ValueError(
                                    "Los valores de empresa y RUC "
                                    "no coinciden."
                                )
                            ruc = empresa
                        else:
                            if razon_social and (
                                razon_social.casefold()
                                != empresa.casefold()
                            ):
                                raise ValueError(
                                    "Los nombres de empresa no coinciden."
                                )
                            razon_social = empresa

                    empresa_por_ruc = None
                    empresa_por_nombre = None

                    if ruc:
                        empresa_por_ruc = (
                            TarjetaTUCRepository
                            .obtener_empresa_por_ruc(ruc)
                        )

                    if razon_social:
                        empresa_por_nombre = (
                            TarjetaTUCRepository
                            .obtener_empresa_por_nombre(razon_social)
                        )

                    if ruc and not ruc.isdigit():
                        raise ValueError("El RUC debe ser numérico.")

                    if ruc and len(ruc) != 11:
                        raise ValueError("El RUC debe tener 11 dígitos.")

                    if ruc and not empresa_por_ruc:
                        raise ValueError(
                            f"No existe la empresa con RUC {ruc}.")

                    if razon_social and not empresa_por_nombre:
                        raise ValueError(
                            f"No existe la empresa '{razon_social}'."
                        )

                    if empresa_por_ruc and empresa_por_nombre:
                        if (
                            empresa_por_ruc["id_empresa"]
                            != empresa_por_nombre["id_empresa"]
                        ):
                            raise ValueError(
                                "El RUC y la razón social corresponden "
                                "a empresas diferentes."
                            )

                    empresa_db = empresa_por_ruc or empresa_por_nombre

                    if not empresa_db:
                        raise ValueError(
                            "Debe indicar el RUC o la razón social."
                        )

                    nombre_servicio = cls._texto_excel(
                        valor_de(fila, "tipo_servicio")
                    )
                    nombre_condicion = cls._texto_excel(
                        valor_de(fila, "condicion_tarjeta")
                    )
                    nombre_error = cls._texto_excel(
                        valor_de(fila, "error_impresion")
                    )

                    if not nombre_servicio:
                        raise ValueError("Falta el tipo de servicio.")

                    if not nombre_condicion:
                        raise ValueError("Falta la condición de tarjeta.")

                    servicio = (
                        TarjetaTUCRepository
                        .obtener_tipo_servicio_por_nombre(nombre_servicio)
                    )

                    if not servicio:
                        raise ValueError(
                            f"Tipo de servicio no encontrado: "
                            f"'{nombre_servicio}'."
                        )

                    condicion = (
                        TarjetaTUCRepository
                        .obtener_condicion_tarjeta_por_nombre(
                            nombre_condicion
                        )
                    )

                    if not condicion:
                        raise ValueError(
                            f"Condición de tarjeta no encontrada: "
                            f"'{nombre_condicion}'."
                        )

                    error_impresion = None

                    if nombre_error:
                        error_impresion = (
                            TarjetaTUCRepository
                            .obtener_error_impresion_por_nombre(
                                nombre_error
                            )
                        )

                        if not error_impresion:
                            raise ValueError(
                                f"Tipo de error de impresión no encontrado: "
                                f"'{nombre_error}'."
                            )

                    id_empresa = empresa_db["id_empresa"]
                    id_servicio = servicio["id_tipo_servicio"]

                    clave_serie = (serie, id_servicio)
                    clave_placa = (placa, id_servicio)

                    # -------------------------------------
                    # DUPLICADO DENTRO DEL EXCEL
                    # -------------------------------------

                    clave_serie = (serie, id_servicio)

                    if clave_serie in series_excel:
                        tipo_error_fila = "DUPLICADO"

                        raise ValueError(
                            f"La serie {serie} ya está registrada en el Excel "
                            f"para el tipo de servicio '{nombre_servicio}'."
                        )

                    # -------------------------------------
                    # DUPLICADO EN SQL SERVER
                    # -------------------------------------

                    existente = (
                        TarjetaTUCRepository.buscar_duplicado_importacion(
                            serie,
                            placa,
                            id_servicio,
                        )
                    )

                    if existente:
                        raise ValueError(
                            "Ya existe una tarjeta con la misma serie, "
                            "placa y tipo de servicio."
                        )

                    try:
                        id_tarjeta = (
                            TarjetaTUCRepository.crear_importacion({
                                "serie": serie,
                                "placa": placa,
                                "id_empresa": id_empresa,
                                "id_tipo_servicio": id_servicio,
                                "id_condicion_tarjeta": (
                                    condicion["id_condicion_tarjeta"]
                                ),
                                "id_tipo_error_impresion": (
                                    error_impresion[
                                        "id_tipo_error_impresion"
                                    ]
                                    if error_impresion else None
                                ),
                            })
                        )

                    except IntegrityError as exc:
                        if cls._es_error_duplicado_sql_server(exc):
                            tipo_error_fila = "DUPLICADO"

                            raise ValueError(
                                f"SQL Server detectó un duplicado "
                                f"al guardar la serie {serie} y la "
                                f"placa {placa} para el servicio "
                                f"'{nombre_servicio}'."
                            ) from exc

                        raise

                    # Registrar las claves únicamente tras insertar.
                    series_excel.add((serie, id_servicio))
                    insertados += 1

                except Exception as exc:
                    mensaje_error = str(exc)

                    if tipo_error_fila == "DUPLICADO":
                        duplicados += 1
                        tipo_resultado = "DUPLICADO"
                    else:
                        errores += 1
                        tipo_resultado = "ERROR"

                    resultados.append({
                        "fila": numero_fila,
                        "serie": serie,
                        "placa": placa,
                        "id_tarjeta_tuc": None,
                        "insertado": False,
                        "error": mensaje_error,
                        "tipo": tipo_resultado,
                    })

            return {
                "total": total,
                "procesados": total,
                "insertados": insertados,
                "duplicados": duplicados,
                "errores": errores,
                "resultados": resultados,
            }

        finally:
            wb.close()
