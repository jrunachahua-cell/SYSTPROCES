"""
=========================================================

SERVICE DEL MÓDULO CÓDIGO EMPRESA

Responsabilidad:

- Contener la lógica de negocio.
- Validar reglas antes de acceder a datos.
- Llamar al Repository.
- Preparar la respuesta para la API.

=========================================================
"""
from io import BytesIO

from fastapi import HTTPException, UploadFile
from openpyxl import load_workbook

from app.repositories.Secundario.tipo_servicio_repository import (
    TipoServicioRepository
)
from sqlalchemy.exc import IntegrityError

from app.repositories.Principal.codigo_empresa_repository import (
    CodigoEmpresaRepository
)


class CodigoEmpresaService:

    # =====================================================
    # LISTAR
    # =====================================================

    @staticmethod
    def listar():

        return CodigoEmpresaRepository.listar()

    # =====================================================
    # OBTENER POR ID
    # =====================================================

    @staticmethod
    def obtener_por_id(id_codigo_empresa):

        codigo = CodigoEmpresaRepository.obtener_por_id(
            id_codigo_empresa
        )

        if not codigo:

            raise HTTPException(
                status_code=404,
                detail="Código de empresa no encontrado."
            )

        return codigo

    # =====================================================
    # CONSULTAR CÓDIGOS REGISTRALES PARA EL ASISTENTE
    # =====================================================

    @staticmethod
    def consultar_por_empresa(id_empresa):

        registros = (
            CodigoEmpresaRepository.consultar_por_empresa(
                id_empresa
            )
        )

        if not registros:

            return {
                "tiene_codigos": False,
                "codigos": [],
                "estado_empresa": None
            }

        codigos = []

        for registro in registros:

            codigos.append({

                "nuevo_codigo": registro["nuevo_codigo"],

                "codigo_anterior": registro["codigo_anterior"],

                "tipo_servicio": registro["tipo_servicio"],

                "condicion": registro["condicion"],

                "observacion": registro["observacion"]

            })

        estado_empresa = bool(
            registros[0]["estado_empresa"]
        )

        return {

            "tiene_codigos": True,

            "empresa": {
                "ruc": registros[0]["ruc"],
                "razon_social": registros[0]["razon_social"]
            },

            "codigos": codigos,

            "estado_empresa": (
                "ACTIVA"
                if estado_empresa
                else "INACTIVA"
            )
        }

    # =====================================================
    # CREAR
    # =====================================================

    @staticmethod
    def crear(datos):

        # -------------------------------------------------
        # VALIDAR CÓDIGO REPETIDO
        # -------------------------------------------------

        codigo_existente = (
            CodigoEmpresaRepository.obtener_por_nuevo_codigo(
                datos.nuevo_codigo
            )
        )

        if codigo_existente:

            raise HTTPException(
                status_code=400,
                detail=(
                    "El código de empresa "
                    "ya existe."
                )
            )

        # -------------------------------------------------
        # VALIDAR EMPRESA + TIPO DE SERVICIO
        # -------------------------------------------------

        existe_servicio = (
            CodigoEmpresaRepository
            .existe_empresa_tipo_servicio(
                datos.id_empresa,
                datos.id_tipo_servicio
            )
        )

        if existe_servicio:

            raise HTTPException(
                status_code=400,
                detail=(
                    "La empresa ya tiene "
                    "registrado ese tipo de servicio."
                )
            )
        # -------------------------------------------------
        # CALCULAR ESTADO AUTOMÁTICAMENTE
        # -------------------------------------------------

        condicion_vigente = (
            CodigoEmpresaRepository
            .condicion_es_vigente(
                datos.id_condicion
            )
        )

        estado = condicion_vigente

        # -------------------------------------------------
        # PREPARAR DATOS
        # -------------------------------------------------

        datos_insertar = {

            "id_empresa":
                datos.id_empresa,

            "nuevo_codigo":
                datos.nuevo_codigo,

            "codigo_anterior":
                datos.codigo_anterior,

            "observacion":
                datos.observacion,

            "id_tipo_servicio":
                datos.id_tipo_servicio,

            "id_condicion":
                datos.id_condicion,

            "estado":
                estado

        }

        # -------------------------------------------------
        # CREAR
        # -------------------------------------------------

        try:

            id_codigo_empresa = (
                CodigoEmpresaRepository.crear(
                    datos_insertar
                )
            )

        except IntegrityError as error:

            mensaje = str(error.orig)

            if "UQ_CodigoEmpresa_NuevoCodigo" in mensaje:

                raise HTTPException(
                    status_code=400,
                    detail=(
                        "El código de empresa "
                        "ya existe."
                    )
                )

            if "UX_CodigoEmpresa_CodigoAnterior" in mensaje:

                raise HTTPException(
                    status_code=400,
                    detail=(
                        "El código anterior "
                        "ya existe."
                    )
                )

            raise HTTPException(
                status_code=400,
                detail=(
                    "No se pudo registrar "
                    "el código de empresa."
                )
            )

        # -------------------------------------------------
        # OBTENER REGISTRO CREADO
        # -------------------------------------------------
        codigo_creado = (
            CodigoEmpresaRepository.obtener_por_id(
                id_codigo_empresa
            )
        )

        if not codigo_creado:

            raise HTTPException(
                status_code=500,
                detail=(
                    "El código fue registrado, "
                    "pero no se pudo recuperar "
                    "la información."
                )
            )

        # -------------------------------------------------
        # ACTUALIZAR ESTADO DE LA EMPRESA
        # -------------------------------------------------

        CodigoEmpresaRepository.actualizar_estado_empresa(
            datos.id_empresa
        )

        return codigo_creado
    # =====================================================
    # ACTUALIZAR
    # =====================================================

    @staticmethod
    def actualizar(
        id_codigo_empresa,
        datos
    ):

        # -------------------------------------------------
        # VERIFICAR EXISTENCIA
        # -------------------------------------------------

        codigo_actual = (
            CodigoEmpresaRepository.obtener_por_id(
                id_codigo_empresa
            )
        )
        empresa_anterior = codigo_actual["id_empresa"]
        if not codigo_actual:

            raise HTTPException(
                status_code=404,
                detail="Código de empresa no encontrado."
            )

        datos_actualizar = datos.model_dump(
            exclude_unset=True
        )

        # -------------------------------------------------
        # VALIDAR NUEVO CÓDIGO
        # -------------------------------------------------

        if "nuevo_codigo" in datos_actualizar:

            nuevo_codigo = (
                datos_actualizar["nuevo_codigo"]
            )

            codigo_existente = (
                CodigoEmpresaRepository
                .obtener_por_nuevo_codigo(
                    nuevo_codigo
                )
            )

            if (
                codigo_existente
                and codigo_existente[
                    "id_codigo_empresa"
                ] != id_codigo_empresa
            ):

                raise HTTPException(
                    status_code=400,
                    detail=(
                        "El código de empresa "
                        "ya existe."
                    )
                )

        # -------------------------------------------------
        # VALIDAR EMPRESA + TIPO DE SERVICIO
        # -------------------------------------------------

        id_empresa = datos_actualizar.get(
            "id_empresa",
            codigo_actual["id_empresa"]
        )

        id_tipo_servicio = datos_actualizar.get(
            "id_tipo_servicio",
            codigo_actual["id_tipo_servicio"]
        )
        # -------------------------------------------------
        # CALCULAR ESTADO SEGÚN CONDICIÓN
        # -------------------------------------------------

        if "id_condicion" in datos_actualizar:

            id_condicion = datos_actualizar[
                "id_condicion"
            ]

            condicion_vigente = (
                CodigoEmpresaRepository
                .condicion_es_vigente(
                    id_condicion
                )
            )

            datos_actualizar["estado"] = (
                condicion_vigente
            )

        if (
            CodigoEmpresaRepository
            .existe_empresa_tipo_servicio(
                id_empresa,
                id_tipo_servicio,
                id_codigo_empresa
            )
        ):

            raise HTTPException(
                status_code=400,
                detail=(
                    "La empresa ya tiene "
                    "registrado ese tipo de servicio."
                )
            )

        # -------------------------------------------------
        # ACTUALIZAR
        # -------------------------------------------------

        try:

            actualizado = (
                CodigoEmpresaRepository.actualizar(
                    id_codigo_empresa,
                    datos_actualizar
                )
            )

        except IntegrityError:

            raise HTTPException(
                status_code=400,
                detail=(
                    "No se pudo actualizar "
                    "el código de empresa."
                )
            )

        if not actualizado:

            raise HTTPException(
                status_code=400,
                detail=(
                    "No se realizaron cambios."
                )
            )
        # -------------------------------------------------
        # ACTUALIZAR ESTADO DE LA EMPRESA
        # -------------------------------------------------

        CodigoEmpresaRepository.actualizar_estado_empresa(
            id_empresa
        )

        # -------------------------------------------------
        # SI CAMBIÓ DE EMPRESA,
        # ACTUALIZAR TAMBIÉN LA ANTERIOR
        # -------------------------------------------------

        if empresa_anterior != id_empresa:

            CodigoEmpresaRepository.actualizar_estado_empresa(
                empresa_anterior
            )
        return {
            "mensaje":
                "Código de empresa actualizado correctamente."
        }

    # =====================================================
    # NORMALIZAR VALORES DEL EXCEL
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

        return (
            str(valor or "")
            .strip()
            .upper()
            .replace(" ", "")
            .replace("_", "")
        )

    @staticmethod
    def _normalizar_ruc(valor):

        if valor is None:
            return None

        # Excel puede entregar un RUC numérico como 20123456789.0
        if isinstance(valor, float) and valor.is_integer():
            valor = int(valor)

        ruc = str(valor).strip()

        if not ruc:
            return None

        if not ruc.isdigit() or len(ruc) != 11:
            raise ValueError(
                "El RUC debe contener exactamente 11 dígitos."
            )

        return ruc

    # =====================================================
    # IMPORTACIÓN MASIVA DESDE EXCEL
    # =====================================================

    @staticmethod
    def importar_excel(archivo: UploadFile):

        # -------------------------------------------------
        # 1. VALIDAR ARCHIVO
        # -------------------------------------------------

        nombre_archivo = (archivo.filename or "").lower()

        if not nombre_archivo.endswith((".xlsx", ".xlsm")):
            raise HTTPException(
                status_code=400,
                detail="El archivo debe tener formato .xlsx o .xlsm."
            )

        try:
            contenido = archivo.file.read()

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

        # -------------------------------------------------
        # 2. VALIDAR HOJA
        # -------------------------------------------------

        if "CodigoEmpresa" not in workbook.sheetnames:
            workbook.close()

            raise HTTPException(
                status_code=400,
                detail=(
                    "El Excel debe contener una hoja llamada "
                    "'CodigoEmpresa'."
                )
            )

        hoja = workbook["CodigoEmpresa"]

        # -------------------------------------------------
        # 3. LEER ENCABEZADOS
        # -------------------------------------------------

        encabezados = {}

        # Leer directamente la primera fila, sin depender
        # de hoja.max_column.

        primera_fila = next(
            hoja.iter_rows(
                min_row=1,
                max_row=1,
                values_only=True
            ),
            None
        )

        if (
            primera_fila is None
            or not any(
                valor is not None
                and str(valor).strip()
                for valor in primera_fila
            )
        ):
            workbook.close()

            raise HTTPException(
                status_code=400,
                detail=(
                    "La hoja 'CodigoEmpresa' está vacía "
                    "o no contiene encabezados en la primera fila."
                )
            )

        for columna, nombre in enumerate(
            primera_fila,
            start=1
        ):

            if nombre is not None:

                nombre_normalizado = (
                    CodigoEmpresaService._normalizar_encabezado(
                        nombre
                    )
                )

                if nombre_normalizado:
                    encabezados[nombre_normalizado] = columna

        columnas_requeridas = [
            "NUEVOCODIGO",
            "CODIGOANTERIOR",
            "OBSERVACION",
            "TIPOSERVICIO",
            "CONDICION"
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
                    "mensaje": "Faltan columnas obligatorias en el Excel.",
                    "columnas_faltantes": faltantes,
                    "columnas_esperadas": [
                        "RUC (opcional)",
                        "NombreEmpresa (opcional)",
                        "NuevoCodigo",
                        "CodigoAnterior",
                        "Observacion",
                        "TipoServicio",
                        "Condicion"
                    ]
                }
            )

        # -------------------------------------------------
        # 4. CARGAR CATÁLOGOS ACTIVOS
        # -------------------------------------------------

        # TipoServicioRepository.listar() devuelve únicamente
        # tipos activos, según el repository que compartiste.

        tipos_servicio = TipoServicioRepository.listar()

        tipos_por_nombre = {
            str(tipo["nombre"]).strip().casefold(): int(
                tipo["id_tipo_servicio"]
            )
            for tipo in tipos_servicio
        }

        # Evita consultar el mismo nombre de condición en cada fila.
        condiciones_cache = {}

        # -------------------------------------------------
        # 5. PREPARAR RESULTADOS
        # -------------------------------------------------

        registros_validos = []
        errores = []

        codigos_archivo = set()
        combinaciones_archivo = set()

        total_filas = 0

        def obtener_valor(fila, nombre):
            columna = encabezados.get(nombre)

            if columna is None:
                return None

            return hoja.cell(
                row=fila,
                column=columna
            ).value

        # -------------------------------------------------
        # 6. VALIDAR FILA POR FILA
        # -------------------------------------------------

        try:
            for numero_fila, valores_fila in enumerate(
                hoja.iter_rows(
                    min_row=2,
                    values_only=True
                ),
                start=2
            ):

                # Ignorar filas completamente vacías.
                if all(
                    valor is None or str(valor).strip() == ""
                    for valor in valores_fila
                ):
                    continue

                total_filas += 1

                ruc = None
                nuevo_codigo = None

                try:

                    # -------------------------------------
                    # NORMALIZAR DATOS
                    # -------------------------------------

                    ruc = CodigoEmpresaService._normalizar_ruc(
                        obtener_valor(numero_fila, "RUC")
                    )
                    nombre_empresa = CodigoEmpresaService._normalizar_excel(
                        obtener_valor(numero_fila, "NOMBREEMPRESA")
                    )
                    nuevo_codigo = CodigoEmpresaService._normalizar_excel(
                        obtener_valor(numero_fila, "NUEVOCODIGO")
                    )

                    codigo_anterior = (
                        CodigoEmpresaService._normalizar_excel(
                            obtener_valor(
                                numero_fila,
                                "CODIGOANTERIOR"
                            )
                        )
                    )

                    observacion = (
                        CodigoEmpresaService._normalizar_excel(
                            obtener_valor(
                                numero_fila,
                                "OBSERVACION"
                            )
                        )
                    )

                    nombre_tipo = (
                        CodigoEmpresaService._normalizar_excel(
                            obtener_valor(
                                numero_fila,
                                "TIPOSERVICIO"
                            )
                        )
                    )

                    nombre_condicion = (
                        CodigoEmpresaService._normalizar_excel(
                            obtener_valor(
                                numero_fila,
                                "CONDICION"
                            )
                        )
                    )

                    # -------------------------------------
                    # VALIDAR IDENTIFICADORES DE EMPRESA
                    # -------------------------------------

                    if not ruc and not nombre_empresa:
                        raise ValueError(
                            "Debes indicar el RUC o el nombre de la empresa."
                        )

                    # -------------------------------------
                    # BUSCAR EMPRESA POR RUC O NOMBRE
                    # -------------------------------------

                    empresa_por_ruc = None
                    empresa_por_nombre = None

                    if ruc:
                        empresa_por_ruc = (
                            CodigoEmpresaRepository.obtener_empresa_por_ruc(
                                ruc)
                        )

                        if not empresa_por_ruc:
                            raise ValueError(
                                f"No existe una empresa registrada con RUC {ruc}."
                            )

                    if nombre_empresa:
                        empresa_por_nombre = (
                            CodigoEmpresaRepository.obtener_empresa_por_nombre(
                                nombre_empresa
                            )
                        )

                        if not empresa_por_nombre:
                            raise ValueError(
                                f"No se encontró una empresa con el nombre "
                                f"'{nombre_empresa}'."
                            )

                    # -------------------------------------
                    # DETERMINAR LA EMPRESA DEFINITIVA
                    # -------------------------------------

                    if empresa_por_ruc and empresa_por_nombre:

                        if (
                            int(empresa_por_ruc["id_empresa"])
                            != int(empresa_por_nombre["id_empresa"])
                        ):
                            raise ValueError(
                                "El RUC y el nombre corresponden a empresas "
                                "diferentes. Corrige los datos."
                            )

                        empresa = empresa_por_ruc

                    elif empresa_por_ruc:
                        empresa = empresa_por_ruc

                    else:
                        empresa = empresa_por_nombre

                    # -------------------------------------
                    # OBTENER ID Y RUC REAL DE LA EMPRESA
                    # -------------------------------------

                    id_empresa = int(empresa["id_empresa"])

                    ruc_real = empresa.get("ruc")

                    ruc = (
                        str(ruc_real).strip()
                        if ruc_real is not None
                        else None
                    )

                    # -------------------------------------
                    # VALIDAR CAMPOS OBLIGATORIOS
                    # -------------------------------------

                    if not nuevo_codigo:
                        raise ValueError(
                            "NuevoCodigo es obligatorio."
                        )

                    if len(nuevo_codigo) > 50:
                        raise ValueError(
                            "NuevoCodigo no puede superar 50 caracteres."
                        )

                    if codigo_anterior and len(codigo_anterior) > 50:
                        raise ValueError(
                            "CodigoAnterior no puede superar 50 caracteres."
                        )

                    if not nombre_tipo:
                        raise ValueError(
                            "TipoServicio es obligatorio."
                        )

                    if not nombre_condicion:
                        raise ValueError(
                            "Condicion es obligatoria."
                        )

                    # -------------------------------------
                    # VALIDAR CÓDIGO REPETIDO EN EL EXCEL
                    # -------------------------------------

                    clave_codigo = nuevo_codigo.casefold()

                    if clave_codigo in codigos_archivo:
                        raise ValueError(
                            f"El código '{nuevo_codigo}' está "
                            "repetido dentro del archivo Excel."
                        )
                    # -------------------------------------
                    # IDENTIFICAR EMPRESA POR RUC O NOMBRE
                    # -------------------------------------

                    nombre_empresa = CodigoEmpresaService._normalizar_excel(
                        obtener_valor(numero_fila, "NOMBREEMPRESA")
                    )

                    if not ruc and not nombre_empresa:
                        raise ValueError(
                            "Debes indicar el RUC o el nombre de la empresa."
                        )

                    empresa_por_ruc = None
                    empresa_por_nombre = None

                    # Buscar por RUC cuando se haya proporcionado.
                    if ruc:
                        empresa_por_ruc = (
                            CodigoEmpresaRepository.obtener_empresa_por_ruc(
                                ruc)
                        )

                        if not empresa_por_ruc:
                            raise ValueError(
                                f"No existe una empresa registrada con RUC {ruc}."
                            )

                    # Buscar por nombre cuando se haya proporcionado.
                    if nombre_empresa:
                        empresa_por_nombre = (
                            CodigoEmpresaRepository.obtener_empresa_por_nombre(
                                nombre_empresa
                            )
                        )

                        if not empresa_por_nombre:
                            raise ValueError(
                                f"El nombre '{nombre_empresa}' no coincide "
                                "exactamente con una empresa registrada. "
                                "Verifica el nombre o utiliza el RUC."
                            )

                    # Si se proporcionaron ambos datos, deben identificar
                    # a la misma empresa.
                    if empresa_por_ruc and empresa_por_nombre:

                        if (
                            int(empresa_por_ruc["id_empresa"])
                            != int(empresa_por_nombre["id_empresa"])
                        ):
                            raise ValueError(
                                "El RUC y el nombre de empresa corresponden "
                                "a empresas diferentes. Corrige los datos."
                            )

                        empresa = empresa_por_ruc

                    elif empresa_por_ruc:
                        empresa = empresa_por_ruc

                    else:
                        empresa = empresa_por_nombre

                    id_empresa = int(empresa["id_empresa"])

                    # Normalizar el RUC para el reporte, incluso cuando
                    # la empresa se identificó únicamente por nombre.
                    ruc = str(empresa["ruc"]).strip()

                    # -------------------------------------
                    # CONVERTIR TIPO DE SERVICIO A ID
                    # -------------------------------------

                    id_tipo_servicio = tipos_por_nombre.get(
                        nombre_tipo.casefold()
                    )

                    if not id_tipo_servicio:
                        raise ValueError(
                            f"El tipo de servicio '{nombre_tipo}' "
                            "no existe o está inactivo. "
                            "Verifica el nombre en el catálogo."
                        )

                    # -------------------------------------
                    # CONVERTIR CONDICIÓN A ID
                    # -------------------------------------

                    clave_condicion = nombre_condicion.casefold()

                    if clave_condicion not in condiciones_cache:

                        condicion = (
                            CodigoEmpresaRepository
                            .obtener_condicion_por_nombre(
                                nombre_condicion
                            )
                        )

                        condiciones_cache[clave_condicion] = condicion

                    condicion = condiciones_cache[clave_condicion]

                    if not condicion:
                        raise ValueError(
                            f"La condición '{nombre_condicion}' "
                            "no existe en el catálogo."
                        )

                    if not condicion.get("estado"):
                        raise ValueError(
                            f"La condición '{nombre_condicion}' "
                            "está inactiva."
                        )

                    id_condicion = int(condicion["id_condicion"])

                    # -------------------------------------
                    # VALIDAR EMPRESA + TIPO EN EL EXCEL
                    # -------------------------------------

                    clave_combinacion = (
                        id_empresa,
                        id_tipo_servicio
                    )

                    if clave_combinacion in combinaciones_archivo:
                        raise ValueError(
                            "La empresa tiene más de una fila "
                            "con el mismo tipo de servicio en el Excel."
                        )

                    # -------------------------------------
                    # VALIDAR CÓDIGO EN BASE DE DATOS
                    # -------------------------------------

                    codigo_existente = (
                        CodigoEmpresaRepository
                        .obtener_por_nuevo_codigo(nuevo_codigo)
                    )

                    if codigo_existente:
                        raise ValueError(
                            f"El código '{nuevo_codigo}' "
                            "ya existe en la base de datos."
                        )

                    # -------------------------------------
                    # VALIDAR EMPRESA + TIPO EN BASE DE DATOS
                    # -------------------------------------

                    existe_servicio = (
                        CodigoEmpresaRepository
                        .existe_empresa_tipo_servicio(
                            id_empresa,
                            id_tipo_servicio
                        )
                    )

                    if existe_servicio:
                        raise ValueError(
                            "La empresa ya tiene registrado "
                            "ese tipo de servicio."
                        )

                    # -------------------------------------
                    # CALCULAR ESTADO AUTOMÁTICO
                    # -------------------------------------

                    estado = (
                        CodigoEmpresaRepository.condicion_es_vigente(
                            id_condicion
                        )
                    )

                    # -------------------------------------
                    # AGREGAR REGISTRO VALIDADO
                    # -------------------------------------

                    registros_validos.append({
                        "fila_excel": numero_fila,
                        "ruc": ruc,
                        "id_empresa": id_empresa,
                        "nuevo_codigo": nuevo_codigo,
                        "codigo_anterior": codigo_anterior,
                        "observacion": observacion,
                        "id_tipo_servicio": id_tipo_servicio,
                        "id_condicion": id_condicion,
                        "estado": bool(estado)
                    })

                    codigos_archivo.add(clave_codigo)
                    combinaciones_archivo.add(clave_combinacion)

                except Exception as error:

                    mensaje = str(error)

                    es_duplicado = any(
                        palabra in mensaje.casefold()
                        for palabra in (
                            "repetido",
                            "ya existe",
                            "duplicado",
                            "ya tiene registrado",
                            "mismo tipo de servicio"
                        )
                    )

                    errores.append({
                        "fila": numero_fila,
                        "ruc": ruc,
                        "nuevo_codigo": nuevo_codigo,
                        "tipo": (
                            "duplicado"
                            if es_duplicado
                            else "error"
                        ),
                        "mensaje": mensaje
                    })

        finally:
            workbook.close()

        # -------------------------------------------------
        # 7. INSERTAR REGISTROS VÁLIDOS
        # -------------------------------------------------

        resultados_insert = []

        if registros_validos:

            try:

                resultados_insert = (
                    CodigoEmpresaRepository.crear_masivo(
                        registros_validos
                    )
                )

            except Exception as error:

                # Si falla la operación masiva completa, informar
                # el error y no presentar las filas como insertadas.
                for registro in registros_validos:

                    errores.append({
                        "fila": registro["fila_excel"],
                        "ruc": registro["ruc"],
                        "nuevo_codigo": registro["nuevo_codigo"],
                        "tipo": "error",
                        "mensaje": (
                            "No se pudo completar la inserción masiva: "
                            f"{str(error)}"
                        )
                    })

                resultados_insert = []

        # -------------------------------------------------
        # 8. PROCESAR RESULTADOS DE INSERCIÓN
        # -------------------------------------------------

        insertados = 0
        duplicados = sum(
            1 for error in errores
            if error["tipo"] == "duplicado"
        )

        empresas_actualizar = set()

        registros_por_fila = {
            registro["fila_excel"]: registro
            for registro in registros_validos
        }

        for resultado in resultados_insert:

            numero_fila = resultado.get("fila")

            # El repository que compartiste devuelve "fila" desde
            # el campo registro["fila_excel"].
            if resultado.get("insertado"):

                insertados += 1

                registro = registros_por_fila.get(numero_fila)

                if registro:
                    empresas_actualizar.add(
                        registro["id_empresa"]
                    )

                continue

            mensaje = (
                resultado.get("error")
                or "No se pudo insertar el registro."
            )

            mensaje_lower = mensaje.casefold()

            es_duplicado = any(
                palabra in mensaje_lower
                for palabra in (
                    "duplicate",
                    "duplicado",
                    "unique",
                    "uq_codigoempresa",
                    "ux_codigoempresa",
                    "ya existe"
                )
            )

            if es_duplicado:
                duplicados += 1

            errores.append({
                "fila": numero_fila,
                "ruc": resultado.get("ruc"),
                "nuevo_codigo": resultado.get("nuevo_codigo"),
                "tipo": (
                    "duplicado"
                    if es_duplicado
                    else "error"
                ),
                "mensaje": mensaje
            })

        # -------------------------------------------------
        # 9. ACTUALIZAR ESTADO DE EMPRESAS INSERTADAS
        # -------------------------------------------------

        for id_empresa in empresas_actualizar:

            try:
                CodigoEmpresaRepository.actualizar_estado_empresa(
                    id_empresa
                )

            except Exception as error:

                # El registro ya se insertó. Se informa el problema
                # de sincronización sin contarlo como no insertado.
                registro = next(
                    (
                        r for r in registros_validos
                        if r["id_empresa"] == id_empresa
                    ),
                    None
                )

                errores.append({
                    "fila": (
                        registro["fila_excel"]
                        if registro else 0
                    ),
                    "ruc": registro["ruc"] if registro else None,
                    "nuevo_codigo": (
                        registro["nuevo_codigo"]
                        if registro else None
                    ),
                    "tipo": "error",
                    "mensaje": (
                        "El código fue insertado, pero no se pudo "
                        "actualizar el estado de la empresa: "
                        f"{str(error)}"
                    )
                })

        # -------------------------------------------------
        # 10. RESPUESTA FINAL
        # -------------------------------------------------

        errores.sort(
            key=lambda error: error.get("fila") or 0
        )

        total_errores = sum(
            1 for error in errores
            if error["tipo"] == "error"
        )

        return {
            "mensaje": "Proceso de importación finalizado.",
            "total": total_filas,
            "procesados": len(registros_validos),
            "insertados": insertados,
            "duplicados": duplicados,
            "errores": total_errores,
            "detalle": errores
        }

    # =====================================================
    # CAMBIAR ESTADO
    # =====================================================

    @staticmethod
    def cambiar_estado(
        id_codigo_empresa,
        estado
    ):

        codigo = (
            CodigoEmpresaRepository.obtener_por_id(
                id_codigo_empresa
            )
        )

        if not codigo:

            raise HTTPException(
                status_code=404,
                detail="Código de empresa no encontrado."
            )

        try:

            actualizado = (
                CodigoEmpresaRepository
                .cambiar_estado(
                    id_codigo_empresa,
                    estado
                )
            )

        except IntegrityError:

            raise HTTPException(
                status_code=400,
                detail=(
                    "No se pudo cambiar "
                    "el estado del código."
                )
            )

        if not actualizado:

            raise HTTPException(
                status_code=400,
                detail=(
                    "No se pudo cambiar "
                    "el estado."
                )
            )

        return {
            "mensaje":
                "Estado del código de empresa actualizado correctamente."
        }
